import { PhysicsTracker } from "./tracker.js";
import { buildFormulaInput, formulaTokens, setFormulaTokens } from "./formula-input.js";

const params = new URLSearchParams(location.search);
const activityId = params.get("activity") || "";
const teacherPreview = params.get("preview") === "teacher";
const previewQuestionId = params.get("question") || location.hash.replace(/^#question-/, "");
const previewStudentId = params.get("student") || "";
const ui = {
  subject: document.querySelector("#task-subject"), title: document.querySelector("#task-title"),
  description: document.querySelector("#task-description"), variants: document.querySelector("#variant-picker"),
  banner: document.querySelector("#run-banner"), list: document.querySelector("#question-list"),
  template: document.querySelector("#question-template"), submitPanel: document.querySelector("#submit-panel"),
  submitTitle: document.querySelector("#submit-title"), submit: document.querySelector("#submit-run"), result: document.querySelector("#result-panel"),
  solutions: document.querySelector("#solutions-panel"), deadline: document.querySelector("#task-deadline"),
  review: document.querySelector("#task-review"),
};
let activity;
let content;
let selectedVariant;
let currentRun;
let studentName = "";
let taskAccess = { isOpen: true, manuallyClosed: false, deadlineExpired: false, deadlineAt: null };
let serverOffsetMs = 0;
let autoSubmitting = false;
let completedVariantCounts = new Map();
const answered = new Map();

function isFourVariantControl() {
  return activity?.id === "gromtseva-kr1" || activity?.id === "gromtseva-kr2";
}

function showOscillationsReviewLink(run, resultPanel = false) {
  if (activity.id !== "oscillations-waves-independent" || !run) return;
  ui.review.href = `tasks/oscillations-waves-review.html?run=${encodeURIComponent(run.id)}`;
  ui.review.hidden = false;
  if (resultPanel) {
    const link = ui.review.cloneNode(true);
    link.removeAttribute("id");
    const action = document.createElement("div");
    action.append(link);
    ui.result.querySelector("a").before(action);
  }
}
const teacherAnswers = new Map();
const teacherAttempts = new Map();

const taskNow = () => Date.now() + serverOffsetMs;
const formatDate = (value) => new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeStyle: "short" }).format(new Date(value));

function currentAccess() {
  const deadlineExpired = Boolean(taskAccess.deadlineAt && Date.parse(taskAccess.deadlineAt) <= taskNow());
  return { ...taskAccess, deadlineExpired, isOpen: !taskAccess.manuallyClosed && !deadlineExpired };
}

function remainingTime(value) {
  const seconds = Math.max(0, Math.ceil((Date.parse(value) - taskNow()) / 1000));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds % 86400 / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  const rest = seconds % 60;
  const clock = [hours, minutes, rest].map((part) => String(part).padStart(2, "0")).join(":");
  return days ? `${days} дн. ${clock}` : clock;
}

function disableTaskControls() {
  ui.list.querySelectorAll("button,input,select,textarea").forEach((element) => { element.disabled = true; });
  document.querySelectorAll(".variant-button").forEach((button) => { button.disabled = true; });
  ui.submit.disabled = true;
}

function updateDeadline() {
  const access = currentAccess();
  taskAccess = access;
  if (access.manuallyClosed) {
    ui.deadline.hidden = false;
    ui.deadline.className = "task-deadline closed";
    ui.deadline.textContent = studentName ? `${studentName}, работа закрыта преподавателем.` : "Работа закрыта преподавателем.";
  } else if (access.deadlineAt) {
    ui.deadline.hidden = false;
    ui.deadline.className = `task-deadline${access.deadlineExpired ? " closed" : ""}`;
    ui.deadline.textContent = access.deadlineExpired
      ? `${studentName ? `${studentName}, ` : ""}время вышло · срок был ${formatDate(access.deadlineAt)}`
      : `${studentName ? `${studentName}, ` : ""}сдать до ${formatDate(access.deadlineAt)} · осталось ${remainingTime(access.deadlineAt)}`;
  } else ui.deadline.hidden = true;
  if (!access.isOpen && currentRun?.status === "in_progress") void finishRun(true);
  else if (!access.isOpen && !currentRun) renderClosedState();
}

