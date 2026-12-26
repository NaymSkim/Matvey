import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const source=fs.readFileSync(new URL("../games/new-year-express/game.js",import.meta.url),"utf8");
const html=fs.readFileSync(new URL("../games/new-year-express.html", import.meta.url),"utf8");
function harness(search=""){
  const nodes=new Map(), selectors=new Map(), storage=new Map(), genericCanvas=new Proxy({canvas:{width:720,height:270}},{get:(o,k)=>o[k]??(()=>{})});
  class Element{
    constructor(id="",tag="div"){this.id=id;this.tag=tag;this.hidden=false;this.value="";this.disabled=false;this.dataset={};this.style={};this.classList={add(){},remove(){},toggle(){}};this.children=[];this.textContent="";}
    set innerHTML(v){this.markup=v;this.children=[];for(const tag of v.matchAll(/<([a-z][a-z0-9-]*)(\s[^>]*)?>/gi)){const attrs=tag[2]||"";const id=attrs.match(/\bid="([^"]+)"/)?.[1]||"";const data=[...attrs.matchAll(/data-([a-z-]+)="([^"]+)"/g)];if(!id&&!data.length&&!["input","button","canvas","select"].includes(tag[1]))continue;const e=new Element(id,tag[1]);const val=attrs.match(/\bvalue="([^"]+)"/)?.[1];if(val!==undefined)e.value=val;if(id)nodes.set(id,e);for(const d of data){e.dataset[d[1]]=d[2];this.children.push(e)}if(!data.length)this.children.push(e);if(tag[1]==="canvas"){e.width=Number(attrs.match(/width="(\d+)"/)?.[1]||720);e.height=Number(attrs.match(/height="(\d+)"/)?.[1]||270)}}
      for(const key of ["choice","mission","map","key","blitz"]){const newItems=this.children.filter(e=>key in e.dataset);if(newItems.length)selectors.set(key,newItems);else if(this.id==="interaction"&&["choice","key","blitz"].includes(key))selectors.delete(key)}
    }
    get innerHTML(){return this.markup} querySelectorAll(){return this.children.filter(e=>["button","input","select"].includes(e.tag))}
    setAttribute(){} getContext(){genericCanvas.canvas={width:this.width,height:this.height};return genericCanvas} scrollIntoView(){}
    click(){if(!this.disabled)this.onclick?.({target:this})}
  }
  for(const id of html.matchAll(/\bid="([^"]+)"/g))nodes.set(id[1],new Element(id[1]));
  const document={getElementById:id=>nodes.get(id)||null,querySelectorAll:q=>selectors.get(q.match(/data-([a-z-]+)/)?.[1])||[],querySelector:q=>{const m=q.match(/data-([a-z-]+)="([^"]+)"/);return m?(selectors.get(m[1])||[]).find(e=>e.dataset[m[1]]===m[2])||null:null}};
  const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
  const context=vm.createContext({console,document,localStorage,URLSearchParams,location:{search},Date,Math,window:{innerWidth:1200,scrollTo(){},print(){}},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},matchMedia:()=>({matches:true}),confirm:()=>true,performance:{now:()=>0},requestAnimationFrame:()=>1,cancelAnimationFrame(){}});
  vm.runInContext(source,context,{filename:"game.js"});
  const run=s=>vm.runInContext(s,context), click=id=>{assert.ok(nodes.has(id),id);nodes.get(id).click()}, select=(type,value)=>{let e=document.querySelector('[data-'+type+'="'+value+'"]');assert.ok(e,`${type} ${value}`);e.click()}, input=(id,v)=>{assert.ok(nodes.has(id),id);nodes.get(id).value=v;nodes.get(id).oninput?.()};
  function nextCorrect(){assert.match(nodes.get("feedback").className,/success/);click("check")}
  function numeric(values){values.forEach((v,i)=>input("n"+i,String(v)));click("check");nextCorrect()}
  function choice(v){select("choice",v);click("check");nextCorrect()}
  function summary(i){assert.equal(run(`completed(${i})`),true);click("next-mission")}
  return {run,click,select,input,numeric,choice,summary,nodes,storage,nextCorrect};
}
const h=harness();
h.click("start");assert.equal(h.run("screen"),"game");assert.equal(h.run("state.started"),true);
h.click("hint");assert.equal(h.run("state.hints"),2);h.click("hint");assert.equal(h.run("state.hints"),2);
h.input("n0","2");h.input("n1","4");h.click("check");assert.match(h.nodes.get("feedback").className,/error/);assert.equal(h.run("state.steps[0]"),0);
h.numeric([5,4]);h.choice(1);h.numeric(["3,75"]);h.summary(0);
h.input("lever-range",1.2);h.click("check");assert.match(h.nodes.get("feedback").className,/error/);
h.input("lever-range",1);h.click("check");h.nextCorrect();
h.numeric([5]);h.choice(1);h.summary(1);
h.choice(0);h.choice(1);h.choice(2);h.numeric([252]);h.numeric([560,360]);h.choice(1);h.summary(2);
h.choice(1);h.numeric([144]);h.choice(1);h.choice(0);h.choice(1);h.summary(3);
assert.equal(h.run("totalDone()"),4);assert.equal(h.run("state.current"),4);
for(const k of ["4","5","6","8"])h.select("key",k);h.click("check");h.nextCorrect();
h.input("clock-range",24);h.click("check");h.nextCorrect();h.numeric([12]);
for(const k of [0,0,2,1,0,1,2,0]){h.select("blitz",k);h.click("check");assert.match(h.nodes.get("feedback").className,/success/);h.click("check")}
assert.equal(h.run("state.blitz.correct"),8);h.summary(4);assert.equal(h.run("state.finished"),true);assert.equal(h.run("screen"),"final");assert.equal(h.run("loadState().finished"),true);
assert.equal(h.run("loadState().hints"),2);
const teach=harness("?preview=teacher&mission=3");assert.equal(teach.run("state.current"),2);assert.equal(teach.run("screen"),"game");assert.match(teach.run("KEY"),/teacher/);
teach.nodes.get("easy-heat").checked=true;teach.nodes.get("easy-heat").onchange({target:teach.nodes.get("easy-heat")});assert.equal(teach.run("state.easyHeat"),true);
teach.click("skip-task");assert.equal(teach.run("state.steps[2]"),1);assert.equal(teach.run("state.assisted.length"),1);
console.log("PASS: все пять миссий, ошибки, код 4568, 8 вопросов блица, подсказки, сохранение, режим преподавателя.");
