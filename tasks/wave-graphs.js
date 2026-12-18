import { startGuidedPractice } from "./guided-practice.js?v=5";

const amplitude = 4; // см
const wavelength = 0.8; // м
const period = 0.4; // с
const speed = wavelength / period;
const probeX = 0.4;
const initialCrestX = 1.2;
const comparisonTime = 0.3;
const playbackScale = 8000; // 8 секунд наблюдения на 1 секунду модельного времени

function displacement(x, time) {
  return amplitude * Math.cos(2 * Math.PI * ((x - probeX) / wavelength - time / period));
}

function formatNumber(value, decimals = 2) {
  const rounded = Number(value.toFixed(decimals));
  return rounded.toLocaleString("ru-RU", { maximumFractionDigits: decimals });
}

const spaceCanvas = document.querySelector("#space-plot");
const timeCanvas = document.querySelector("#time-plot");
const slider = document.querySelector("#wave-time");
const timeValue = document.querySelector("#wave-time-value");
const playButton = document.querySelector("#play-wave");
const readings = document.querySelector(".wave-readings");
const spaceReadings = document.querySelector("#space-readings");
let frameTime = 0;
let animationFrame;

function drawPlot(canvas, { range, division, horizontalLabel, curve, markers }) {
  const { width, height } = canvas.getBoundingClientRect();
  if (width === 0 || height === 0) return;
  const density = window.devicePixelRatio || 1;
  const pixelWidth = Math.round(width * density);
  const pixelHeight = Math.round(height * density);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(density, 0, 0, density, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const left = 31;
  const right = width - 16;
  const top = 21;
  const bottom = height - 42;
  const x = value => left + (right - left) * value / range;
  const y = value => top + (5 - value) / 10 * (bottom - top);
  const line = (startX, startY, endX, endY, color) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  };

  ctx.font = "12px system-ui, sans-serif";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#324765";
  ctx.textAlign = "center";
  for (let tick = 0; tick <= Math.round(2 * range / division); tick++) {
    const value = tick * division / 2;
    const major = tick % 2 === 0;
    line(x(value), top, x(value), bottom, major ? "#c4d3e9" : "#e1e9f4");
    if (major) ctx.fillText(formatNumber(value), x(value), bottom + 17);
  }
  for (const value of [-4, -2, 0, 2, 4]) {
    const coordinate = y(value);
    line(left, coordinate, right, coordinate, value === 0 ? "#7085a5" : "#c4d3e9");
    ctx.textAlign = "right";
    ctx.fillText(formatNumber(value).replace("-", "−"), left - 5, coordinate + 4);
  }
  line(left, top, left, bottom, "#7085a5");
  line(left, bottom, right, bottom, "#7085a5");
  ctx.textAlign = "left";
  ctx.fillText("y, см", 2, 14);
  ctx.textAlign = "right";
  ctx.fillText(horizontalLabel, right, height - 5);

  for (const marker of markers) {
    ctx.setLineDash([3, 4]);
    line(x(marker.at), top, x(marker.at), bottom, marker.color);
    ctx.setLineDash([]);
  }

  ctx.strokeStyle = "#2e59be";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let panelX = 0; panelX <= 240; panelX++) {
    const value = range * panelX / 240;
    if (panelX === 0) ctx.moveTo(x(value), y(curve(value)));
    else ctx.lineTo(x(value), y(curve(value)));
  }
  ctx.stroke();

  for (const marker of markers) {
    const markerX = x(marker.at);
    const markerY = y(curve(marker.at));
    ctx.fillStyle = marker.color;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(markerX, markerY, 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    if (marker.label) {
      ctx.textAlign = "left";
      ctx.fillText(marker.label, markerX + 8, markerY - 7);
    }
  }
}

const spatialCurve = x => displacement(x, frameTime);
const probeCurve = time => displacement(probeX, time);

function paint() {
  drawPlot(spaceCanvas, {
    range: 2.4, division: 0.4, horizontalLabel: "x, м", curve: spatialCurve,
    markers: [
      { at: probeX, color: "#4b47a0", label: "P" },
      { at: initialCrestX + speed * frameTime, color: "#a35b12" },
    ],
  });
  drawPlot(timeCanvas, {
    range: 1.2, division: 0.2, horizontalLabel: "t, с", curve: probeCurve,
    markers: [{ at: frameTime, color: "#4b47a0" }],
  });
}

function tableRows(interval, curve) {
  return Array.from({ length: 13 }, (_, index) => {
    const value = index * interval;
    return `<tr><th scope="row">${formatNumber(value)}</th><td>${formatNumber(curve(value), 1)}</td></tr>`;
  }).join("");
}

function updateFrame(time) {
  frameTime = time;
  const label = `${frameTime.toFixed(2).replace(".", ",")} с`;
  slider.value = String(frameTime);
  slider.setAttribute("aria-valuetext", label);
  timeValue.value = label;
  paint();
  if (readings.open) spaceReadings.innerHTML = tableRows(0.2, spatialCurve);
}

function stopWave() {
  cancelAnimationFrame(animationFrame);
  animationFrame = undefined;
  playButton.textContent = "Пустить волну";
}

function selectFrame(time) {
  stopWave();
  updateFrame(time);
}

slider.addEventListener("input", () => selectFrame(slider.valueAsNumber));
document.querySelector("#reset-wave").addEventListener("click", () => selectFrame(0));
document.querySelector("#check-frame").addEventListener("click", () => selectFrame(comparisonTime));
readings.addEventListener("toggle", () => {
  if (readings.open) spaceReadings.innerHTML = tableRows(0.2, spatialCurve);
});
document.querySelector("#time-readings").innerHTML = tableRows(0.1, probeCurve);