function renderClosedState() {
  const access = currentAccess();
  ui.variants.hidden = true;
  ui.submitPanel.hidden = true;
  ui.banner.hidden = false;
  const heading = document.createElement("strong");
  heading.textContent = access.manuallyClosed ? `${studentName ? `${studentName}, ` : ""}работа закрыта` : `${studentName ? `${studentName}, ` : ""}время выполнения истекло`;
  const description = document.createElement("span");
  description.textContent = access.deadlineAt ? `Срок завершился ${formatDate(access.deadlineAt)}.` : "Преподаватель пока не открыл эту работу.";
  ui.banner.replaceChildren(heading, description);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function graphChoice(graph, line, index) {
  const [x1, y1, x2, y2] = line;
  return `<span class="graph-label">${index + 1}</span><svg class="mini-graph" viewBox="0 0 145 100" aria-label="График ${index + 1}"><line x1="25" y1="82" x2="134" y2="82"/><line x1="25" y1="84" x2="25" y2="7"/><line class="graph-data" x1="${Number(x1)}" y1="${Number(y1)}" x2="${Number(x2)}" y2="${Number(y2)}"/><text x="132" y="96">t</text><text x="6" y="14">${escapeHtml(graph.y)}</text></svg>`;
}

const velocityDiagrams = {
  g6v1q2: { t: 4, v: 24, xt: [0, 4], yt: [0, 12, 24], lines: [{ points: [[0, 12], [4, 24]] }] },
  g6v1q3: { t: 40, v: 20, xt: [0, 10, 20, 30, 40], yt: [0, 5, 10, 20], lines: [{ points: [[0, 0], [10, 5], [20, 20], [30, 0], [40, 10]] }] },
  g6v2q2: { t: 3, v: 60, xt: [0, 1, 2, 3], yt: [0, 30, 60], lines: [{ points: [[0, 30], [1, 60]], label: "I" }, { points: [[0, 0], [3, 60]], label: "II" }] },
  g6v2q3: { t: 30, v: 20, xt: [0, 10, 20, 30], yt: [0, 10, 15, 20], lines: [{ points: [[0, 15], [10, 0], [20, 20], [30, 10]] }] },
  g7v1q3: { t: 10, v: 20, xt: [0, 5, 10], yt: [0, 10, 20], lines: [{ points: [[0, 10], [10, 20]] }] },
  g7v2q3: { t: 3, v: 15, xt: [0, 1, 2, 3], yt: [0, 5, 10, 15], lines: [{ points: [[0, 15], [3, 10]], label: "I" }, { points: [[0, 10], [3, 10]], label: "II" }, { points: [[0, 5], [3, 10]], label: "III" }] },
};

function diagramMarkup(key) {
  if (key === "vectors1" || key === "vectors2") {
    const first = key === "vectors1";
    const marker = `vector-arrow-${key}`;
    const given = first
      ? `<text x="92" y="28" font-weight="800">v</text><line x1="105" y1="112" x2="105" y2="42" stroke="#2563eb" stroke-width="5" marker-end="url(#${marker}-blue)"/><text x="26" y="104" font-weight="800">a</text><line x1="100" y1="116" x2="35" y2="116" stroke="#ea580c" stroke-width="5" marker-end="url(#${marker}-orange)"/>`
      : `<text x="92" y="98" font-weight="800">v</text><line x1="55" y1="116" x2="145" y2="116" stroke="#2563eb" stroke-width="5" marker-end="url(#${marker}-blue)"/><text x="92" y="28" font-weight="800">F</text><line x1="105" y1="112" x2="105" y2="42" stroke="#ea580c" stroke-width="5" marker-end="url(#${marker}-orange)"/>`;
    const choices = first
      ? `<line x1="355" y1="90" x2="355" y2="150" stroke="#168653" stroke-width="4" marker-end="url(#${marker}-green)"/><text x="366" y="152">1</text><line x1="355" y1="90" x2="285" y2="90" stroke="#168653" stroke-width="4" marker-end="url(#${marker}-green)"/><text x="270" y="84">2</text><line x1="355" y1="90" x2="300" y2="38" stroke="#168653" stroke-width="4" marker-end="url(#${marker}-green)"/><text x="288" y="31">3</text><line x1="355" y1="90" x2="355" y2="30" stroke="#168653" stroke-width="4" marker-end="url(#${marker}-green)"/><text x="365" y="32">4</text>`
      : `<line x1="355" y1="95" x2="430" y2="95" stroke="#168653" stroke-width="4" marker-end="url(#${marker}-green)"/><text x="437" y="100">1</text><line x1="355" y1="95" x2="410" y2="42" stroke="#168653" stroke-width="4" marker-end="url(#${marker}-green)"/><text x="416" y="38">2</text><line x1="355" y1="95" x2="355" y2="30" stroke="#168653" stroke-width="4" marker-end="url(#${marker}-green)"/><text x="365" y="32">3</text><line x1="355" y1="95" x2="285" y2="95" stroke="#168653" stroke-width="4" marker-end="url(#${marker}-green)"/><text x="270" y="88">4</text>`;
    return `<svg viewBox="0 0 500 180" role="img" aria-label="Схема направлений векторов"><defs><marker id="${marker}-blue" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#2563eb"/></marker><marker id="${marker}-orange" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#ea580c"/></marker><marker id="${marker}-green" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#168653"/></marker></defs><rect x="8" y="8" width="205" height="160" rx="12" fill="#fff"/><rect x="235" y="8" width="255" height="160" rx="12" fill="#fff"/><text x="24" y="158">Дано</text><text x="250" y="158">Выберите направление</text>${given}${choices}</svg>`;
  }
  if (key === "coord1" || key === "coord2") {
    const start = key === "coord1" ? [6, 1] : [4, 4];
    const end = key === "coord1" ? [2, 5] : [2, 1];
    const mapX = (value) => 42 + value * 34;
    const mapY = (value) => 226 - value * 30;
    const grid = Array.from({ length: 7 }, (_, value) => `<line class="diagram-grid" x1="${mapX(value)}" y1="46" x2="${mapX(value)}" y2="226"/><line class="diagram-grid" x1="42" y1="${mapY(value)}" x2="246" y2="${mapY(value)}"/>`).join("");
    const ticks = Array.from({ length: 7 }, (_, value) => `<text x="${mapX(value) - 4}" y="244">${value}</text><text x="24" y="${mapY(value) + 4}">${value}</text>`).join("");
    return `<svg viewBox="0 0 300 260" role="img" aria-label="Координатная плоскость: вектор из точки A (${start[0]}; ${start[1]}) в точку B (${end[0]}; ${end[1]})"><defs><marker id="arrow-${key}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" class="diagram-arrow"/></marker></defs>${grid}<line class="diagram-axis" x1="42" y1="226" x2="275" y2="226"/><line class="diagram-axis" x1="42" y1="226" x2="42" y2="25"/><path class="diagram-vector" d="M${mapX(start[0])} ${mapY(start[1])} L${mapX(end[0])} ${mapY(end[1])}" marker-end="url(#arrow-${key})"/><circle class="diagram-point" cx="${mapX(start[0])}" cy="${mapY(start[1])}" r="5"/><circle class="diagram-point" cx="${mapX(end[0])}" cy="${mapY(end[1])}" r="5"/><text class="diagram-label" x="${mapX(start[0]) - 22}" y="${mapY(start[1]) - 10}">A (${start[0]}; ${start[1]})</text><text class="diagram-label" x="${mapX(end[0]) + 8}" y="${mapY(end[1]) - 9}">B (${end[0]}; ${end[1]})</text><text x="268" y="247">x, м</text><text x="7" y="26">y, м</text>${ticks}</svg>`;
  }
  if (key === "speed1" || key === "speed2") {
    const negative = key === "speed2";
    const y = negative ? 150 : 55;
    const label = negative ? "−10" : "15";
    return `<svg viewBox="0 0 330 190" role="img" aria-label="График проекции скорости: ${label} метров в секунду в течение двух секунд"><line class="diagram-axis" x1="46" y1="100" x2="300" y2="100"/><line class="diagram-axis" x1="46" y1="165" x2="46" y2="18"/><line class="diagram-vector" x1="46" y1="${y}" x2="260" y2="${y}"/><line class="diagram-grid dashed" x1="260" y1="28" x2="260" y2="164"/><text x="292" y="120">t, с</text><text x="8" y="22">vₓ, м/с</text><text x="22" y="${y + 4}">${label}</text><text x="254" y="118">2</text></svg>`;
  }
  if (key === "table1" || key === "table2") {
    const values = key === "table1" ? ["0", "1,5", "3", "4,5", "6,0", "7,5"] : ["0", "5", "10", "15", "20", "25"];
    return `<table class="question-table"><caption>Результаты измерений</caption><tbody><tr><th scope="row">F, Н</th>${values.map((value) => `<td>${value}</td>`).join("")}</tr><tr><th scope="row">x, см</th>${[0, 1, 2, 3, 4, 5].map((value) => `<td>${value}</td>`).join("")}</tr></tbody></table>`;
  }
  if (key === "momentum1" || key === "kr2-momentum-right") {
    return `<svg viewBox="0 0 500 190" role="img" aria-label="Слева скорость вправо и ускорение вверх. Справа стрелки: 1 вправо, 2 вправо вверх, 3 вверх, 4 влево"><defs><marker id="momentum1-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 Z" fill="#2563eb"/></marker></defs><text x="22" y="25">Дано</text><g stroke="#2563eb" stroke-width="4" marker-end="url(#momentum1-arrow)"><line x1="105" y1="125" x2="105" y2="45"/><line x1="105" y1="125" x2="192" y2="125"/><line x1="358" y1="100" x2="453" y2="100"/><line x1="358" y1="100" x2="423" y2="35"/><line x1="358" y1="100" x2="358" y2="28"/><line x1="358" y1="100" x2="275" y2="100"/></g><circle cx="105" cy="125" r="4" fill="#172033"/><circle cx="358" cy="100" r="4" fill="#172033"/><g fill="#172033" font-size="17" font-weight="700"><text x="113" y="54">a</text><text x="164" y="150">v</text><text x="462" y="106">1</text><text x="425" y="43">2</text><text x="366" y="37">3</text><text x="252" y="105">4</text></g></svg>`;
  }
  if (key === "kr2-momentum-up") {
    return `<svg viewBox="0 0 500 190" role="img" aria-label="Слева скорость вверх и ускорение влево; справа стрелки: 1 вниз, 2 влево, 3 вверх влево, 4 вверх"><defs><marker id="kr2-up-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 Z" fill="#2563eb"/></marker></defs><text x="25" y="25">Дано</text><g stroke="#2563eb" stroke-width="4" marker-end="url(#kr2-up-arrow)"><line x1="122" y1="132" x2="122" y2="48"/><line x1="122" y1="132" x2="39" y2="132"/><line x1="370" y1="95" x2="370" y2="166"/><line x1="370" y1="95" x2="283" y2="95"/><line x1="370" y1="95" x2="311" y2="38"/><line x1="370" y1="95" x2="370" y2="28"/></g><circle cx="122" cy="132" r="4" fill="#172033"/><circle cx="370" cy="95" r="4" fill="#172033"/><g fill="#172033" font-size="17" font-weight="700"><text x="131" y="55">v</text><text x="39" y="153">a</text><text x="380" y="174">1</text><text x="260" y="101">2</text><text x="293" y="34">3</text><text x="378" y="35">4</text></g></svg>`;
  }
  if (key === "kr2-force") {
    return `<svg viewBox="0 0 500 190" role="img" aria-label="Слева скорость вверх и ускорение вправо; справа стрелки: 1 вправо, 2 вправо вверх, 3 вверх, 4 влево"><defs><marker id="kr2-force-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 Z" fill="#2563eb"/></marker></defs><text x="25" y="25">Дано</text><g stroke="#2563eb" stroke-width="4" marker-end="url(#kr2-force-arrow)"><line x1="105" y1="125" x2="105" y2="45"/><line x1="105" y1="125" x2="190" y2="125"/><line x1="358" y1="100" x2="453" y2="100"/><line x1="358" y1="100" x2="423" y2="35"/><line x1="358" y1="100" x2="358" y2="28"/><line x1="358" y1="100" x2="275" y2="100"/></g><circle cx="105" cy="125" r="4" fill="#172033"/><circle cx="358" cy="100" r="4" fill="#172033"/><g fill="#172033" font-size="17" font-weight="700"><text x="115" y="51">v</text><text x="166" y="151">a</text><text x="462" y="106">1</text><text x="425" y="43">2</text><text x="366" y="37">3</text><text x="252" y="105">4</text></g></svg>`;
  }
  if (key === "kr2-cubes") {
    return `<svg viewBox="0 0 500 170" role="img" aria-label="Кубик массой m движется вправо со скоростью v к неподвижному кубику такой же массы"><defs><marker id="kr2-cubes-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 Z" fill="#2563eb"/></marker></defs><line x1="30" y1="140" x2="470" y2="140" stroke="#172033" stroke-width="3"/><g fill="#eef4ff" stroke="#172033" stroke-width="2"><rect x="105" y="80" width="60" height="60" rx="5"/><rect x="345" y="80" width="60" height="60" rx="5"/></g><line x1="180" y1="110" x2="285" y2="110" stroke="#2563eb" stroke-width="5" marker-end="url(#kr2-cubes-arrow)"/><g fill="#172033" font-size="18"><text x="126" y="113">m</text><text x="366" y="113">m</text><text x="220" y="94">v</text><text x="304" y="158">Покой</text></g></svg>`;
  }
  if (key === "momentum2") {
    return `<svg viewBox="0 0 500 235" role="img" aria-label="Траектория мяча слева направо; в верхней точке стрелки: 1 вверх влево, 2 вверх вправо, 3 вправо, 4 вниз"><defs><marker id="momentum2-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 Z" fill="#2563eb"/></marker></defs><line x1="28" y1="196" x2="473" y2="196" stroke="#172033" stroke-width="2"/><path d="M48 196 Q250 -110 452 196" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/><circle cx="250" cy="43" r="5" fill="#ea580c"/><g stroke="#2563eb" stroke-width="4" marker-end="url(#momentum2-arrow)"><line x1="250" y1="43" x2="205" y2="8"/><line x1="250" y1="43" x2="295" y2="8"/><line x1="250" y1="43" x2="324" y2="43"/><line x1="250" y1="43" x2="250" y2="111"/></g><g fill="#172033" font-size="17" font-weight="700"><text x="185" y="20">1</text><text x="302" y="20">2</text><text x="331" y="48">3</text><text x="259" y="119">4</text></g><text x="42" y="216">Старт</text><text x="418" y="216">Полёт</text></svg>`;
  }
  if (key === "rocket-carts1" || key === "rocket-carts2") {
    const first = key === "rocket-carts1";
    return `<svg viewBox="0 0 500 190" role="img" aria-label="Две тележки разъезжаются: первая влево 0,4 метра в секунду, вторая вправо ${first ? "0,8" : "0,2"} метра в секунду"><defs><marker id="cart-arrow-${key}" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 Z" fill="#2563eb"/></marker></defs><line x1="35" y1="163" x2="465" y2="163" stroke="#172033" stroke-width="4"/><g fill="#eef4ff" stroke="#172033" stroke-width="2"><rect x="105" y="91" width="95" height="44" rx="5"/><rect x="300" y="91" width="95" height="44" rx="5"/><circle cx="128" cy="147" r="11"/><circle cx="178" cy="147" r="11"/><circle cx="323" cy="147" r="11"/><circle cx="373" cy="147" r="11"/></g><path d="M204 113 Q219 40 235 113 Q251 40 267 113 Q282 40 297 113" fill="none" stroke="#ea580c" stroke-width="3"/><g stroke="#2563eb" stroke-width="4" marker-end="url(#cart-arrow-${key})"><line x1="154" y1="73" x2="57" y2="73"/><line x1="347" y1="73" x2="445" y2="73"/></g><g fill="#172033" font-size="16"><text x="49" y="55">0,4 м/с</text><text x="353" y="55">${first ? "0,8" : "0,2"} м/с</text><text x="124" y="119">${first ? "0,6 кг" : "m₁"}</text><text x="322" y="119">${first ? "m₂" : "0,8 кг"}</text></g></svg>`;
  }
  if (key === "rocket-stages") {
    return `<svg viewBox="0 0 500 180" role="img" aria-label="До разделения две ступени летят вправо со скоростью 6 километров в секунду; после разделения первая летит вправо со скоростью 2 километра в секунду, скорость второй неизвестна"><defs><marker id="stages-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 Z" fill="#2563eb"/></marker></defs><text x="60" y="25">До разделения</text><text x="302" y="25">После разделения</text><g fill="#eef4ff" stroke="#172033" stroke-width="2"><rect x="30" y="80" width="65" height="45"/><path d="M95 80 L155 102 L95 125 Z"/><rect x="275" y="80" width="65" height="45"/><path d="M365 80 L425 102 L365 125 Z"/></g><g fill="#172033" font-size="17" font-weight="700"><text x="48" y="109">I</text><text x="111" y="109">II</text><text x="294" y="109">I</text><text x="387" y="109">II</text></g><g stroke="#2563eb" stroke-width="4" marker-end="url(#stages-arrow)"><line x1="130" y1="57" x2="204" y2="57"/><line x1="294" y1="57" x2="343" y2="57"/><line x1="387" y1="57" x2="465" y2="57"/></g><g fill="#172033" font-size="14"><text x="137" y="43">6 км/с</text><text x="278" y="43">2 км/с</text><text x="398" y="43">v₂ = ?</text><text x="51" y="147">m₁ = 1 т</text><text x="114" y="147">m₂ = 2 т</text></g></svg>`;
  }
  if (key === "circle1" || key === "circle2") {
    const marker = `arrow-${key}`;
    return `<svg viewBox="0 0 340 240" role="img" aria-label="Тело в правой точке окружности; стрелки: 1 вверх, 2 вправо, 3 вниз, 4 к центру"><defs><marker id="${marker}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" class="diagram-arrow"/></marker></defs><circle cx="145" cy="120" r="84" fill="none" stroke="#172033" stroke-width="2"/><circle cx="145" cy="120" r="4" fill="#172033"/><text x="127" y="110">O</text><circle cx="229" cy="120" r="5" fill="#ea580c"/><g class="diagram-vector"><line x1="229" y1="120" x2="229" y2="65" marker-end="url(#${marker})"/><line x1="229" y1="120" x2="290" y2="120" marker-end="url(#${marker})"/><line x1="229" y1="120" x2="229" y2="177" marker-end="url(#${marker})"/><line x1="229" y1="120" x2="171" y2="120" marker-end="url(#${marker})"/></g><g class="diagram-label"><text x="238" y="64">1</text><text x="297" y="125">2</text><text x="238" y="190">3</text><text x="170" y="105">4</text></g></svg>`;
  }
  if (key === "sr15v1q2" || key === "sr15v2q2") {
    const second = key === "sr15v2q2";
    const maxTime = second ? 12 : 6;
    const maxSpeed = second ? 60 : 30;
    const xAt = (time) => 50 + time / maxTime * 250;
    const yAt = (speed) => 125 - speed / maxSpeed * 75;
    const ticks = [0, 1, 2, 3, 4, 5, 6].map((index) => {
      const time = index * maxTime / 6;
      return `<line class="diagram-grid dashed" x1="${xAt(time)}" y1="40" x2="${xAt(time)}" y2="210"/><text x="${xAt(time) - 4}" y="142">${time}</text>`;
    }).join("");
    return `<svg viewBox="0 0 350 240" role="img" aria-label="График скорости брошенного вверх тела"><line class="diagram-axis" x1="50" y1="125" x2="315" y2="125"/><line class="diagram-axis" x1="50" y1="215" x2="50" y2="25"/>${ticks}<line class="diagram-vector" x1="${xAt(0)}" y1="${yAt(maxSpeed)}" x2="${xAt(maxTime)}" y2="${yAt(-maxSpeed)}"/><text x="8" y="26">v, м/с</text><text x="310" y="144">t, с</text><text x="13" y="${yAt(maxSpeed) + 4}">${maxSpeed}</text><text x="6" y="${yAt(-maxSpeed) + 4}">−${maxSpeed}</text></svg>`;
  }
  if (["spring1", "spring2", "friction1", "friction2"].includes(key)) {
    const spring = key.startsWith("spring");
    const second = key.endsWith("2");
    const xMax = spring ? second ? 2 : 0.2 : 40;
    const yMax = spring ? second ? 600 : 20 : second ? 12 : 10;
    const xLabel = spring ? "Δx, м" : "N, Н";
    const yLabel = spring ? "Fупр, Н" : "Fтр, Н";
    const format = (value) => String(Number(value.toFixed(2))).replace(".", ",");
    const xAt = (value) => 50 + value / xMax * 240;
    const yAt = (value) => 185 - value / yMax * 130;
    const grid = [0, 1, 2, 3, 4].map((index) => `<line class="diagram-grid dashed" x1="${xAt(index * xMax / 4)}" y1="55" x2="${xAt(index * xMax / 4)}" y2="185"/><text x="${xAt(index * xMax / 4) - 9}" y="205">${format(index * xMax / 4)}</text>`).join("")
      + [0, 1, 2].map((index) => `<line class="diagram-grid dashed" x1="50" y1="${yAt(index * yMax / 2)}" x2="290" y2="${yAt(index * yMax / 2)}"/><text x="5" y="${yAt(index * yMax / 2) + 4}">${format(index * yMax / 2)}</text>`).join("");
    return `<svg viewBox="0 0 350 235" role="img" aria-label="График: ${yLabel} зависит от ${xLabel}; прямая через начало и точку ${format(xMax)}; ${format(yMax)}">${grid}<line class="diagram-axis" x1="50" y1="185" x2="310" y2="185"/><line class="diagram-axis" x1="50" y1="195" x2="50" y2="30"/><line class="diagram-vector" x1="50" y1="185" x2="290" y2="55"/><text x="280" y="228">${xLabel}</text><text x="5" y="25">${yLabel}</text></svg>`;
  }
  const graph = velocityDiagrams[key];
  if (!graph) return "";
  const mapX = (value) => 50 + value / graph.t * 260;
  const mapY = (value) => 178 - value / graph.v * 135;
  const grid = [...graph.xt.map((value) => `<line class="diagram-grid" x1="${mapX(value)}" y1="38" x2="${mapX(value)}" y2="178"/><text x="${mapX(value) - 4}" y="198">${value}</text>`), ...graph.yt.map((value) => `<line class="diagram-grid" x1="50" y1="${mapY(value)}" x2="310" y2="${mapY(value)}"/><text x="22" y="${mapY(value) + 4}">${value}</text>`)].join("");
  const colors = ["#2563eb", "#ea580c", "#168653"];
  const lines = graph.lines.map((line, index) => {
    const points = line.points.map((point) => `${mapX(point[0])},${mapY(point[1])}`).join(" ");
    const middle = line.points[Math.floor((line.points.length - 1) / 2)];
    const label = line.label ? `<text class="diagram-series-label" x="${mapX(middle[0]) + 10}" y="${mapY(middle[1]) - 8}" fill="${colors[index]}">${line.label}</text>` : "";
    return `<polyline points="${points}" fill="none" stroke="${colors[index]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${label}`;
  }).join("");
  return `<svg viewBox="0 0 350 220" role="img" aria-label="График зависимости проекции скорости от времени">${grid}<line class="diagram-axis" x1="50" y1="178" x2="326" y2="178"/><line class="diagram-axis" x1="50" y1="190" x2="50" y2="22"/>${lines}<text x="322" y="201">t, с</text><text x="7" y="23">vₓ, м/с</text></svg>`;
}

function controlFor(question) {
  const wrapper = document.createElement("div");
  wrapper.dataset.kind = question.kind;
  if (question.kind === "choice") {
    wrapper.className = "choice-grid";
    question.options.forEach((option, index) => {
      const label = document.createElement("label"); label.className = "answer-choice";
      const input = document.createElement("input"); input.type = "radio"; input.name = question.id; input.value = String(index + 1);
      const span = document.createElement("span"); span.textContent = option;
      label.append(input, span); wrapper.append(label);
    });
  } else if (question.kind === "graph") {
    wrapper.className = "choice-grid graph-grid";
    question.graph.lines.forEach((line, index) => {
      const label = document.createElement("label"); label.className = "answer-choice";
      const input = document.createElement("input"); input.type = "radio"; input.name = question.id; input.value = String(index + 1);
      const span = document.createElement("span"); span.innerHTML = graphChoice(question.graph, line, index);
      label.append(input, span); wrapper.append(label);
    });
  } else if (question.kind === "match") {
    wrapper.className = "match-control";
    question.rows.forEach((row, index) => {
      const label = document.createElement("label"); label.textContent = row;
      const select = document.createElement("select"); select.dataset.matchIndex = String(index);
      const placeholder = document.createElement("option"); placeholder.value = ""; placeholder.textContent = "Выберите"; select.append(placeholder);
      question.options.forEach((option, optionIndex) => {
        const value = typeof option === "object" ? option.value : String(optionIndex + 1);
        const labelText = typeof option === "object" ? option.label : option;
        const item = document.createElement("option"); item.value = String(value); item.textContent = `${value}) ${labelText}`; select.append(item);
      });
      label.append(select); wrapper.append(label);
    });
  } else if (question.kind === "formula") {
    buildFormulaInput(wrapper, question.palette);
  } else if (question.kind === "ungraded-text") {
    wrapper.className = "text-control";
    const textarea = document.createElement("textarea"); textarea.rows = 5; textarea.maxLength = 4000; textarea.placeholder = "Запишите ответ для обсуждения с преподавателем";
    const note = document.createElement("p"); note.textContent = "Открытый ответ не входит в автоматическую оценку.";
    wrapper.append(textarea, note);
  } else {
    wrapper.className = "numeric-control";
    const input = document.createElement("input"); input.type = "text"; input.inputMode = question.signed ? "text" : "decimal"; input.placeholder = "Введите ответ";
    const unit = document.createElement("span"); unit.textContent = question.unit || "";
    wrapper.append(input, unit);
  }
  return wrapper;
}

function answerFrom(control, question) {
  if (question.kind === "choice" || question.kind === "graph") return control.querySelector("input:checked")?.value || "";
  if (question.kind === "match") return [...control.querySelectorAll("select")].map((select) => select.value);
  if (question.kind === "formula") return formulaTokens(control);
  if (question.kind === "ungraded-text") return control.querySelector("textarea")?.value.trim() || "";
  return control.querySelector("input")?.value.trim().replace(/[−–—]/g, "-").replace(",", ".") || "";
}

function teacherAnswerText(question, answer) {
  if (!answer || answer.matcherType === "ungraded") return "Открытый вопрос без автоматического ключа.";
  const expected = answer.expected;
  if (answer.matcherType === "choice") {
    const number = Number(expected);
    const option = question.options?.[number - 1];
    return option == null ? `Вариант ${number}` : `Вариант ${number}: ${typeof option === "object" ? option.label : option}`;
  }
  if (answer.matcherType === "match" && Array.isArray(expected)) {
    return expected.map((value, index) => {
      const option = question.options?.find((item, optionIndex) => String(typeof item === "object" ? item.value : optionIndex + 1) === String(value));
      const label = typeof option === "object" ? option.label : option;
      return `${question.rows?.[index] || index + 1} — ${label || value}`;
    }).join("; ");
  }
  if (answer.matcherType === "formula" && Array.isArray(expected)) return expected.join(" или ");
  if (Array.isArray(expected)) return expected.join(" ");
  const unit = question.unit ? ` ${question.unit}` : "";
  const tolerance = answer.matcherType === "numeric" && Number(answer.tolerance) > 0 ? ` (допуск ±${answer.tolerance})` : "";
  return `${expected ?? "—"}${unit}${tolerance}`;
}

function appendTeacherAnswer(card, question) {
  const answer = teacherAnswers.get(`${selectedVariant.id}/${question.id}`);
  const panel = document.createElement("div");
  panel.className = "teacher-answer";
  const label = document.createElement("strong");
  label.textContent = answer?.matcherType === "ungraded" ? "Проверка преподавателем" : "Правильный ответ";
  const value = document.createElement("div");
  value.textContent = teacherAnswerText(question, answer);
  panel.append(label, value);
  if (answer?.solutionHtml) {
    const solution = document.createElement("div");
    solution.className = "teacher-solution";
    solution.append(safeSolutionFragment(answer.solutionHtml));
    panel.append(solution);
  }
  card.append(panel);
}

function displayAnswer(question, value) {
  if (value == null || value === "") return "Ответ не указан";
  if (question.kind === "choice") {
    const option = question.options?.[Number(value) - 1];
    return option == null ? `Вариант ${value}` : `Вариант ${value}: ${typeof option === "object" ? option.label : option}`;
  }
  if (question.kind === "graph") return `График ${value}`;
  if (question.kind === "match" && Array.isArray(value)) {
    return value.map((selected, index) => {
      const option = question.options?.find((item, optionIndex) => String(typeof item === "object" ? item.value : optionIndex + 1) === String(selected));
      return `${question.rows?.[index] || index + 1} — ${typeof option === "object" ? option.label : option || selected}`;
    }).join("; ");
  }
  if (Array.isArray(value)) return value.join(" ");
  return `${value}${question.unit ? ` ${question.unit}` : ""}`;
}

function showStudentChoice(control, question, attempt) {
  if (!attempt) return;
  if (question.kind === "choice" || question.kind === "graph") {
    const input = [...control.querySelectorAll("input")].find((item) => item.value === String(attempt.answer));
    if (input) input.checked = true;
  } else if (question.kind === "match" && Array.isArray(attempt.answer)) {
    [...control.querySelectorAll("select")].forEach((select, index) => { select.value = String(attempt.answer[index] ?? ""); });
  } else if (question.kind === "formula") {
    setFormulaTokens(control, Array.isArray(attempt.answer) ? attempt.answer : []);
  } else if (question.kind === "ungraded-text") control.querySelector("textarea").value = String(attempt.answer ?? "");
  else control.querySelector("input").value = String(attempt.answer ?? "");
}

function appendStudentAnswer(card, question, attempt) {
  const panel = document.createElement("div");
  panel.className = `teacher-student-answer${attempt?.graded && !attempt.correct ? " wrong" : ""}`;
  const label = document.createElement("strong");
  label.textContent = studentName ? `Ответ ученика: ${studentName}` : "Ответ ученика";
  const value = document.createElement("div");
  value.textContent = attempt ? `${displayAnswer(question, attempt.answer)}${attempt.graded ? attempt.correct ? " · верно" : " · неверно" : ""}` : "На этот вопрос ответа пока нет.";
  panel.append(label, value);
  card.append(panel);
}

function renderHomeworkPlot() {
  const figure = document.createElement("figure");
  figure.className = "homework-plot";
  const graph = document.createElement("img");
  graph.src = "tasks/work-energy-velocity-homework.png";
  graph.alt = "График vₓ(t): линейное изменение от −6 м/с при t = 0 с до 2 м/с при t = 4 с.";
  figure.append(graph);
  return figure;
}

function renderQuestions(questions) {
  ui.list.replaceChildren(); answered.clear();
  const grouping = selectedVariant.problemGroups;
  const sections = new Map();
  grouping?.forEach((problem, index) => {
    const section = document.createElement("section");
    section.className = "homework-problem";
    const level = document.createElement("p");
    level.className = "eyebrow";
    level.textContent = problem.level;
    const title = document.createElement("h2");
    title.id = `problem-${problem.id}`;
    title.textContent = `${index + 1}. ${problem.title}`;
    section.setAttribute("aria-labelledby", title.id);
    const prompt = document.createElement("p");
    prompt.className = "question-prompt";
    prompt.textContent = problem.prompt;
    section.append(level, title, prompt);
    if (problem.plot === "kinetic-velocity") section.append(renderHomeworkPlot());
    problem.questionIds.forEach((id, position) => sections.set(id, { section, position }));
    ui.list.append(section);
  });
  questions.forEach((question, index) => {
    const group = sections.get(question.id);
    const card = ui.template.content.firstElementChild.cloneNode(true);
    card.dataset.questionId = question.id;
    card.id = `question-${question.id}`;
    card.querySelector(".question-number").textContent = group ? `Шаг ${group.position + 1} из 3` : `Задание ${index + 1}`;
    card.querySelector(".question-points").textContent = question.scored ? `${question.points} балл${question.points === 1 ? "" : "а"}` : "Без оценки";
    card.querySelector("h2").textContent = question.title || question.prompt;
    if (question.title && question.prompt) { const prompt = document.createElement("p"); prompt.className = "question-prompt"; prompt.textContent = question.prompt; card.querySelector("h2").after(prompt); }
    if (group) {
      const heading = document.createElement("h3");
      heading.textContent = card.querySelector("h2").textContent;
      card.querySelector("h2").replaceWith(heading);
    }
    if (question.diagram) {
      const markup = diagramMarkup(question.diagram);
      if (markup) { const diagram = document.createElement("div"); diagram.className = "question-diagram"; diagram.innerHTML = markup; card.querySelector(".question-control").before(diagram); }
    }
    const control = controlFor(question); card.querySelector(".question-control").append(control);
    const check = card.querySelector(".check-answer");
    if (teacherPreview) {
      const attempt = teacherAttempts.get(`${selectedVariant.id}/${question.id}`);
      showStudentChoice(control, question, attempt);
      check.remove();
      control.querySelectorAll("input,select,button,textarea").forEach((element) => { element.disabled = true; });
      appendStudentAnswer(card, question, attempt);
      appendTeacherAnswer(card, question);
    } else {
      if (!question.scored) check.textContent = "Сохранить ответ";
      else if (group) check.textContent = "Зафиксировать ответ";
      check.addEventListener("click", async () => {
        if (!currentAccess().isOpen) { updateDeadline(); return; }
        const answer = answerFrom(control, question);
        const feedback = card.querySelector(".question-feedback");
        if (answer === "" || (Array.isArray(answer) && (!answer.length || answer.some((value) => !value)))) { feedback.textContent = "Сначала введите ответ."; feedback.className = "question-feedback bad"; return; }
        if (group && question.kind === "numeric" && !Number.isFinite(Number(answer))) {
          feedback.textContent = "Введи число, например −2,5.";
          feedback.className = "question-feedback bad";
          return;
        }
        check.disabled = true; feedback.textContent = "Проверяем…"; feedback.className = "question-feedback";
        try {
          const result = await PhysicsTracker.submitAnswer(currentRun.id, question.id, answer);
          if (result.queued) { feedback.textContent = "Нет сети. Ответ сохранён и будет отправлен автоматически."; feedback.className = "question-feedback queued"; }
          else if (!result.graded) { feedback.textContent = `${studentName ? `${studentName}, ` : ""}ответ сохранён для преподавателя.`; feedback.className = "question-feedback ok"; }
          else { feedback.textContent = result.correct ? `${studentName ? `${studentName}, ` : ""}верно · +${result.points}` : `${studentName ? `${studentName}, ` : ""}ответ неверный.`; feedback.className = `question-feedback ${result.correct ? "ok" : "bad"}`; }
          answered.set(question.id, result); control.querySelectorAll("input,select,button,textarea").forEach((element) => element.disabled = true);
        } catch (error) { check.disabled = false; feedback.textContent = error.message; feedback.className = "question-feedback bad"; }
      });
    }
    (group?.section || ui.list).append(card);
  });
}

function focusPreviewQuestion() {
  if (!teacherPreview || !previewQuestionId) return;
  const target = document.getElementById(`question-${previewQuestionId}`);
  if (!target) return;
  target.classList.add("teacher-focus");
  requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "center" }));
}

