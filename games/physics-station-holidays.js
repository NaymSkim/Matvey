const storageKey = "physics-station:holidays:2027:v1";
const preview = new URL(location.href).searchParams.get("preview") === "teacher";
const calendar = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow", year: "numeric", month: "2-digit", day: "2-digit",
});

const editions = [
  {
    id: "midnight", opens: "2026-12-31", date: "31 декабря", title: "До полуночи",
    image: "./station-midnight.webp", alt: "Снежный вокзал ночью, часы на башне и красный поезд",
    story: "Вокзальные часы отстают. Настрой маятник и запусти последние десять секунд перед праздничным салютом.",
    award: "Хранитель полуночи", finale: "Запусти обратный отсчёт",
    ready: "Часы настроены. Проведи последний отсчёт перед салютом.",
    play: "Запустить 10 секунд", replay: "Повторить отсчёт",
    finishedTitle: "С Новым годом, Матвей!",
    finished: "Часы пробили полночь, и над вокзалом расцвёл салют. Утром отсюда отправится первый поезд нового года.",
    tasks: [
      {
        title: "Проверь ход часов", question: "Сколько длится одно полное колебание маятника?",
        given: [["Время замера", "16 с"], ["Полных колебаний", "10"]],
        formulas: ["T = N / t", "T = t / N", "T = tN"], formula: 1,
        guide: "Дано суммарное время нескольких полных колебаний. Период — время одного колебания.",
        calculation: "Поставь 16 секунд в числитель, а число колебаний — в знаменатель.",
        answers: ["0,625 с", "1,6 с", "2,0 с"], answer: 1,
        solution: "T = 16 / 10 = 1,6 с. Для часов нужен период 2 с, поэтому маятник надо настроить."
      },
      {
        title: "Подбери длину подвеса", question: "Какой длины должен быть маятник, чтобы полный период стал равен 2 с?",
        given: [["Прежняя длина l₁", "64 см"], ["Измеренный период T₁", "1,6 с"], ["Нужный период T₂", "2,0 с"]],
        formulas: ["l₂ = l₁(T₂ / T₁)", "l₂ = l₁(T₁ / T₂)²", "l₂ = l₁(T₂ / T₁)²"], formula: 2,
        guide: "При малых углах период маятника пропорционален корню из длины. Чтобы найти, во сколько раз меняется длина, возведи отношение периодов в квадрат.",
        calculation: "Раздели новый период на прежний, возведи отношение в квадрат и умножь на 64 см.",
        answers: ["80 см", "41 см", "100 см"], answer: 2,
        solution: "l₂ = 64 · (2,0 / 1,6)² = 100 см. Более длинный маятник качается медленнее."
      },
      {
        title: "Сверь последний отсчёт", question: "Сколько полных колебаний сделает настроенный маятник за последние 10 секунд?",
        given: [["Период маятника", "2 с"], ["Время до полуночи", "10 с"]],
        formulas: ["N = t / T", "N = tT", "N = T / t"], formula: 0,
        guide: "Каждое полное колебание занимает одинаковый отрезок времени. Найди, сколько таких отрезков помещается в отсчёт.",
        calculation: "Раздели весь отсчёт на длительность одного полного колебания.",
        answers: ["5", "10", "20"], answer: 0,
        solution: "N = 10 / 2 = 5 полных колебаний. Часы готовы к отсчёту."
      }
    ]
  },
  {
    id: "morning", opens: "2027-01-01", date: "1 января", title: "Первый рейс года",
    image: "./station-first-morning.webp", alt: "Красный поезд у снежного моста и горный склон на рассвете",
    story: "На рассвете первый поезд ждёт у моста. Проверь свисток по эху, рассчитай время до сигнального поста и отправь поезд.",
    award: "Первый рейс", finale: "Дай сигнал к отправлению",
    ready: "Свисток настроен, время проезда посчитано. Подай условный сигнал на первый рейс.",
    play: "Отправить первый поезд", replay: "Повторить сигнал",
    finishedTitle: "Первый поезд отправился!",
    finished: "Свисток разнёсся над ущельем. Через 18 секунд после отправления локомотив будет у сигнального поста.",
    tasks: [
      {
        title: "Найди склон по эху", question: "На каком расстоянии от поезда находится склон, от которого вернулось эхо?",
        given: [["Скорость звука", "330 м/с"], ["От свистка до эха", "1,2 с"]],
        formulas: ["s = vt", "s = v / t", "s = vt / 2"], formula: 2,
        guide: "До возвращения эха звук проходит путь до склона и обратно. Искомое расстояние равно половине полного пути.",
        calculation: "Умножь скорость звука на время до эха, затем раздели путь пополам.",
        answers: ["396 м", "198 м", "165 м"], answer: 1,
        solution: "s = 330 · 1,2 / 2 = 198 м. Эхо вернулось от дальнего склона."
      },
      {
        title: "Проверь тон свистка", question: "Какова длина звуковой волны этого свистка в зимнем воздухе?",
        given: [["Частота свистка ν", "220 Гц"], ["Скорость звука v", "330 м/с"]],
        formulas: ["λ = v / ν", "λ = vν", "λ = ν / v"], formula: 0,
        guide: "За одно колебание звуковая волна проходит одну длину волны. Чем больше колебаний за секунду при той же скорости, тем короче волна.",
        calculation: "Раздели скорость в метрах в секунду на частоту в герцах.",
        answers: ["0,67 м", "110 м", "1,5 м"], answer: 2,
        solution: "λ = 330 / 220 = 1,5 м. Настройка свистка проверена."
      },
      {
        title: "Составь расписание", question: "За сколько секунд локомотив пройдёт контрольный участок до сигнального поста?",
        given: [["Длина участка", "72 м"], ["Постоянная скорость на участке", "4 м/с"]],
        formulas: ["t = v / s", "t = s / v", "t = sv"], formula: 1,
        guide: "Для равномерного движения скорость показывает, сколько метров поезд проходит за секунду. Найди, сколько секунд нужно на весь участок.",
        calculation: "Раздели путь в метрах на скорость в метрах в секунду.",
        answers: ["18 с", "36 с", "288 с"], answer: 0,
        solution: "t = 72 / 4 = 18 с. Передай это время дежурному у поста."
      }
    ]
  }
];