playButton.addEventListener("click", () => {
  if (animationFrame !== undefined) {
    stopWave();
    return;
  }
  if (frameTime >= period) updateFrame(0);
  const initialTime = frameTime;
  const start = performance.now();
  playButton.textContent = "Пауза";
  function animate(timestamp) {
    const time = Math.min(period, Math.round(100 * (initialTime + (timestamp - start) / playbackScale)) / 100);
    if (time !== frameTime) updateFrame(time);
    if (time < period) animationFrame = requestAnimationFrame(animate);
    else stopWave();
  }
  animationFrame = requestAnimationFrame(animate);
});

const plotsSize = new ResizeObserver(paint);
plotsSize.observe(spaceCanvas);
plotsSize.observe(timeCanvas);
updateFrame(0);

const graphsLink = '<a class="wave-step-link" href="#wave-lab">К графикам ↑</a>';
const waveProblem = {
  id: "wave-graphs",
  title: "Измерь скорость волны",
  short: "Измерения и расчёт",
  category: "Колебания и волны",
  subtitle: "После каждой из первых двух ошибок появится подсказка. После третьей можно открыть разбор.",
  steps: [
    {
      kind: "number", phase: "Снимок или запись", label: "Амплитуда",
      prompt: `Каково максимальное отклонение от положения равновесия? Измерь его по вертикальной шкале любого из двух графиков. ${graphsLink}`,
      answer: amplitude, unit: "см", tolerance: 0.001,
      hints: ["На вертикальной оси отложено смещение y. Найди его наибольшее значение.", "Измерь высоту гребня от линии y = 0."],
      explain: "Максимальное смещение вверх равно 4 см. Амплитуда A = 4 см.",
    },
    {
      kind: "number", phase: "Снимок шнура", label: "Длина волны",
      prompt: `Выбери «Кадр 0 с». Измерь по оси x расстояние между двумя соседними гребнями. ${graphsLink}`,
      answer: wavelength, unit: "м", tolerance: 0.001,
      hints: ["Используй левый график y(x) и горизонтальную ось в метрах.", "Можно взять гребни при x = 0,4 м и x = 1,2 м. Вычти одну координату из другой."],
      explain: "На снимке соседние гребни расположены при x = 0,4 м и x = 1,2 м. Длина волны λ = 1,2 − 0,4 = 0,8 м.",
    },
    {
      kind: "number", phase: "Запись движения точки P", label: "Период колебаний",
      prompt: `Найди время между двумя соседними максимумами на графике точки P. ${graphsLink}`,
      answer: period, unit: "с", tolerance: 0.001,
      hints: ["Используй правый график y(t) и горизонтальную ось в секундах.", "Можно взять максимумы при t = 0,4 с и t = 0,8 с. Между ними один полный цикл."],
      explain: "Между соседними максимумами записи проходит один период. T = 0,8 − 0,4 = 0,4 с.",
    },
    {
      kind: "formula", phase: "Модель движения", label: "Формула скорости волны",
      prompt: "Собери формулу для скорости v через измеренные длину волны λ и период T.",
      palette: ["v", "λ", "T", "f", "A", "=", "/", "×", "2", "(", ")"],
      answer: ["v=λ/T", "λ/T", "v=(λ/T)", "vT=λ", "Tv=λ", "λ=vT", "λ=Tv"],
      hints: ["За один период отмеченный гребень продвигается вперёд на одну длину волны.", "Скорость равна пройденному расстоянию, делённому на время движения."],
      explain: "За время T гребень проходит расстояние λ. Поэтому v = λ/T.",
    },
    {
      kind: "number", phase: "Расчёт по двум графикам", label: "Скорость распространения",
      prompt: "Подставь в формулу измеренные длину волны и период. Введи скорость.",
      answer: speed, unit: "м/с", tolerance: 0.001,
      hints: ["Возьми длину волны в метрах, а период в секундах.", "Раздели 0,8 м на 0,4 с."],
      explain: "v = 0,8 м / 0,4 с = 2 м/с.",
    },
    {
      kind: "number", phase: "Проверка по движению гребня", label: "Смещение гребня",
      prompt: `Сравни «Кадр 0 с» и «Кадр 0,30 с». На сколько метров вправо переместился гребень, отмеченный янтарной точкой? ${graphsLink}`,
      answer: speed * comparisonTime, unit: "м", tolerance: 0.001,
      hints: ["На левом графике сними координату янтарной отметки в каждом из двух кадров.", "Гребень сдвинулся от 1,2 м до 1,8 м. Найди разность координат."],
      explain: "Гребень сместился на 1,8 − 1,2 = 0,6 м за 0,30 с. Деление 0,6 м на 0,30 с снова даёт 2 м/с.",
    },
  ],
  takeaways: [
    "На снимке y(x) длину волны измеряют между соседними гребнями по оси расстояния.",
    "На записи y(t) период измеряют между соседними максимумами по оси времени.",
    "Измерение смещения гребня за известное время даёт ту же скорость, что и v = λ/T.",
  ],
};

const wideScreen = window.matchMedia("(min-width: 901px)");
const sidebar = document.querySelector(".sidebar");
sidebar.open = wideScreen.matches;
wideScreen.addEventListener("change", ({ matches }) => { sidebar.open = matches; });

startGuidedPractice({
  problems: [waveProblem],
  storageKey: "physics-wave-graphs-v1",
  renderProblemCard: () => "",
});