function renderTeacherPreview(variantId) {
  selectedVariant = content.variants.find((variant) => variant.id === variantId) || content.variants[0];
  document.querySelectorAll(".variant-button").forEach((button) => button.classList.toggle("active", button.dataset.variant === selectedVariant.id));
  ui.result.hidden = true;
  ui.solutions.hidden = true;
  ui.submitPanel.hidden = true;
  ui.banner.hidden = false;
  const heading = document.createElement("strong"); heading.textContent = "Просмотр преподавателя";
  const description = document.createElement("span"); description.textContent = `${selectedVariant.title}${studentName ? ` · ответы ученика ${studentName}` : ""} · изменения не сохраняются`;
  ui.banner.replaceChildren(heading, description);
  renderQuestions(selectedVariant.questions);
  focusPreviewQuestion();
}

function selectVariant(variantId) {
  if (teacherPreview) { renderTeacherPreview(variantId); return; }
  if (!currentAccess().isOpen && !currentRun) { renderClosedState(); return; }
  selectedVariant = content.variants.find((variant) => variant.id === variantId);
  document.querySelectorAll(".variant-button").forEach((button) => button.classList.toggle("active", button.dataset.variant === variantId));
  ui.result.hidden = true;
  ui.solutions.hidden = true;
  ui.submitPanel.hidden = true;
  ui.list.replaceChildren();
  ui.banner.hidden = false;
  ui.banner.replaceChildren();
  const text = document.createElement("div");
  const title = document.createElement("strong"); title.textContent = selectedVariant.title;
  const note = document.createElement("span"); note.textContent = `${studentName ? `${studentName}, ` : ""}попытка начнётся только после нажатия кнопки. После старта вариант изменить нельзя.`;
  if (isFourVariantControl() && (completedVariantCounts.get(variantId) || 0) >= 2) {
    note.textContent = "Обе сдачи этого варианта завершены. Выберите другой вариант.";
    text.append(title, note);
    ui.banner.append(text);
    return;
  }
  text.append(title, note);
  const start = document.createElement("button"); start.type = "button"; start.className = "primary-button compact"; start.textContent = "Начать работу";
  start.addEventListener("click", () => void beginRun(start));
  ui.banner.append(text, start);
}

