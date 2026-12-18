import { startGuidedPractice } from "./guided-practice.js?v=6";
import { pendulumMotion, pendulumPeriod } from "./pendulum-model.js?v=1";

const cycleTarget = 10;
const storageKey = "physics-pendulum-measurements-v1";
const trials = {
  reference: { length: 0.4, mass: 100, angle: 10 },
  length: { length: 1.6, mass: 100, angle: 10 },
  mass: { length: 0.4, mass: 400, angle: 10 },
  smallAngle: { length: 0.4, mass: 100, angle: 15 },
  largeAngle: { length: 0.4, mass: 100, angle: 60 },
};
const roundHundredth = value => Math.round(value * 100) / 100;
const format = (value, digits = 0) => value.toLocaleString("ru-RU", {
  minimumFractionDigits: digits, maximumFractionDigits: Math.max(digits, 2), useGrouping: false,
});
const trialKey = ({ length, mass, angle }) => `${length}/${mass}/${angle}`;
const describe = ({ length, mass, angle }) => `${format(length)} м, ${mass} г и ${angle}°`;
const timeFor = trial => roundHundredth(cycleTarget * pendulumPeriod(trial.length, trial.angle));

const canvas = document.querySelector("#pendulum-canvas");
const parameters = [
  { name: "length", label: value => `${format(value)} м` },
  { name: "mass", label: value => `${value} г` },
  { name: "angle", label: value => `${value}°` },
].map(parameter => ({
  ...parameter,
  input: document.getElementById(`pendulum-${parameter.name}`),
  output: document.getElementById(`pendulum-${parameter.name}-value`),
}));
const fast = document.querySelector("#pendulum-fast");
const startButton = document.querySelector("#pendulum-start");
const resetButton = document.querySelector("#pendulum-reset");
const stopwatch = document.querySelector("#pendulum-time");
const count = document.querySelector("#pendulum-count");
const status = document.querySelector("#pendulum-status");
const results = document.querySelector("#pendulum-results-body");
const table = document.querySelector("#pendulum-table-wrap");
const emptyTable = document.querySelector("#pendulum-empty");

function readSettings() {
  return Object.fromEntries(parameters.map(({ name, input }) => [name, input.valueAsNumber]));
}

function loadMeasurements() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(stored)) return new Map();
    return new Map(stored
      .filter(row => row && Number.isFinite(row.time) && row.time > 0 &&
        parameters.every(({ name, input }) => Number.isFinite(row[name]) &&
          row[name] >= Number(input.min) && row[name] <= Number(input.max)))
      .map(row => [trialKey(row), row]));
  } catch {
    return new Map();
  }
}

const measurements = loadMeasurements();
let settings = readSettings();
let motion = pendulumMotion(settings.length, settings.angle);
let elapsed = 0;
let mode = "ready";
let animationFrame;

function drawPendulum() {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const density = window.devicePixelRatio || 1;
  const pixelWidth = Math.round(width * density);
  const pixelHeight = Math.round(height * density);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(density, 0, 0, density, 0, 0);
  context.clearRect(0, 0, width, height);

  const x = width / 2;
  const y = 32;
  const thread = Math.min(height - 72, width / 2 - 28) * settings.length / 1.6;
  const bobRadius = 10 + (settings.mass - 50) / 56.25;
  const angle = motion.angleAt(elapsed);
  const bobX = x + thread * Math.sin(angle);
  const bobY = y + thread * Math.cos(angle);
  const limit = settings.angle * Math.PI / 180;

  context.strokeStyle = "#a0b2ce";
  context.lineWidth = 1;
  context.setLineDash([4, 4]);
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x, height - 24);
  context.stroke();
  context.setLineDash([]);

  context.strokeStyle = "#b9c9e4";
  context.beginPath();
  context.arc(x, y, thread, Math.PI / 2 - limit, Math.PI / 2 + limit);
  context.stroke();

  context.strokeStyle = "#2e59be";
  context.lineWidth = 2.5;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(bobX, bobY);
  context.stroke();

  context.fillStyle = "#142c4a";
  context.fillRect(x - 47, y - 9, 94, 6);
  context.beginPath();
  context.arc(x, y, 4, 0, 2 * Math.PI);
  context.fill();

  context.fillStyle = "#2e59be";
  context.beginPath();
  context.arc(bobX, bobY, bobRadius, 0, 2 * Math.PI);
  context.fill();
  context.strokeStyle = "#fff";
  context.lineWidth = 2;
  context.stroke();

  context.font = "12px system-ui, sans-serif";
  context.fillStyle = "#4b5d79";
  context.textAlign = "center";
  context.fillText("Положение равновесия", x, height - 8);
}

