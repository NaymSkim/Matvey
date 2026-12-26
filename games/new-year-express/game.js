"use strict";
const $ = id => document.getElementById(id);
const teacher = new URLSearchParams(location.search).get("preview") === "teacher";
const KEY = "new-year-express-v1-" + (teacher ? "teacher" : "student");
const images = {station:"station.webp",clock:"clock.webp",dawn:"dawn.webp"};
const choice = (title, prompt, options, answer, explain, hint, extra={}) => ({type:"choice",title,prompt,options,answer,explain,hint,...extra});
const numeric = (title,prompt,fields,explain,hint,extra={})=>({type:"numeric",title,prompt,fields,explain,hint,...extra});
const missions = [
  {name:"Диспетчерская",icon:"📻",topic:"Механическое движение",time:"9 мин",digit:4,reward:"Карта железной дороги",photo:"station",story:"Восстановлена связь с экспрессом. У диспетчера два возможных маршрута. Какой из них позволит доставить подарки раньше?",success:"Маршрут Б выбран. Но впереди на путях обнаружен снежный завал — отправляйся к ремонтной бригаде.",tasks:[
    numeric("Проложи маршрут","Маршрут А: 600 м со скоростью 2 м/с. Маршрут Б: 900 м со скоростью 5 м/с, но перед мостом нужно ждать 60 с. Рассчитай полное время для каждого маршрута.",[{label:"Маршрут А",unit:"мин",answer:5},{label:"Маршрут Б",unit:"мин",answer:4}],"А: 600 / 2 = 300 с = 5 мин. Б: 900 / 5 + 60 = 240 с = 4 мин.","Применяй t = s / v. Не забудь прибавить ожидание и перевести секунды в минуты.",{visual:"route"}),
    choice("Поймай диспетчера на ошибке","Диспетчер: «Маршрут А короче, поэтому поезд обязательно приедет быстрее!» Как поступим?",["Выбрать А: длина пути всегда определяет время","Выбрать Б: время зависит от скорости и остановок","Оба маршрута имеют одинаковое время"],1,"Верно! Более длинный маршрут Б занимает всего 4 минуты.","Сравни только что вычисленные времена.",{visual:"route"}),
    numeric("Проверка журнала движения","На маршруте Б поезд будет в движении 180 с и ждать 60 с. Какова средняя скорость на всём пути, включая остановку?",[{label:"Средняя скорость",unit:"м/с",answer:3.75,tol:.01}],"900 / (180 + 60) = 3,75 м/с. Радиограмма принята: маршрут согласован!","Средняя скорость равна всему пути, делённому на всё время.",{visual:"route"})
  ]},
  {name:"Снежный завал",icon:"🪵",topic:"Рычаг и момент силы",time:"10 мин",digit:5,reward:"Золотой гаечный ключ",photo:"dawn",story:"На рельсы упало бревно. Для подъёма его конца нужна сила 600 Н. У тебя есть длинная балка и опора, но сила инженера ограничена 120 Н.",success:"Бревно снято с путей! Ремонтная бригада сообщает: на станции замёрзла система отопления.",tasks:[
    {type:"lever",title:"Собери рычаг",prompt:"Плечо силы сопротивления равно 0,2 м. Подбери минимальное плечо приложенной силы, чтобы приподнять бревно силой не больше 120 Н. Считай рычаг невесомым.",hint:"Запиши условие равновесия: F₁l₁ = F₂l₂. Сила сопротивления — 600 Н.",explain:"600 · 0,2 = 120 · 1. Минимальное плечо — 1 м."},
    numeric("Выигрыш в силе","Рычаг настроен. Во сколько раз он уменьшает необходимую силу при минимальном выбранном плече?",[{label:"Выигрыш в силе",unit:"раз",answer:5}],"600 / 120 = 5. При этом путь точки приложения силы в идеале в пять раз больше.","Раздели силу сопротивления на приложенную силу."),
    choice("Спор с механиком","Механик уверяет: «Рычаг создаёт дополнительную энергию!» Как объяснить ему ошибку?",["Рычаг увеличивает силу и всегда увеличивает работу","Выигрыш в силе сопровождается проигрышем в расстоянии","Рычаг уменьшает и силу, и пройденный путь"],1,"Работа идеального механизма сохраняется. При выигрыше в силе увеличивается перемещение точки приложения этой силы.","Вспомни золотое правило механики.",{note:"Мини-эксперимент: поставь линейку на карандаш и попробуй поднять ластик, меняя положение опоры. Обсуди, где усилие меньше."})
  ]},
  {name:"Замёрзшая станция",icon:"🧣",topic:"Тепловые явления",time:"11 мин",digit:6,reward:"Энергетический кристалл",photo:"clock",story:"В диспетчерской холодно, а отопление отключилось. Разберись с потерями тепла и подбери нагреватель для системы.",success:"Вода нагрета, отопление восстановлено. В окнах станции снова свет и тепло. Теперь пора запускать локомотив.",tasks:[
    choice("Тепловой детектив: снеговик","На улице потеплело выше 0 °C. Сухую шубу на снеговике можно считать теплоизолятором. Что произойдёт?",["Снеговик в шубе растает медленнее","Снеговик в шубе растает быстрее, потому что шуба греет","Скорость таяния обязательно будет одинаковой"],0,"Шуба не выделяет тепло, а затрудняет передачу теплоты от более тёплого воздуха к снегу.","Шуба — теплоизолятор, а не источник энергии.",{emoji:"☃️"}),
    choice("Тепловой детектив: скамейка","На улице две скамейки одинаковой температуры: деревянная и металлическая. Почему металлическая кажется более холодной?",["Металл всегда холоднее дерева","Металл быстрее отводит тепло от руки","Дерево само нагревает руки"],1,"Металл лучше проводит тепло, поэтому быстрее отводит энергию от более тёплой руки.","Сравни теплопроводность материалов.",{emoji:"🪑"}),
    choice("Тепловой детектив: окно","Зачем при изготовлении двойных окон оставляют замкнутую воздушную прослойку?",["Она увеличивает теплопередачу","Она сама нагревает стекло","Она уменьшает теплопотери"],2,"Воздух плохо проводит тепло; небольшая замкнутая прослойка уменьшает теплопередачу.","Вспомни, как воздух в пуховике помогает сохранять тепло.",{emoji:"🪟"}),
    numeric("Энергия для отопления","Нужно нагреть 3 кг воды от 20 до 40 °C. Удельная теплоёмкость воды c = 4200 Дж/(кг·°C). Тепловыми потерями пренебрегаем.",[{label:"Необходимая энергия",unit:"кДж",answer:252}],"Q = 4200 · 3 · (40 − 20) = 252 000 Дж = 252 кДж.","Q = cmΔt. После вычислений переведи джоули в килоджоули.",{heatEnergy:true}),
    numeric("Выбери нагреватель","Есть два нагревателя: «Снежинка» (450 Вт) и «Северное сияние» (700 Вт). Им нужно передать воде 252 кДж. Сколько секунд уйдёт у каждого?",[{label:"Снежинка · 450 Вт",unit:"с",answer:560},{label:"Северное сияние · 700 Вт",unit:"с",answer:360}],"252 000 / 450 = 560 с; 252 000 / 700 = 360 с = 6 минут.","Используй P = Q / t. Переведи 252 кДж в джоули.",{visual:"heater"}),
    choice("Восстанови отопление","До отправления осталось 7 минут. Какой нагреватель выбрать?",["Снежинка · 450 Вт","Северное сияние · 700 Вт"],1,"Второй нагреватель успеет передать нужное тепло за 6 минут. Первый займёт более 9 минут.","Переведи 7 минут в 420 секунд и сравни с рассчитанным временем.",{visual:"heater"})
  ]},
  {name:"Локомотив",icon:"🚂",topic:"Работа, мощность, энергия",time:"11 мин",digit:8,reward:"Ключ запуска экспресса",photo:"dawn",story:"Пути готовы, отопление работает. Для равномерного движения со скоростью 5 м/с необходимо преодолеть силу сопротивления 160 Н.",success:"Экспресс успешно добрался до города, подарки доставлены! Осталось разблокировать главные часы.",tasks:[
    choice("Подбери двигатель","Выбери двигатель минимальной достаточной механической мощности для равномерного движения поезда. Считай, что используются идеализированные двигатели.",["Экономичный · 500 Вт","Стандартный · 800 Вт","Усиленный · 1200 Вт"],1,"P = Fv = 160 · 5 = 800 Вт. Усиленный двигатель тоже справится, но он не минимальный.","При равномерном движении мощность P = Fv.",{motor:true}),
    numeric("Запас энергии","Сила сопротивления движению 160 Н, длина выбранного маршрута 900 м. Какую работу против сопротивления совершит двигатель?",[{label:"Механическая работа",unit:"кДж",answer:144}],"A = Fs = 160 · 900 = 144 000 Дж = 144 кДж.","При постоянной силе, направленной вдоль пути, A = Fs."),
    choice("Экстренное торможение","Впереди олень! Поезд начинает тормозить. Куда в основном переходит его кинетическая энергия при обычном фрикционном торможении?",["Полностью исчезает","Во внутреннюю энергию тормозов, колёс и других тел","В потенциальную энергию поезда"],1,"Энергия не исчезает. Тормоза и другие тела нагреваются.","Вспомни закон сохранения энергии.",{emoji:"🦌"}),
    choice("Осторожно: инерция","Почему движущийся поезд нельзя мгновенно остановить конечной тормозящей силой?",["Из-за инерции для изменения скорости нужно время","Потому что сила трения всегда равна нулю","Потому что масса поезда уменьшается"],0,"При конечной силе и ненулевой массе ускорение конечно: скорость меняется не мгновенно.","Вспомни второй закон Ньютона."),
    choice("Снизь скорость","Масса поезда постоянна. Во сколько раз уменьшится его кинетическая энергия, если скорость уменьшить с 5 до 2,5 м/с?",["Вдвое","В четыре раза","Не изменится"],1,"Eₖ = mv²/2, поэтому при уменьшении скорости в два раза энергия становится в 4 раза меньше.","Кинетическая энергия пропорциональна квадрату скорости.",{visual:"energy"})
  ]},
  {name:"Главные часы",icon:"🕰️",topic:"Финальный код и блиц",time:"10 мин",reward:"Герой Нового года",photo:"clock",story:"Новогодний экспресс прибыл, но часы на башне стоят. Разблокируй пульт, восстанови время и пройди финальное испытание диспетчера.",success:"Часы запущены. Северная станция встречает Новый год!",tasks:[
    {type:"pin",title:"Разблокируй пульт",prompt:"Введи четыре цифры, найденные в предыдущих миссиях, в порядке их получения.",hint:"Посмотри на цифры в инвентаре слева (на телефоне — над заданием).",explain:"Код принят. Механизм главных часов разблокирован!"},
    {type:"clock",title:"Восстанови время",prompt:"Главные часы показывают 23:54, а настоящее время — 23:58. Поверни минутную стрелку по часовой стрелке до правильного положения.",hint:"За 60 минут минутная стрелка проходит 360°, то есть 6° за минуту.",explain:"23:58 − 23:54 = 4 мин. Нужно повернуть стрелку на 4 · 6° = 24°."},
    numeric("Последние минуты","Часы показывают 23:58. Через какой угол повернётся минутная стрелка до полуночи?",[{label:"Угол поворота",unit:"°",answer:12}],"До полуночи 2 минуты, значит, 2 · 6° = 12°.","За каждую минуту стрелка проходит 6°."),
    {type:"blitz",title:"Финальный блиц",prompt:"Восемь быстрых вопросов. Постарайся уложиться в 90 секунд. Если время закончится, продолжай — праздник не отменяется.",hint:"Внимательно прочитай вопрос. Думай о физическом смысле, а не только о числах.",explain:"Физический блиц пройден!"}
  ]}
];
const blitz = [
  ["Почему лёд плавает в воде?",["Плотность льда меньше плотности воды","Лёд всегда легче любого объёма воды","На лёд не действует сила тяжести"],0,"Плотность льда меньше плотности жидкой воды."],
  ["Почему грузовой поезд при равной скорости сложнее остановить, чем тележку при той же тормозящей силе?",["У него больше масса и импульс","У тележки нет инерции","Поезд не испытывает сопротивления"],0,"При одинаковой силе большая масса означает меньшее ускорение по модулю."],
  ["Что имеет большую массу: килограмм снега или килограмм железа?",["Железо","Снег","Массы одинаковы"],2,"Оба тела имеют массу 1 кг."],
  ["Куда направлена сила трения скольжения санок по неподвижному снегу?",["По направлению скольжения","Против направления скольжения","Вертикально вверх"],1,"Трение препятствует относительному скольжению поверхностей."],
  ["Может ли тело двигаться с постоянной кинетической энергией?",["Да, при постоянном модуле скорости","Нет, движение всегда меняет энергию","Только в состоянии покоя"],0,"Кинетическая энергия определяется массой и модулем скорости."],
  ["Почему птицы зимой распушают перья?",["Чтобы увеличить теплопроводность перьев","Чтобы удержать слой малоподвижного воздуха","Чтобы уменьшить массу"],1,"Воздух между перьями затрудняет передачу тепла."],
  ["Куда переходит механическая энергия маятника при затухании?",["Исчезает","В электрический заряд","Во внутреннюю энергию системы и среды"],2,"Трение и сопротивление воздуха рассеивают механическую энергию."],
  ["Изменится ли масса подарка, если доставить его на Луну?",["Нет","Да, уменьшится примерно в 6 раз","Да, увеличится"],0,"Масса остаётся прежней; сила тяжести на Луне меньше."]
];
const newState=()=>({v:1,current:0,steps:missions.map(()=>0),hints:3,usedHints:[],assisted:[],started:false,remaining:3600000,anchor:null,finished:false,blitz:{index:0,correct:0,start:null,attempts:0},easyHeat:false,elapsed:0});
function loadState(){try{const s=JSON.parse(localStorage.getItem(KEY));return s?.v===1&&Array.isArray(s.steps)&&s.steps.length===5?{...newState(),...s}:newState()}catch{return newState()}}
let state=loadState(), screen="intro", toastTimer, taskCleanup=null, activeTask=null, selected=null, pin="";
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
const completed = i => state.steps[i]>=missions[i].tasks.length;
const totalDone = ()=>missions.filter((_,i)=>completed(i)).length;
const taskKey=()=>state.current+":"+state.steps[state.current];
function escapeHTML(x){return String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function niceNum(n){return n.toLocaleString("ru-RU",{maximumFractionDigits:2})}
function parseNum(v){const z=String(v).trim().replace(/\s/g,"").replace(",",".");return z!==""?Number(z):NaN}
function closeTask(){if(taskCleanup){taskCleanup();taskCleanup=null}}
function showToast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),3200)}
function remaining(){return Math.max(0,state.remaining-(state.anchor?Date.now()-state.anchor:0))}
function setRunning(run){if(state.anchor){const dt=Date.now()-state.anchor;state.remaining=Math.max(0,state.remaining-dt);state.elapsed+=dt;state.anchor=null}if(run&&!state.finished){state.anchor=Date.now()}save();updateTimer()}
function updateTimer(){let ms=remaining(),s=Math.ceil(ms/1000);$("time").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");$("time").style.color=ms<300000?"var(--red)":"var(--gold)";$("pause").textContent=state.anchor?"Ⅱ":"▶";$("pause").title=state.anchor?"Пауза":"Продолжить";$("pause").disabled=!state.started||state.finished; $("time").title=ms===0?"Время истекло, можно продолжить":"Оставшееся время игры"}
function goTo(i){if(i<0||i>=missions.length)return;if(!teacher&&i>0&&!completed(i-1))return;state.current=i;save();screen="game";render();window.scrollTo({top:0,behavior:"smooth"})}
function setScreen(s){screen=s;render();window.scrollTo({top:0,behavior:"smooth"})}
function renderSidebar(){
  $("mission-progress").textContent=totalDone()+" / 5";$("progress-bar").style.width=(totalDone()*20)+"%";
  const positions=[[22,34],[45,76],[73,41],[15,76],[66,14]];
  $("mini-map").innerHTML=missions.map((m,i)=>{const done=completed(i),locked=!teacher&&i>0&&!completed(i-1);return '<button title="'+m.name+'" aria-label="'+m.name+'" data-map="'+i+'" class="map-pin '+(done?"done ":"")+(state.current===i?"active":"")+'" style="left:'+positions[i][0]+'%;top:'+positions[i][1]+'%" '+(locked?"disabled":"")+'>'+ (done?"✓":m.icon) +'</button>'}).join("");
  document.querySelectorAll("[data-map]").forEach(b=>b.onclick=()=>goTo(Number(b.dataset.map)));
  $("mission-list").innerHTML=missions.map((m,i)=>{const done=completed(i),locked=!teacher&&i>0&&!completed(i-1);return '<button class="mission-nav '+(state.current===i?"active ":"")+(done?"complete":"")+'" data-mission="'+i+'" '+(locked?"disabled":"")+'><span class="mission-symbol">'+m.icon+'</span><span class="nav-label"><b>'+m.name+'</b><small>'+m.time+' · '+m.topic+'</small></span><span class="state">'+(done?"✓":locked?"🔒":"›")+'</span></button>'}).join("");
  document.querySelectorAll("[data-mission]").forEach(b=>b.onclick=()=>goTo(Number(b.dataset.mission)));
  $("digits").innerHTML=missions.slice(0,4).map((m,i)=>'<span class="digit '+(completed(i)?"found":"")+'" aria-label="'+(completed(i)?m.digit:"Не найдено")+'">'+(completed(i)?m.digit:"?")+'</span>').join("");
  $("hints-left").textContent=state.hints;$("tokens").innerHTML=Array.from({length:3},(_,i)=>'<span class="token '+(i>=state.hints?"used":"")+'">✦</span>').join("");
  if(teacher)renderTeacher();
}
function renderTeacher(){
  $("teacher-content").innerHTML='<label for="jump">Перейти к миссии</label><select id="jump">'+missions.map((m,i)=>'<option value="'+i+'" '+(i===state.current?"selected":"")+'>'+m.name+'</option>').join("")+'</select><label><input id="easy-heat" type="checkbox" '+(state.easyHeat?"checked":"")+'> Без расчёта теплоёмкости</label><button class="subtle" id="show-answer">Показать ответ преподавателю</button><button class="subtle" id="skip-task">Засчитать текущий шаг</button><button class="subtle" id="reset-game">Начать заново</button><p id="teacher-answer" class="muted" hidden></p><details class="lesson-timing"><summary>План занятия · 60 минут</summary><p>0–4 — вводная; 4–13 — маршрут; 13–23 — рычаг; 23–34 — тепло; 34–45 — двигатель; 45–55 — часы и блиц; 55–60 — диплом.</p><p>Проси объяснять каждое решение устно. В миссии с рычагом предложи опыт с линейкой и ластиком; при необходимости ставь таймер на паузу.</p></details>';
  $("jump").onchange=e=>goTo(Number(e.target.value));$("easy-heat").onchange=e=>{state.easyHeat=e.target.checked;save();render()};
  $("show-answer").disabled=completed(state.current);$("skip-task").disabled=completed(state.current);
  $("show-answer").onclick=()=>{const t=missions[state.current].tasks[state.steps[state.current]],p=$("teacher-answer");p.hidden=!p.hidden;p.textContent=t?.type==="blitz"?blitz[state.blitz.index]?.[3]||"Блиц завершён":t?.explain||""};
  $("skip-task").onclick=()=>{if(!confirm("Засчитать этот шаг как выполненный с помощью учителя?"))return;if(!state.assisted.includes(taskKey()))state.assisted.push(taskKey());advance()};
  $("reset-game").onclick=reset;
}
function render(){
  closeTask();$("intro").hidden=screen!=="intro";$("game").hidden=screen!=="game";$("final").hidden=screen!=="final";$("teacher-panel").hidden=!teacher;
  $("teacher-badge").hidden=!teacher;updateTimer();
  if(teacher)document.querySelectorAll('a[href="physics-station.html"]').forEach(a=>a.href="physics-station.html?preview=teacher");
  if(screen==="intro"){$("start").innerHTML=state.finished?'Посмотреть финал <span>→</span>':state.started?'Продолжить приключение <span>→</span>':'Принять вызов <span>→</span>';return}
  if(screen==="final"){renderFinal();return}
  const m=missions[state.current];$("scene-img").src="new-year-express/"+images[m.photo];$("scene-kicker").textContent=m.topic;$("mission-title").textContent=m.name;$("mission-story").textContent=completed(state.current)?m.success:m.story;$("scene-status").textContent=completed(state.current)?"✓ Восстановлено":"Миссия "+(state.current+1)+" · "+m.time;
  renderSidebar();
  if(completed(state.current)){renderSummary(m);return}
  activeTask=m.tasks[state.steps[state.current]];renderTask(activeTask);
}
function renderSummary(m){
  const final=state.current===4;
  $("mission-content").innerHTML='<article class="task-card summary-card"><div class="tag">Миссия выполнена</div><h2>'+m.name+' — готово!</h2><p>'+m.success+'</p><div class="reward">'+m.icon+' '+m.reward+(m.digit!=null?'<span class="code">'+m.digit+'</span>':'')+'</div><button class="primary" id="next-mission">'+(final?"Встретить Новый год!":"Отправиться дальше →")+'</button></article>';
  $("next-mission").onclick=()=>{if(final){if(totalDone()<5){let i=missions.findIndex((_,i)=>!completed(i));showToast("Сначала восстанови все локации.");goTo(i);return}state.finished=true;setRunning(false);save();setScreen("final")}else goTo(state.current+1)};
}
function renderTask(task){
  const m=missions[state.current],step=state.steps[state.current],count=m.tasks.length;
  const dots=Array.from({length:count},(_,i)=>'<i class="'+(i<step?"done":i===step?"now":"")+'"></i>').join("");
  $("mission-content").innerHTML='<article class="task-card"><div class="task-top"><span>Задание '+(step+1)+' из '+count+'</span><span class="step-track">'+dots+'</span></div><h2>'+task.title+'</h2><div class="'+(task.emoji?"heat-scenario":"")+'">'+(task.emoji?'<span class="heat-emoji">'+task.emoji+'</span>':'')+'<p class="instruction">'+(task.heatEnergy&&state.easyHeat?task.prompt+" Диспетчер уже вычислил энергию для тебя: 252 кДж. Введи её в журнал.":task.prompt)+'</p></div>'+(task.note?'<blockquote>'+task.note+'</blockquote>':'')+'<div id="interaction"></div><div id="feedback" class="feedback" hidden role="status"></div><div id="task-actions" class="task-actions"><button class="primary" id="check">Проверить</button><button class="subtle" id="hint">✦ Подсказка</button></div></article>';
  selected=null;pin="";const k=taskKey();
  $("hint").disabled=state.hints===0&&!state.usedHints.includes(k);
  $("hint").onclick=()=>{if(!state.usedHints.includes(k)){if(state.hints<=0)return;state.hints--;state.usedHints.push(k);save();renderSidebar()}feedback(task.hint,"hint")};
  if(task.type==="numeric")renderNumeric(task);else if(task.type==="choice")renderChoice(task);else if(task.type==="lever")renderLever(task);else if(task.type==="pin")renderPin(task);else if(task.type==="clock")renderClock(task);else if(task.type==="blitz")renderBlitz(task);
}
function feedback(text,type){const f=$("feedback");if(!f)return;f.hidden=false;f.className="feedback "+type;f.textContent=text}
function wrong(text="Пока не совсем верно. Проверь расчёт и попробуй ещё раз."){feedback(text,"error")}
function success(task){feedback(task.explain,"success");$("interaction").querySelectorAll("button,input,select").forEach(el=>el.disabled=true);$("hint").disabled=true;$("check").textContent="Продолжить →";$("check").onclick=advance}
function advance(){
  const i=state.current;if(completed(i))return;
  state.steps[i]++;if(completed(i))showToast("Миссия выполнена! "+missions[i].reward);save();render();
  // On smaller screens keep the newly loaded task in view.
  if(window.innerWidth<820)$("mission-content").scrollIntoView({behavior:"smooth",block:"start"});
}
function visual(type){return type?'<div class="task-visual"><canvas id="diagram" width="720" height="'+(type==="route"?240:200)+'" aria-label="Физическая схема"></canvas></div>':""}
function renderNumeric(t){
  $("interaction").innerHTML=visual(t.visual)+'<div class="columns">'+t.fields.map((f,i)=>'<label class="field" for="n'+i+'">'+f.label+'<div class="input-wrap"><input id="n'+i+'" type="text" inputmode="decimal" autocomplete="off" placeholder="?" aria-label="'+f.label+'"><span>'+f.unit+'</span></div></label>').join("")+'</div>';
  if(t.visual)drawDiagram(t.visual);
  $("check").onclick=()=>{const ok=t.fields.every((f,i)=>Math.abs(parseNum($("n"+i).value)-f.answer)<=(f.tol||.001));if(ok)success(t);else wrong()};
  $("interaction").querySelectorAll("input").forEach(el=>el.onkeydown=e=>{if(e.key==="Enter")$("check").click()});
}
function renderChoice(t){
  $("interaction").innerHTML=visual(t.visual)+'<div class="'+(t.motor?"motor-options":"choices")+'">'+t.options.map((v,i)=>{if(t.motor){const parts=v.split(" · ");return '<button class="choice" data-choice="'+i+'"><div style="font-size:32px;margin:7px">⚙</div><div class="option-power">'+parts[1]+'</div><small>'+parts[0]+'</small></button>'}return '<button class="choice" data-choice="'+i+'">'+v+'</button>'}).join("")+'</div>';
  if(t.visual)drawDiagram(t.visual);
  document.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>{selected=Number(b.dataset.choice);document.querySelectorAll("[data-choice]").forEach(x=>{x.classList.toggle("selected",x===b);x.setAttribute("aria-pressed",x===b?"true":"false");x.classList.remove("wrong")})});
  $("check").onclick=()=>{if(selected===null)return wrong("Выбери один из вариантов.");const b=document.querySelector('[data-choice="'+selected+'"]');if(selected===t.answer){b.classList.add("correct");success(t)}else{b.classList.add("wrong");wrong("Не совсем. Попробуй объяснить явление и выбрать другой вариант.")}};
}
function ctx(){const c=$("diagram");return c?.getContext("2d")}
function line(g,x1,y1,x2,y2,color,w=3){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=w;g.lineCap="round";g.stroke()}
function label(g,text,x,y,color="#dfedf7",size=18,align="center"){const width=g.canvas.clientWidth||g.canvas.width;const scale=Math.min(1.65,Math.max(1,480/width));g.fillStyle=color;g.font="600 "+Math.round(size*scale)+"px system-ui";g.textAlign=align;g.fillText(text,x,y)}
function rounded(g,x,y,w,h,r,fill){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()}
function drawDiagram(type){
  const g=ctx();if(!g)return;g.clearRect(0,0,g.canvas.width,g.canvas.height);
  if(type==="route"){
    const paths=[{p:[[67,120],[180,52],[540,52],[650,120]],color:"#88b8ef"},{p:[[67,120],[180,186],[540,186],[650,120]],color:"#e9b56a"}];
    for(const p of paths){g.beginPath();p.p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.lineWidth=18;g.lineCap="round";g.strokeStyle="#314c63";g.stroke();g.lineWidth=5;g.strokeStyle=p.color;g.stroke();g.setLineDash([4,12]);g.lineWidth=2;g.strokeStyle="#e3eef9";g.stroke();g.setLineDash([])}
    for(const x of [67,650]){g.beginPath();g.arc(x,120,19,0,2*Math.PI);g.fillStyle="#80d5ac";g.fill();g.strokeStyle="#d9f6ea";g.lineWidth=2;g.stroke()}
    label(g,"А · 600 м",360,26,"#aaddff",20);label(g,"2 м/с",360,83);label(g,"Б · 900 м",360,229,"#fbd38e",20);label(g,"5 м/с",250,166);rounded(g,418,171,65,29,5,"#6a7783");label(g,"МОСТ",450,191,"white",13);label(g,"+60 с",450,158,"#e9bb72",16);label(g,"Старт",67,154);label(g,"Город",650,154);
  }else if(type==="heater"){
    for(let i=0;i<2;i++){const x=100+i*360;rounded(g,x,25,170,140,14,"#243f57");rounded(g,x+15,42,140,55,9,"#122434");label(g,i===0?"450 Вт":"700 Вт",x+85,78,"#f5c477",25);for(let k=0;k<4;k++){const xx=x+25+k*39;line(g,xx,113,xx,146,"#e3ae6e",7)}label(g,i===0?"Снежинка":"Северное сияние",x+85,189,"#d9e7f6",17)}
  }else if(type==="energy"){
    const w=[300,75];for(let i=0;i<2;i++){const y=43+i*86;label(g,i===0?"5 м/с":"2,5 м/с",25,y+23,"#d8e9f7",18,"left");rounded(g,145,y,w[i],34,5,i?"#6ab8de":"#e9b56a");label(g,i===0?"Eₖ":"?",145+w[i]+24,y+24,"#e9e8e0",19,"left")}
  }
}
function arrow(g,x,y1,y2,color){line(g,x,y1,x,y2,color,4);line(g,x,y2,x-8,y2-10,color,4);line(g,x,y2,x+8,y2-10,color,4)}
function renderLever(t){
  $("interaction").innerHTML='<div class="task-visual"><canvas id="diagram" width="720" height="270" aria-label="Интерактивный рычаг"></canvas></div><label class="field" for="lever-range">Плечо силы инженера: <strong id="arm-read"></strong></label><input id="lever-range" type="range" min="0.3" max="1.2" step="0.1" value="0.5"><div class="readout"><span>Требуется: <strong id="force-read"></strong> Н</span><span id="lever-status"></span></div>';
  function update(){const a=Number($("lever-range").value),F=120/a,g=ctx();$("arm-read").textContent=niceNum(a)+" м";$("force-read").textContent=niceNum(F);$("lever-status").textContent=F<=120.001?"✓ Силы хватает":"Силы не хватает";$("lever-status").style.color=F<=120.001?"var(--green)":"var(--red)";
    g.clearRect(0,0,720,270);line(g,35,226,685,226,"#51677b",3);g.beginPath();g.moveTo(173,225);g.lineTo(208,150);g.lineTo(243,225);g.closePath();g.fillStyle="#70899d";g.fill();
    const scale=350,tip=208+a*scale,load=138;line(g,load,150,tip,150,"#b88d5e",15);rounded(g,100,103,78,42,12,"#805938");for(let i=0;i<3;i++)line(g,112+i*20,109,119+i*20,137,"#a8794b",3);
    arrow(g,load,55,96,"#fa8e83");label(g,"600 Н",load,39,"#fbaa9e",23);arrow(g,tip,54,135,"#8cd7ff");label(g,niceNum(F)+" Н",tip,37,"#8cd7ff",21);
    line(g,load,180,208,180,"#b5c9dc",2);line(g,208,180,tip,180,"#b5c9dc",2);label(g,"0,2 м",173,207,"#dceaf5",17);label(g,niceNum(a)+" м",(208+tip)/2,207,"#dceaf5",17);
    label(g,"Опора",208,254,"#a9bfd3",15);
  }
  $("lever-range").oninput=update;update();$("check").onclick=()=>{const a=Number($("lever-range").value);if(Math.abs(a-1)<.001)success(t);else if(a>1)wrong("Силы хватает, но можно выбрать более короткое плечо. Найди минимальное.");else wrong("При таком плече потребуется более 120 Н. Увеличь его.")};
}
function renderPin(t){
  $("interaction").innerHTML='<div class="task-visual"><div class="pad-display">'+Array.from({length:4},(_,i)=>'<div class="pad-digit" id="pin'+i+'">–</div>').join("")+'</div><div class="keypad">'+["1","2","3","4","5","6","7","8","9","C","0","←"].map(k=>'<button class="subtle" data-key="'+k+'">'+k+'</button>').join("")+'</div></div>';
  function update(){for(let i=0;i<4;i++)$("pin"+i).textContent=pin[i]||"–"}
  document.querySelectorAll("[data-key]").forEach(b=>b.onclick=()=>{let k=b.dataset.key;pin=k==="C"?"":k==="←"?pin.slice(0,-1):pin.length<4?pin+k:pin;update()});
  $("check").onclick=()=>{if(pin==="4568")success(t);else wrong("Код не принят. Проверь порядок цифр.")};
}
function renderClock(t){
  $("interaction").innerHTML='<div class="task-visual"><canvas id="diagram" width="720" height="360" aria-label="Станционные часы"></canvas></div><label class="field" for="clock-range">Угол поворота: <strong id="angle-read">0°</strong></label><input id="clock-range" type="range" min="0" max="60" step="6" value="0"><div class="readout"><span>Часы: <strong id="clock-read">23:54</strong></span><span>Истинное время: <strong>23:58</strong></span></div>';
  function update(){const a=Number($("clock-range").value),g=ctx(),minute=54+a/6;const hour=23+minute/60;const cx=360,cy=180,r=145;
    $("angle-read").textContent=a+"°";$("clock-read").textContent=(minute>=60?"00":"23")+":"+String(minute%60).padStart(2,"0");
    g.clearRect(0,0,720,360);g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fillStyle="#f2dba8";g.fill();g.lineWidth=12;g.strokeStyle="#987040";g.stroke();
    for(let i=1;i<=60;i++){const ang=i*Math.PI/30-Math.PI/2;const len=i%5===0?13:5;line(g,cx+(r-12)*Math.cos(ang),cy+(r-12)*Math.sin(ang),cx+(r-12-len)*Math.cos(ang),cy+(r-12-len)*Math.sin(ang),"#55432e",i%5===0?3:1)}
    for(let i=1;i<=12;i++){let ang=i*Math.PI/6-Math.PI/2;label(g,String(i),cx+105*Math.cos(ang),cy+105*Math.sin(ang)+7,"#413424",22)}
    const ma=minute*Math.PI/30-Math.PI/2,ha=hour*Math.PI/6-Math.PI/2;
    line(g,cx,cy,cx+76*Math.cos(ha),cy+76*Math.sin(ha),"#3f352c",9);line(g,cx,cy,cx+115*Math.cos(ma),cy+115*Math.sin(ma),"#3f352c",5);g.beginPath();g.arc(cx,cy,8,0,Math.PI*2);g.fillStyle="#774922";g.fill()
  }
  $("clock-range").oninput=update;update();$("check").onclick=()=>Number($("clock-range").value)===24?success(t):wrong("Стрелка пока не показывает 23:58. Проверь минутные деления.");
}
function renderBlitz(t){
  const b=state.blitz;
  if(b.index>=blitz.length){$("interaction").innerHTML='<div class="task-visual">Блиц завершён: '+b.correct+' из '+blitz.length+' с первой попытки.</div>';success(t);return}
  if(!b.start){b.start=Date.now();save()}
  const [q,opts,ans,explanation]=blitz[b.index];let pick=null;
  $("interaction").innerHTML='<div class="task-visual"><div class="blitz-top"><b>Вопрос '+(b.index+1)+' / '+blitz.length+'</b><span id="blitz-time">90 с</span></div><h3>'+q+'</h3><div class="choices">'+opts.map((v,i)=>'<button class="choice" data-blitz="'+i+'">'+v+'</button>').join("")+'</div></div>';
  function tick(){const el=$("blitz-time");if(el){const s=Math.max(0,90-Math.floor((Date.now()-b.start)/1000));el.textContent=s?s+" с":"Время вышло · продолжай";el.style.color=s?"var(--gold)":"var(--red)"}}
  tick();const timer=setInterval(tick,250);taskCleanup=()=>clearInterval(timer);
  document.querySelectorAll("[data-blitz]").forEach(el=>el.onclick=()=>{pick=Number(el.dataset.blitz);document.querySelectorAll("[data-blitz]").forEach(x=>x.classList.toggle("selected",x===el))});
  $("check").textContent="Ответить";$("check").onclick=()=>{if(pick===null)return wrong("Выбери вариант.");const ok=pick===ans;if(ok&&b.attempts===0)b.correct++;b.attempts++;save();feedback(explanation,ok?"success":"error");document.querySelectorAll("[data-blitz]").forEach(el=>{el.disabled=true;if(Number(el.dataset.blitz)===ans)el.classList.add("correct");else if(Number(el.dataset.blitz)===pick)el.classList.add("wrong")});$("check").textContent=b.index===blitz.length-1?"Завершить блиц →":"Следующий вопрос →";$("hint").disabled=true;$("check").onclick=()=>{b.index++;b.attempts=0;save();if(b.index>=blitz.length)advance();else render()}};
}
function renderFinal(){
  if(!state.finished){setScreen("game");return}
  const rewards=[["🏆","Герой Нового года","Все пять миссий завершены"],["🗺️","Мастер маршрутов","Экспресс нашёл дорогу"],["🔧","Мастер механизмов","Пути расчищены"],["🔥","Хранитель тепла","Отопление восстановлено"],["⚡","Главный энергетик","Локомотив запущен"],["🕰️","Повелитель времени","Часы снова работают"]];
  const mins=Math.round(state.elapsed/60000);
  $("final").innerHTML='<div class="final-cover"><img src="new-year-express/dawn.webp" alt="Новогодний рассвет и экспресс"><canvas class="fireworks" id="fireworks" aria-hidden="true"></canvas><div class="final-copy"><span class="tag">Все системы восстановлены</span><h1>Новый год спасён!</h1><p>Экспресс в городе. Подарки доставлены. Часы пробили полночь.</p></div></div><div class="award-grid">'+rewards.map(r=>'<div class="award"><span>'+r[0]+'</span><b>'+r[1]+'</b><small>'+r[2]+'</small></div>').join("")+'</div><div class="final-stats"><span>Миссии: <b>5/5</b></span><span>Блиц с первой попытки: <b>'+state.blitz.correct+'/8</b></span><span>Подсказки: <b>'+(3-state.hints)+'/3</b></span><span>Время: <b>'+mins+' мин</b></span>'+(state.assisted.length?'<span>Шагов с учителем: <b>'+state.assisted.length+'</b></span>':'')+'</div><div class="certificate"><div style="font-size:42px">✦</div><h2>Диплом главного инженера</h2><p>Награждается</p><input id="engineer-name" type="text" placeholder="Имя инженера" aria-label="Имя инженера" maxlength="70"><p>за успешное прохождение операции «Новый год»<br>и применение законов физики для спасения праздничного экспресса.</p><b style="color:var(--gold)">Физическая станция · Новый год</b></div><div class="task-actions final-actions"><button class="primary" id="print-cert">Распечатать диплом</button><button class="subtle" id="restart">Сыграть заново</button><a class="subtle" href="physics-station.html">К обычным миссиям</a></div>';
  $("print-cert").onclick=()=>window.print();$("restart").onclick=reset;
  fireworks();
}
function fireworks(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const c=$("fireworks"),g=c.getContext("2d");let frame,particles=[],last=0,start=performance.now();const colors=["#ffd87c","#ffa5ad","#b7e3ff","#9befbc","#fff6cf"];
  function draw(t){if(t-start>14000)return;const dpr=Math.min(devicePixelRatio,2);if(c.width!==Math.round(c.clientWidth*dpr)||c.height!==Math.round(c.clientHeight*dpr)){c.width=Math.round(c.clientWidth*dpr);c.height=Math.round(c.clientHeight*dpr)}
    g.clearRect(0,0,c.width,c.height);
    if(t-last>800){last=t;const x=c.width*(.17+Math.random()*.66),y=c.height*(.18+Math.random()*.32),cl=colors[Math.floor(Math.random()*colors.length)];for(let k=0;k<44;k++){const a=k*Math.PI*2/44,v=1.5+Math.random()*3;particles.push({x,y,vx:Math.cos(a)*v*dpr,vy:Math.sin(a)*v*dpr,life:1,cl})}}
    for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.055*dpr;p.life-=.013;g.globalAlpha=Math.max(0,p.life);g.fillStyle=p.cl;g.beginPath();g.arc(p.x,p.y,2*dpr,0,2*Math.PI);g.fill()}g.globalAlpha=1;particles=particles.filter(p=>p.life>0);frame=requestAnimationFrame(draw)}
  frame=requestAnimationFrame(draw);taskCleanup=()=>cancelAnimationFrame(frame);
}
function reset(){if(!confirm("Начать новое приключение? Текущий прогресс этого режима будет удалён."))return;setRunning(false);state=newState();save();setScreen("intro")}
$("start").onclick=()=>{if(state.finished)return setScreen("final");state.started=true;if(!state.anchor)setRunning(true);save();setScreen("game")};
$("pause").onclick=()=>{if(!state.started||state.finished)return;setRunning(!state.anchor);showToast(state.anchor?"Таймер продолжен":"Таймер на паузе")};
$("home").onclick=()=>{setRunning(false);setScreen("intro")};
if(teacher&&new URLSearchParams(location.search).has("mission")){const i=Number(new URLSearchParams(location.search).get("mission"))-1;if(Number.isInteger(i)&&i>=0&&i<5){state.current=i;state.started=true;screen="game"}}
// Optional local soundtrack: media stays on the current device.
let soundtrackURL = null;
function reflectAudio(){
  const b=$("audio-toggle"), a=$("music");
  b.setAttribute("aria-pressed",soundtrackURL && !a.paused?"true":"false");
  b.title=soundtrackURL ? (a.paused?"Продолжить музыку":"Поставить музыку на паузу") : "Выбрать музыку с устройства";
}
$("audio-toggle").onclick=()=>{
  const a=$("music");
  if(!soundtrackURL) $("audio-file").click();
  else if(a.paused) a.play().catch(()=>showToast("Не удалось воспроизвести аудиофайл."));
  else a.pause();
};
$("audio-file").onchange=()=>{
  const file=$("audio-file").files?.[0]; if(!file)return;
  const a=$("music"); if(soundtrackURL) URL.revokeObjectURL(soundtrackURL);
  soundtrackURL=URL.createObjectURL(file);a.src=soundtrackURL;a.volume=.25;
  a.play().catch(()=>showToast("Не удалось воспроизвести аудиофайл."));
  reflectAudio();
};
$("music").onplay=reflectAudio;$("music").onpause=reflectAudio;
$("music").onerror=()=>{if(soundtrackURL){URL.revokeObjectURL(soundtrackURL);soundtrackURL=null;$("audio-file").value="";reflectAudio();showToast("Этот аудиофайл не поддерживается.")}};
setInterval(updateTimer,250);render();