async function beginRun(startButton = null) {
  if (!selectedVariant) return;
  if (startButton) { startButton.disabled = true; startButton.textContent = "Открываем…"; }
  document.querySelectorAll(".variant-button").forEach((button) => { button.disabled = true; });
  try {
    currentRun = await PhysicsTracker.startRun(activity.id, selectedVariant.id);
    if (currentRun.access) taskAccess = currentRun.access;
    if (currentRun.variantId !== selectedVariant.id) {
      selectedVariant = content.variants.find((variant) => variant.id === currentRun.variantId);
      if (!selectedVariant) throw new Error("Вариант активной попытки больше не опубликован. Обратитесь к преподавателю.");
    }
    ui.banner.hidden = false;
    const pointsWord = selectedVariant.maxPoints % 10 === 1 && selectedVariant.maxPoints % 100 !== 11 ? "балл" : selectedVariant.maxPoints % 10 >= 2 && selectedVariant.maxPoints % 10 <= 4 && !(selectedVariant.maxPoints % 100 >= 12 && selectedVariant.maxPoints % 100 <= 14) ? "балла" : "баллов";
    const heading = document.createElement("strong");
    heading.textContent = `${studentName ? `${studentName} · ` : ""}${isFourVariantControl() ? `${selectedVariant.title} · ${completedVariantCounts.get(selectedVariant.id) ? "пересдача" : "первая сдача"}` : currentRun.runNo === 1 ? "Первая сдача" : "Пересдача"}${selectedVariant.maxPoints === 0 ? " · без оценки" : ""}`;
    const description = document.createElement("span");
    description.textContent = selectedVariant.maxPoints === 0 ? "Одна попытка на каждый вопрос. Ответы увидит преподаватель." : `Одна попытка на ${selectedVariant.problemGroups ? "каждый шаг" : "каждый вопрос"} · ${selectedVariant.maxPoints} ${pointsWord}`;
    ui.banner.replaceChildren(heading, description);
    renderQuestions(selectedVariant.questions);
    for (const attempt of currentRun.attempts || []) {
      const card = ui.list.querySelector(`[data-question-id="${CSS.escape(attempt.questionId)}"]`);
      if (!card) continue;
      const feedback = card.querySelector(".question-feedback");
      feedback.textContent = !attempt.graded ? `${studentName ? `${studentName}, ` : ""}ответ уже сохранён для преподавателя.` : attempt.correct ? `${studentName ? `${studentName}, ` : ""}уже проверено: верно · +${attempt.points}` : `${studentName ? `${studentName}, ` : ""}уже проверено: ответ неверный.`;
      feedback.className = `question-feedback ${!attempt.graded || attempt.correct ? "ok" : "bad"}`;
      card.querySelectorAll("input,select,button,textarea").forEach((element) => element.disabled = true);
      answered.set(attempt.questionId, attempt);
    }
    ui.submit.disabled = false;
    ui.submit.textContent = selectedVariant.maxPoints === 0 ? "Завершить" : "Сдать работу";
    ui.submitPanel.hidden = false;
    await showSolutionsIfReleased();
    updateDeadline();
  } catch (error) {
    const panel = document.createElement("div"); panel.className = "empty-panel"; panel.textContent = error.message;
    ui.list.replaceChildren(panel);
    ui.submitPanel.hidden = true;
    document.querySelectorAll(".variant-button").forEach((button) => { button.disabled = false; });
    if (startButton) { startButton.disabled = false; startButton.textContent = "Начать работу"; }
  }
}