function moscowDate(now = new Date()) {
  const parts = Object.fromEntries(calendar.formatToParts(now).map(part => [part.type, part.value]));
  return [parts.year, parts.month, parts.day].join("-");
}

function load() {
  if (!preview) {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.editions && typeof saved.editions === "object") return saved;
    } catch {
      // A fresh run is available if browser storage is blocked or unreadable.
    }
  }
  return { editions: {} };
}

const elements = Object.fromEntries([...document.querySelectorAll("[id]")].map(element => [element.id, element]));
const state = load();
let date = moscowDate();
let edition;
let stage;
let timer;

function isOpen(event) {
  return preview || date >= event.opens;
}

function save() {
  if (preview) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    elements["finale-status"].textContent += " · Браузер не сохранил прогресс";
  }
}

function run(event) {
  return state.editions[event.id] ??= { step: 0, completed: false };
}

function updateCalendar() {
  for (const event of editions) {
    const link = elements[event.id + "-link"];
    const status = elements[event.id + "-status"];
    const progress = run(event);
    if (event === edition) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
    status.textContent = progress.completed ? "Награда получена" : progress.step > 0 ? "В процессе"
      : isOpen(event) ? "Можно играть" : "Скоро откроется";
  }
}

function render() {
  window.clearInterval(timer);
  stage = "formula";
  edition = editions.find(event => "#" + event.id === location.hash)
    || editions.findLast(isOpen)
    || editions[0];
  if (!location.hash && preview) edition = editions[0];
  updateCalendar();
  elements.edition.dataset.event = edition.id;
  elements["event-date"].textContent = edition.date;
  elements["event-title"].textContent = edition.title;
  elements["event-story"].textContent = edition.story;
  elements["cover-image"].src = edition.image;
  elements["cover-image"].alt = edition.alt;
  elements.visual.replaceChildren();
  const opened = isOpen(edition);
  elements.locked.hidden = opened;
  elements.exercise.hidden = true;
  elements.finale.hidden = true;
  if (!opened) {
    elements["locked-title"].textContent = "Откроется " + edition.date;
  } else if (run(edition).step === edition.tasks.length) {
    renderFinale();
  } else {
    renderTask();
  }
}

function renderTask() {
  const step = run(edition).step;
  const task = edition.tasks[step];
  const formula = stage === "formula";
  elements.exercise.hidden = false;
  elements.solved.hidden = true;
  elements["exercise-form"].hidden = false;
  elements["task-step"].textContent = "Задание " + (step + 1) + " из " + edition.tasks.length;
  elements["task-progress"].value = step;
  elements["exercise-title"].textContent = task.title;
  elements.question.textContent = task.question;
  elements.explanation.textContent = formula ? task.guide : "Формула подошла. " + task.calculation;
  elements["stage-title"].textContent = formula ? "Выбери формулу" : "Вычисли и выбери ответ";
  elements.readings.replaceChildren(...task.given.map(([label, value]) => {
    const item = document.createElement("div");
    const term = document.createElement("dt");
    const reading = document.createElement("dd");
    term.textContent = label;
    reading.textContent = value;
    item.append(term, reading);
    return item;
  }));
  elements.options.replaceChildren(...(formula ? task.formulas : task.answers).map((choice, index) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    const copy = document.createElement("span");
    label.className = "option";
    input.type = "radio";
    input.name = "choice";
    input.value = index;
    copy.textContent = choice;
    label.append(input, copy);
    return label;
  }));
  elements.feedback.textContent = "";
  elements["submit-choice"].textContent = formula ? "Проверить формулу" : "Проверить ответ";
  elements["submit-choice"].disabled = true;
}