function updateReadout() {
  stopwatch.value = `${format(elapsed, 2)} с`;
  const fullCycles = mode === "finished" ? cycleTarget : Math.floor(elapsed / motion.period);
  count.value = `${fullCycles} / ${cycleTarget}`;
  drawPendulum();
}

function renderResults() {
  table.hidden = measurements.size === 0;
  emptyTable.hidden = !table.hidden;
  results.innerHTML = [...measurements.values()].reverse().map(row => {
    return `<tr><td>${format(row.length)}</td><td>${row.mass}</td><td>${row.angle}</td><td>${format(row.time, 2)}</td></tr>`;
  }).join("");
}

function saveResults() {
  try { localStorage.setItem(storageKey, JSON.stringify([...measurements.values()])); }
  catch { /* Measurements remain available on the open page. */ }
  renderResults();
}

function setMode(next) {
  mode = next;
  const active = mode === "running" || mode === "paused";
  for (const { input } of parameters) input.disabled = active;
  fast.disabled = active;
  resetButton.disabled = mode === "ready";
  startButton.textContent = {
    ready: "Отпустить маятник", running: "Пауза", paused: "Продолжить", finished: "Повторить опыт",
  }[mode];
}

function stopAnimation() {
  cancelAnimationFrame(animationFrame);
  animationFrame = undefined;
}

function resetTimer() {
  stopAnimation();
  elapsed = 0;
  setMode("ready");
  updateReadout();
  status.textContent = "Установи параметры из текущего этапа и отпусти маятник.";
}

function updateSettings() {
  settings = readSettings();
  motion = pendulumMotion(settings.length, settings.angle);
  for (const { name, input, output, label } of parameters) {
    output.value = label(settings[name]);
    input.setAttribute("aria-valuetext", name === "angle" ? `${settings[name]} градусов` : output.value);
  }
  resetTimer();
}

function finishMeasurement() {
  const time = roundHundredth(elapsed);
  const key = trialKey(settings);
  measurements.delete(key);
  measurements.set(key, { ...settings, time });
  saveResults();
  setMode("finished");
  status.textContent = `Замер записан. Десять колебаний за ${format(time, 2)} с.`;
}

startButton.addEventListener("click", () => {
  if (mode === "running") {
    stopAnimation();
    setMode("paused");
    status.textContent = "Секундомер на паузе.";
    return;
  }
  if (mode === "finished") elapsed = 0;
  const initialElapsed = elapsed;
  const duration = cycleTarget * motion.period;
  const rate = fast.checked ? 4 : 1;
  let firstFrame;
  setMode("running");
  status.textContent = "Идёт замер времени десяти колебаний.";
  function animate(timestamp) {
    firstFrame ??= timestamp;
    elapsed = Math.min(duration, initialElapsed + (timestamp - firstFrame) * rate / 1000);
    if (elapsed >= duration) finishMeasurement();
    else animationFrame = requestAnimationFrame(animate);
    updateReadout();
  }
  animationFrame = requestAnimationFrame(animate);
});

resetButton.addEventListener("click", resetTimer);
for (const { input } of parameters) input.addEventListener("input", updateSettings);
const viewSize = new ResizeObserver(drawPendulum);
viewSize.observe(canvas);
renderResults();
updateSettings();

function requires(...testRuns) {
  return () => {
    const pending = testRuns.find(trial => !measurements.has(trialKey(trial)));
    return pending ? `Сначала запиши в таблицу замер с параметрами ${describe(pending)}.` : "";
  };
}