function renderVariants() {
  if (content.variants.length <= 1) { selectVariant(content.variants[0].id); return; }
  ui.variants.hidden = false;
  ui.variants.innerHTML = `<p>Выберите вариант или работу:</p>`;
  content.variants.forEach((variant) => {
    const button = document.createElement("button"); button.type = "button"; button.className = "variant-button"; button.dataset.variant = variant.id;
    button.textContent = `${variant.title}${isFourVariantControl() ? ` · ${completedVariantCounts.get(variant.id) || 0}/2` : ""}`;
    button.addEventListener("click", () => selectVariant(variant.id)); ui.variants.append(button);
  });
}

function safeSolutionFragment(html) {
  const allowed = new Set(["P", "STRONG", "B", "EM", "I", "BR", "SUB", "SUP", "UL", "OL", "LI"]);
  const source = new DOMParser().parseFromString(String(html || ""), "text/html");
  const fragment = document.createDocumentFragment();
  const append = (input, output) => {
    input.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) output.append(document.createTextNode(node.textContent || ""));
      else if (node.nodeType === Node.ELEMENT_NODE && allowed.has(node.tagName)) {
        const clean = document.createElement(node.tagName.toLowerCase()); append(node, clean); output.append(clean);
      }
    });
  };
  append(source.body, fragment);
  return fragment;
}