elements["exercise-form"].addEventListener("change", () => {
  elements["submit-choice"].disabled = false;
});
elements["exercise-form"].addEventListener("submit", event => {
  event.preventDefault();
  const current = run(edition);
  const task = edition.tasks[current.step];
  const selected = new FormData(event.currentTarget).get("choice");
  if (selected === null || !task) return;
  const formula = stage === "formula";
  if (Number(selected) !== (formula ? task.formula : task.answer)) {
    elements.feedback.textContent = formula
      ? "Сверь формулу с данными и тем, что нужно найти."
      : "Проверь вычисление и единицы измерения.";
    return;
  }
  if (formula) {
    stage = "answer";
    renderTask();
    elements["stage-title"].focus();
    return;
  }
  current.step += 1;
  elements["task-progress"].value = current.step;
  elements["exercise-form"].hidden = true;
  elements.solved.hidden = false;
  elements.solution.textContent = task.solution;
  elements["next-task"].textContent = current.step === edition.tasks.length ? "К финалу" : "Следующее задание";
  save();
  updateCalendar();
  elements["next-task"].focus();
});
elements["next-task"].addEventListener("click", () => {
  stage = "formula";
  if (run(edition).step === edition.tasks.length) {
    renderFinale();
    elements["finale-title"].focus();
  } else {
    renderTask();
    elements["stage-title"].focus();
  }
});

function renderFinale() {
  const complete = run(edition).completed;
  elements.exercise.hidden = true;
  elements.finale.hidden = false;
  elements["finale-status"].textContent = complete ? "Получено достижение «" + edition.award + "»" : "Все три задания решены";
  elements["finale-title"].textContent = complete ? edition.finishedTitle : edition.finale;
  elements["finale-copy"].textContent = complete ? edition.finished : edition.ready;
  elements.play.textContent = complete ? edition.replay : edition.play;
  elements.play.disabled = false;
  elements.skip.hidden = true;
  elements["next-edition"].hidden = !complete || edition.id !== "midnight";
}

function firework(x, y, delay, colors) {
  const burst = document.createElement("div");
  burst.className = "burst";
  burst.style.setProperty("--left", x + "%");
  burst.style.setProperty("--top", y + "%");
  for (let index = 0; index < 15; index += 1) {
    const spark = document.createElement("i");
    const angle = index * 2 * Math.PI / 15;
    const distance = index % 2 ? 4 : 2.8;
    spark.style.setProperty("--dx", distance * Math.cos(angle) + "rem");
    spark.style.setProperty("--dy", distance * Math.sin(angle) + "rem");
    spark.style.setProperty("--delay", delay + "s");
    spark.style.setProperty("--color", colors[index % colors.length]);
    burst.append(spark);
  }
  return burst;
}

function finish() {
  window.clearInterval(timer);
  const current = run(edition);
  current.completed = true;
  if (edition.id === "midnight") {
    elements.visual.replaceChildren(
      firework(65, 26, .05, ["#ffe8a3", "#fffaf1"]),
      firework(82, 18, .43, ["#fccaed", "#a9e5ff"]),
      firework(74, 42, .78, ["#fd906f", "#ffe8a3"]),
      firework(91, 36, .95, ["#9de9e0", "#fffaf1"])
    );
  }
  renderFinale();
  save();
  updateCalendar();
}

elements.play.addEventListener("click", () => {
  elements.play.disabled = true;
  elements.skip.hidden = false;
  elements["next-edition"].hidden = true;
  elements.edition.scrollIntoView({ block: "start", behavior: "instant" });
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    finish();
    return;
  }
  if (edition.id === "morning") {
    const rings = [0, .16, .32, 1.2, 1.36, 1.52].map(delay => {
      const ring = document.createElement("i");
      ring.className = "signal-ring";
      ring.style.setProperty("--delay", delay + "s");
      return ring;
    });
    elements.visual.replaceChildren(...rings);
    elements["finale-status"].textContent = "Поезд подал сигнал";
    timer = window.setTimeout(finish, 3000);
    return;
  }
  const countdown = document.createElement("div");
  countdown.className = "countdown";
  countdown.textContent = "10";
  elements.visual.replaceChildren(countdown);
  elements["finale-status"].textContent = "Идёт отсчёт до полуночи";
  const end = Date.now() + 10000;
  timer = window.setInterval(() => {
    const remaining = Math.ceil((end - Date.now()) / 1000);
    if (remaining > 0) countdown.textContent = remaining;
    else finish();
  }, 100);
});
elements.skip.addEventListener("click", finish);

if (preview) {
  elements["preview-label"].hidden = false;
  elements["station-link"].search = "?preview=teacher";
}
window.addEventListener("hashchange", () => {
  render();
  elements["event-title"].focus({ preventScroll: true });
});
window.setInterval(() => {
  const today = moscowDate();
  if (today !== date) {
    date = today;
    if (!elements.locked.hidden) render();
    else updateCalendar();
  }
}, 15000);
render();