const apparatusLink = '<a class="pendulum-link" href="#pendulum-lab">К маятнику ↑</a>';
const referenceTime = timeFor(trials.reference);
const lengthTime = timeFor(trials.length);
const massTime = timeFor(trials.mass);
const smallTime = timeFor(trials.smallAngle);
const largeTime = timeFor(trials.largeAngle);
const labProblem = {
  id: "pendulum-lab",
  title: "Пять опытов с маятником",
  short: "Замеры и выводы",
  category: "Колебания и волны",
  subtitle: "Запиши прогноз в черновике. В каждом сравнении меняй только указанный параметр.",
  steps: [
    {
      kind: "number", phase: "Исходный опыт", label: "Измерь период",
      prompt: `Установи ${describe(trials.reference)}. Запусти секундомер и дождись, пока замер появится в таблице. Вычисли период одного колебания. Округли до сотых секунды. ${apparatusLink}`,
      answer: roundHundredth(referenceTime / cycleTarget), unit: "с", tolerance: 0.001,
      prerequisite: requires(trials.reference),
      hints: ["В таблице записано время десяти колебаний.", "Подели показание секундомера на десять и округли результат до сотых."],
      explain: `Период — время одного полного колебания. T = ${format(referenceTime, 2)}/10 ≈ ${format(roundHundredth(referenceTime / cycleTarget), 2)} с.`,
    },
    {
      kind: "number", phase: "Опыт с длиной нити", label: "Удлини нить в четыре раза",
      prompt: `Проведи второй замер при ${describe(trials.length)}. Найди отношение нового периода к исходному. Используй время десяти колебаний из двух строк таблицы. ${apparatusLink}`,
      answer: lengthTime / referenceTime, unit: "без единиц", tolerance: 0.01,
      prerequisite: requires(trials.reference, trials.length),
      hints: ["Масса и угол остались такими же, как в исходном опыте.", "В обоих замерах по 10 колебаний, поэтому отношение периодов равно отношению показаний секундомера."],
      explain: `Отношение периодов равно ${format(lengthTime, 2)}/${format(referenceTime, 2)} = 2. Длина выросла в 4 раза, период — в 2 раза.`,
    },
    {
      kind: "number", phase: "Опыт с массой груза", label: "Увеличь массу",
      prompt: `Верни исходную длину. Установи ${describe(trials.mass)} и сделай замер. На сколько секунд отличается время десяти колебаний от исходного? ${apparatusLink}`,
      answer: Math.abs(massTime - referenceTime), unit: "с", tolerance: 0.001,
      prerequisite: requires(trials.reference, trials.mass),
      hints: ["Сравни строки с одинаковыми длиной и углом.", "Вычти меньшее время из большего. Если времена совпали, введи ноль."],
      explain: `В обоих опытах десять колебаний заняли ${format(referenceTime, 2)} с. В модели период не зависит от массы груза.`,
    },
    {
      kind: "number", phase: "Опыт с малым углом", label: "Сравни 10° и 15°",
      prompt: `Установи ${describe(trials.smallAngle)}. На сколько увеличилось время десяти колебаний по сравнению с исходным опытом? Введи разность показаний до сотых секунды. ${apparatusLink}`,
      answer: roundHundredth(smallTime - referenceTime), unit: "с", tolerance: 0.001,
      prerequisite: requires(trials.reference, trials.smallAngle),
      hints: ["Сравни показания секундомера при 15° и 10°.", "Вычти исходное время из нового. Делить на десять на этом этапе не нужно."],
      explain: `Разность равна ${format(smallTime, 2)} − ${format(referenceTime, 2)} = ${format(smallTime - referenceTime, 2)} с за десять колебаний. Для одного колебания разница ещё меньше, поэтому для малых углов часто используют приближение.`,
    },
    {
      kind: "number", phase: "Опыт с большим углом", label: "Отклони маятник на 60°",
      prompt: `Проведи последний замер при ${describe(trials.largeAngle)}. Найди период одного колебания и округли его до сотых секунды. ${apparatusLink}`,
      answer: roundHundredth(largeTime / cycleTarget), unit: "с", tolerance: 0.001,
      prerequisite: requires(trials.reference, trials.largeAngle),
      hints: ["Для периода нужен результат с углом 60°.", "Подели время десяти колебаний на десять. Сравни с периодом первого опыта."],
      explain: `При 60° T = ${format(largeTime, 2)}/10 ≈ ${format(roundHundredth(largeTime / cycleTarget), 2)} с. При тех же длине и массе период заметно увеличился.`,
    },
    {
      kind: "formula", phase: "Объяснение результатов", label: "Формула периода для малых углов",
      prompt: "Собери формулу периода T через длину нити l и ускорение свободного падения g.",
      palette: ["T", "l", "g", "m", "2", "π", "√", "(", ")", "≈", "=", "/", "×"],
      answer: ["T≈2π√(l/g)", "T=2π√(l/g)", "2π√(l/g)", "T=2√(l/g)π", "T=π2√(l/g)", "T=2π(√l/√g)", "2π(√l/√g)"],
      prerequisite: requires(...Object.values(trials)),
      hints: ["По результатам опыта период пропорционален квадратному корню из длины.", "Под корнем отношение l к g. Множитель перед корнем равен 2π."],
      explain: "При малом угле T ≈ 2π√(l/g). Массы в формуле нет. Для большого угла измеренный период выше значения по этой формуле.",
    },
  ],
  takeaways: [
    "При удлинении нити в четыре раза период удвоился.",
    "При изменении массы и тех же длине и угле период сохранился.",
    "Малое изменение начального угла почти не повлияло на период. При большом угле период вырос заметнее.",
  ],
};

const wideScreen = window.matchMedia("(min-width: 901px)");
const sidebar = document.querySelector(".sidebar");
sidebar.open = wideScreen.matches;
wideScreen.addEventListener("change", ({ matches }) => { sidebar.open = matches; });

startGuidedPractice({
  problems: [labProblem],
  storageKey: "physics-pendulum-lab-v1",
  renderProblemCard: () => "",
  onReset() {
    measurements.clear();
    saveResults();
    for (const { input } of parameters) input.value = input.defaultValue;
    fast.checked = false;
    updateSettings();
  },
});