async function showSolutionsIfReleased() {
  try {
    const data = await PhysicsTracker.loadReleasedSolutions(activity.id, selectedVariant.id);
    if (!data.solutions?.length) return;
    ui.solutions.hidden = false;
    const eyebrow = document.createElement("p"); eyebrow.className = "eyebrow"; eyebrow.textContent = "Разбор";
    const heading = document.createElement("h2"); heading.textContent = studentName ? `${studentName}, решения открыты преподавателем` : "Решения открыты преподавателем";
    ui.solutions.replaceChildren(eyebrow, heading);
    data.solutions.forEach((item) => {
      const article = document.createElement("article"); article.className = "solution-item";
      const label = document.createElement("b");
      const problemIndex = selectedVariant.problemGroups?.findIndex(problem => problem.questionIds.includes(item.questionId)) ?? -1;
      const step = selectedVariant.questions.find(question => question.id === item.questionId);
      label.textContent = problemIndex >= 0 && step
        ? `Задача ${problemIndex + 1} · ${step.title}`
        : item.questionId;
      const body = document.createElement("div"); body.append(safeSolutionFragment(item.solutionHtml));
      article.append(label, body); ui.solutions.append(article);
    });
  } catch (_) { /* Solutions are intentionally unavailable before release. */ }
}

function renderResult(result, automatic = false) {
  ui.submitPanel.hidden = true;
  disableTaskControls();
  ui.result.hidden = false;
  const safeName = escapeHtml(studentName);
  const automaticNote = automatic ? `${safeName ? `${safeName}, ` : ""}время закончилось, поэтому работа была сдана автоматически. ` : "";
  if (isFourVariantControl()) {
    const variantCount = (completedVariantCounts.get(result.variantId) || 0) + 1;
    completedVariantCounts.set(result.variantId, variantCount);
    const submittedCount = [...completedVariantCounts.values()].reduce((sum, count) => sum + count, 0);
    const remaining = Math.max(0, content.variants.length * 2 - submittedCount);
    const next = remaining ? `Осталось доступных сдач: ${remaining}.` : "Все четыре варианта и их пересдачи завершены.";
    const variantNote = variantCount === 1 ? "Для этого варианта доступна пересдача." : "Обе сдачи этого варианта завершены.";
    ui.result.innerHTML = result.grade == null
      ? `<p class="eyebrow">Готово</p><h2>Ответы по ${escapeHtml(selectedVariant.title.toLowerCase())} сохранены</h2><p>${automaticNote}${variantNote} ${next}</p><a class="activity-link" href="./">Вернуться к каталогу <span>→</span></a>`
      : `<p class="eyebrow">Результат${safeName ? ` · ${safeName}` : ""}</p><div class="grade-circle">${result.grade}</div><h2>${safeName ? `${safeName}, ` : ""}${result.score} из ${result.maxPoints} · ${result.percent}%</h2><p>${automaticNote}${escapeHtml(selectedVariant.title)} сдан. ${variantNote} ${next} В журнале сохранены все результаты.</p><a class="activity-link" href="./">Вернуться к каталогу <span>→</span></a>`;
    return;
  }
  ui.result.innerHTML = result.grade == null
    ? `<p class="eyebrow">Готово</p><h2>${safeName ? `${safeName}, ответы` : "Ответы"} сохранены без оценки</h2><p>${automaticNote}Преподаватель увидит их в журнале. ${result.runNo === 1 ? "При необходимости доступна ещё одна полная сдача." : "Обе сдачи сохранены."}</p><a class="activity-link" href="./">Вернуться к каталогу <span>→</span></a>`
    : `<p class="eyebrow">Результат${safeName ? ` · ${safeName}` : ""}</p><div class="grade-circle">${result.grade}</div><h2>${safeName ? `${safeName}, ` : ""}${result.score} из ${result.maxPoints} · ${result.percent}%</h2><p>${automaticNote}${result.runNo === 1 ? "Теперь доступна одна пересдача. В журнал пойдёт лучший результат." : "Пересдача завершена. В журнале сохранены оба результата."}</p><a class="activity-link" href="./">Вернуться к каталогу <span>→</span></a>`;
  showOscillationsReviewLink(result, true);
}

async function finishRun(automatic = false) {
  if (!currentRun || currentRun.status !== "in_progress" || autoSubmitting) return;
  autoSubmitting = true;
  ui.submit.disabled = true;
  if (automatic) {
    disableTaskControls();
    ui.submit.textContent = "Время вышло — сдаём…";
    PhysicsTracker.discardPending(currentRun.id);
  }
  try {
    if (!automatic) {
      const pending = await PhysicsTracker.flushPending(currentRun.id);
      if (pending.pending) throw new Error("Не все сохранённые ответы отправлены. Проверьте интернет и попробуйте снова.");
      if (pending.failed) throw new Error("Некоторые ответы не удалось сохранить. Обновите страницу и отправьте их заново.");
    }
    const result = await PhysicsTracker.submitRun(currentRun.id);
    currentRun.status = "submitted";
    renderResult(result, automatic);
  } catch (error) {
    if (automatic) {
      ui.submitPanel.hidden = false;
      ui.submit.disabled = false;
      ui.submit.textContent = "Завершить сдачу";
      document.querySelector("#submit-note").textContent = "Время закончилось. Нажмите кнопку после восстановления связи.";
    } else {
      alert(error.message);
      ui.submit.disabled = false;
    }
  } finally { autoSubmitting = false; }
}

ui.submit.addEventListener("click", async () => {
  if (!currentRun || (!currentAccess().isOpen && ui.submit.textContent !== "Завершить сдачу")) return;
  if (currentAccess().isOpen && !confirm(`${studentName ? `${studentName}, сдать работу?` : "Сдать работу?"} Ответы этой попытки больше нельзя будет изменить.`)) return;
  await finishRun(!currentAccess().isOpen);
});

async function init() {
  if (!activityId) throw new Error("В ссылке не указана работа.");
  const [catalogResponse, contentResponse] = await Promise.all([
    fetch("data/activities.json", { cache: "no-store" }),
    fetch(`data/task-content/${encodeURIComponent(activityId)}.json`, { cache: "no-store" }),
  ]);
  if (!catalogResponse.ok || !contentResponse.ok) throw new Error("Материалы работы не найдены.");
  const catalog = (await catalogResponse.json()).activities;
  activity = catalog.find((item) => item.id === activityId);
  content = await contentResponse.json();
  if (!activity) throw new Error("Работа отсутствует в каталоге.");
  document.body.classList.toggle("grouped-homework", Boolean(content.variants[0]?.problemGroups));
  document.title = `${activity.title} · Физика`;
  ui.subject.textContent = activity.subject; ui.title.textContent = activity.title; ui.description.textContent = activity.description;
  if (teacherPreview) {
    document.querySelector(".brand small").textContent = "Просмотр";
    const answerData = await PhysicsTracker.loadTeacherAnswers(activity.id, previewStudentId);
    studentName = answerData.student?.name || "";
    answerData.answers.forEach((answer) => teacherAnswers.set(`${answer.variantId}/${answer.questionId}`, answer));
    answerData.attempts.forEach((attempt) => {
      const key = `${attempt.variantId}/${attempt.questionId}`;
      if (!teacherAttempts.has(key)) teacherAttempts.set(key, attempt);
    });
    const targetVariant = content.variants.find((variant) => variant.questions.some((question) => question.id === previewQuestionId)) || content.variants[0];
    renderVariants();
    if (content.variants.length > 1) renderTeacherPreview(targetVariant.id);
    return;
  }
  const entryKey = `physics-entry:${activity.id}`;
  const entryId = sessionStorage.getItem(entryKey) || crypto.randomUUID();
  sessionStorage.removeItem(entryKey);
  const opened = await PhysicsTracker.openActivity(activity.id, entryId);
  const progress = await PhysicsTracker.loadProgress(activity.id);
  studentName = progress.student?.name || "";
  if (studentName) {
    document.title = `${studentName} · ${activity.title}`;
    document.querySelector(".brand small").textContent = studentName;
    ui.submitTitle.textContent = `${studentName}, после сдачи ответы нельзя будет изменить`;
  }
  if (progress.serverTime) serverOffsetMs = Date.parse(progress.serverTime) - Date.now();
  const activityProgress = progress.activities?.find((item) => item.activityId === activity.id);
  const latestSubmission = (activityProgress?.runs || []).filter(run => run.status === "submitted").at(-1);
  showOscillationsReviewLink(latestSubmission);
  completedVariantCounts = new Map();
  for (const run of activityProgress?.runs || []) {
    if (run.status === "submitted") completedVariantCounts.set(run.variantId, (completedVariantCounts.get(run.variantId) || 0) + 1);
  }
  taskAccess = activityProgress || opened.access || taskAccess;
  const active = activityProgress?.runs?.find((run) => run.status === "in_progress");
  if (active) {
    currentRun = active;
    selectVariant(active.variantId);
    await beginRun();
  } else if (currentAccess().isOpen) renderVariants();
  else renderClosedState();
  updateDeadline();
  window.setInterval(updateDeadline, 1000);
}

init().catch((error) => { ui.title.textContent = "Не удалось открыть работу"; ui.description.textContent = error.message; });
