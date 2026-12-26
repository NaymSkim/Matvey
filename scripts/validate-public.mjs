import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const forbiddenFiles = ["answers.private.json", ".env", ".env.local"];
const publicFiles = ["index.html", "guides.html", "games.html", "teacher.html", "task.html", "portal.js", "guides.js", "games.js", "teacher.js", "task-page.js", "tracker.js", "config.js", "styles.css", "guides/fizika-9-klass-oge.pdf", "guides/fizika-9-klass-oge-preview.png", "games/formula-blitz.html", "games/field.html", "games/goldberg.html", "games/alchemy.html", "games/pressure-duel.html", "games/physics-detective.html"];
publicFiles.push("tasks/olympiad-impulse-work.html", "tasks/olympiad-impulse-work.js", "tasks/drawing-board.css", "tasks/drawing-board.js");
publicFiles.push("games/physics-station.html", "games/new-year-express.html", "games/new-year-express/game.js", "games/new-year-express/game.css", "games/railway-new-year.webp", "games/station-midnight.webp", "games/station-first-morning.webp", "scripts/test-new-year-express.mjs");
publicFiles.push("tasks/lever-equilibrium.html", "tasks/lever-equilibrium.js");
publicFiles.push("tasks/mechanical-energy.html", "tasks/mechanical-energy.js", "tasks/guided-practice.js", "tasks/guided-practice.css");
publicFiles.push("tasks/momentum-practice.html", "tasks/momentum-practice.js", "tasks/momentum-force-graph.png", "tasks/guided-levels.css");
publicFiles.push("formula-input.js", "tasks/work-energy-practice.html", "tasks/work-energy-practice.js", "tasks/work-energy-problems.js", "tasks/work-energy-velocity-practice.png", "tasks/work-energy-velocity-homework.png");
publicFiles.push("tasks/elastic-energy-practice.html", "tasks/elastic-energy-practice.js", "tasks/elastic-energy-problems.js");
publicFiles.push("tasks/oscillations-waves-practice.html", "tasks/oscillations-waves-practice.js", "tasks/oscillations-waves-problems.js");
publicFiles.push("tasks/wave-graphs.html", "tasks/wave-graphs.js", "tasks/wave-graphs.css");
publicFiles.push("tasks/pendulum-lab.html", "tasks/pendulum-lab.js", "tasks/pendulum-model.js", "tasks/pendulum-lab.css");
publicFiles.push("tasks/oscillations-waves-review.html", "tasks/oscillations-waves-review.js", "tasks/oscillations-waves-review-problems.js", "tasks/oscillations-waves-review.css");
publicFiles.push("tasks/impulse-work/index.html", "tasks/impulse-work/styles.css", "tasks/impulse-work/app.js", "tasks/impulse-work/portal-tracker.js", "tasks/impulse-work/assets/olympiad-1-21-1.jpg", "tasks/impulse-work/assets/olympiad-1-23-1.jpg");
for (let number = 14; number <= 28; number += 1) publicFiles.push(`tasks/gromtseva-sr-${number}.html`);

for (const file of forbiddenFiles) {
  if (fs.existsSync(path.join(root, "dist", file))) throw new Error(`Приватный файл попал в dist: ${file}`);
}
for (const file of publicFiles) {
  if (!fs.existsSync(path.join(root, file))) throw new Error(`Отсутствует публичный файл: ${file}`);
}
const gamesPage = fs.readFileSync(path.join(root, "games.html"), "utf8");
if (!gamesPage.includes('href="games/physics-station.html"')) throw new Error("Нет ссылки на «Физическую станцию» в разделе игр.");
if (!gamesPage.includes('href="games/new-year-express.html"')) throw new Error("Нет ссылки на новогодний квест в разделе игр.");
if (!gamesPage.includes('href="games/formula-blitz.html"')) throw new Error("Нет ссылки на «Формульный блиц» в разделе игр.");
const formulaBlitz = fs.readFileSync(path.join(root, "games", "formula-blitz.html"), "utf8");
if (!formulaBlitz.includes("Формульный блиц") || !formulaBlitz.includes('id="arcade-app"') || /__ARCADE_DATA__|__KATEX_CSS__|__KATEX_JS__/.test(formulaBlitz)) {
  throw new Error("Публичный файл «Формульного блица» собран неверно.");
}
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (let number = 14; number <= 28; number += 1) {
  const page = fs.readFileSync(path.join(root, "tasks", `gromtseva-sr-${number}.html`), "utf8");
  if (!page.includes(`../task.html?activity=gromtseva-sr-${number}`)) throw new Error(`Неверная переадресация СР-${number}.`);
}

const catalog = JSON.parse(fs.readFileSync(path.join(root, "data", "activities.json"), "utf8"));
const formulaTrainer = fs.readFileSync(path.join(root, "tasks", "oge-formulas.html"), "utf8");
const trainerData = formulaTrainer.match(/const FORMULAS\s*=\s*(\[[\s\S]*?\n\]);/)?.[1];
const blitzData = formulaBlitz.match(/const DATA = (\{[^\n]+\});/)?.[1];
if (!trainerData || !blitzData) throw new Error("Не найден список формул ОГЭ.");
const trainerFormulas = JSON.parse(trainerData);
const blitzFormulas = JSON.parse(blitzData).formulas;
const catalogFormulas = catalog.activities.find(activity => activity.id === "oge-formulas");
if (trainerFormulas.length !== catalogFormulas?.questionCount ||
    JSON.stringify(trainerFormulas.map(({ theory, tip, ...formula }) => formula)) !== JSON.stringify(blitzFormulas)) {
  throw new Error("Списки формул в каталоге, тренажёре и блице не совпадают.");
}
const ids = new Set();
const publicQuestionKeys = new Set();
const supportedDiagrams = new Set(["coord1", "coord2", "speed1", "speed2", "g6v1q2", "g6v1q3", "g6v2q2", "g6v2q3", "g7v1q3", "g7v2q3", "vectors1", "vectors2", "sr15v1q2", "sr15v2q2", "spring1", "spring2", "table1", "table2", "friction1", "friction2", "circle1", "circle2", "momentum1", "momentum2", "rocket-carts1", "rocket-carts2", "rocket-stages", "kr2-momentum-right", "kr2-momentum-up", "kr2-cubes", "kr2-force"]);
let diagramCount = 0;
let visualQuestionCount = 0;
for (const activity of catalog.activities) {
  if (!/^[a-z0-9-]+$/.test(activity.id)) throw new Error(`Некорректный id: ${activity.id}`);
  if (ids.has(activity.id)) throw new Error(`Повторяющийся id: ${activity.id}`);
  ids.add(activity.id);
  if (!activity.title || !activity.url || !["server-graded", "visit-only"].includes(activity.verificationMode)) throw new Error(`Неполная карточка: ${activity.id}`);
  const thresholds = activity.gradeThresholds;
  if (!thresholds || !(thresholds["5"] > thresholds["4"] && thresholds["4"] > thresholds["3"] && thresholds["3"] >= thresholds["2"])) throw new Error(`Некорректные пороги оценок: ${activity.id}`);
  if (activity.verificationMode === "server-graded") {
    const content = path.join(root, "data", "task-content", `${activity.id}.json`);
    if (!fs.existsSync(content)) throw new Error(`Нет публичного содержания: ${activity.id}`);
    const text = fs.readFileSync(content, "utf8");
    if (/"(?:answer|expected|solutionHtml|correct)"\s*:/.test(text)) throw new Error(`Ответы попали в публичный файл: ${activity.id}`);
    const payload = JSON.parse(text);
    if (!Array.isArray(payload.variants) || !payload.variants.length) throw new Error(`Нет вариантов: ${activity.id}`);
    const questionCount = Math.max(...payload.variants.map((variant) => variant.questions.length));
    const maxPoints = Math.max(...payload.variants.map((variant) => Number(variant.maxPoints)));
    if (questionCount !== Number(activity.questionCount)) throw new Error(`Не совпадает число вопросов: ${activity.id}`);
    if (maxPoints !== Number(activity.maxPoints)) throw new Error(`Не совпадает максимум работы: ${activity.id}`);
    if (activity.problemCount) for (const variant of payload.variants) {
      const groups = variant.problemGroups;
      if (!Array.isArray(groups) || groups.length !== activity.problemCount) throw new Error(`Не совпадает число задач: ${activity.id}`);
      const ids = groups.flatMap(group => group.questionIds);
      if (groups.some(group => group.questionIds.length !== 3 || !group.title || !group.prompt || !group.level)
          || new Set(ids).size !== variant.questions.length || ids.length !== variant.questions.length
          || variant.questions.some(question => !ids.includes(question.id))) {
        throw new Error(`Неполная группировка этапов: ${activity.id}`);
      }
    }
    for (const variant of payload.variants) for (const question of variant.questions) {
      const key = `${activity.id}/${variant.id}/${question.id}`;
      if (publicQuestionKeys.has(key)) throw new Error(`Повторяющийся вопрос: ${key}`);
      if (question.diagram && !supportedDiagrams.has(question.diagram)) throw new Error(`Неизвестная диаграмма: ${key}/${question.diagram}`);
      if (question.diagram) diagramCount += 1;
      if (question.diagram || question.graph) visualQuestionCount += 1;
      const wordingRequiresVisual = /(?:на рисун|по график|по рисунк|представлены график|проекцию вектора перемещения на ось O[XY])/i.test(`${question.title || ""} ${question.prompt || ""}`);
      if (wordingRequiresVisual && !question.diagram && !question.graph) throw new Error(`Вопрос ссылается на отсутствующий рисунок или график: ${key}`);
      publicQuestionKeys.add(key);
    }
  }
}
if (diagramCount !== supportedDiagrams.size) throw new Error(`Ожидалось ${supportedDiagrams.size} диаграмм, найдено ${diagramCount}.`);
if (visualQuestionCount !== 35) throw new Error(`Ожидалось 35 заданий с графикой, найдено ${visualQuestionCount}.`);
const olympiad = fs.readFileSync(path.join(root, "tasks", "olympiad-physics.html"), "utf8");
if (/"answerImage"\s*:/.test(olympiad) || /solutions\.html/.test(olympiad)) throw new Error("Скрытые олимпиадные ответы попали в публичный HTML.");
if (/"problemImage"\s*:\s*"data:image\//.test(olympiad)) throw new Error("Изображения олимпиадных задач должны загружаться отдельно.");
const olympiadAssetCount = fs.readdirSync(path.join(root, "tasks", "olympiad-assets")).filter((name) => /\.(?:jpe?g|png|webp)$/i.test(name)).length;
if (olympiadAssetCount !== 365) throw new Error(`Ожидалось 365 изображений олимпиадных задач, найдено ${olympiadAssetCount}.`);

for (const trainer of ["accelerated-motion.html", "accelerated-motion-oge.html", "curvilinear-motion.html", "oge-formulas.html"]) {
  const html = fs.readFileSync(path.join(root, "tasks", trainer), "utf8");
  if (!/<script\s+src="\.\.\/config\.js\?v=\d+"><\/script>/.test(html)) throw new Error(`В тренажёре ${trainer} не подключены настройки портала.`);
  if (!/import\(["']\.\.\/tracker\.js(?:\?v=\d+)?["']\)/.test(html)) throw new Error(`В тренажёре ${trainer} не подключён журнал посещений.`);
}

const privatePath = path.join(root, "answers.private.json");
if (fs.existsSync(privatePath)) {
  const privateData = JSON.parse(fs.readFileSync(privatePath, "utf8"));
  const privateKeys = new Map(privateData.activities.flatMap((activity) => activity.answers.map((answer) => [`${activity.id}/${answer.variantId}/${answer.questionId}`, answer])));
  for (const activity of catalog.activities.filter((item) => item.verificationMode === "server-graded")) {
    const content = JSON.parse(fs.readFileSync(path.join(root, "data", "task-content", `${activity.id}.json`), "utf8"));
    for (const variant of content.variants) {
      const keyPoints = variant.questions.reduce((sum, question) => {
        const key = privateKeys.get(`${activity.id}/${variant.id}/${question.id}`);
        if (!key) throw new Error(`Нет приватного ключа: ${activity.id}/${variant.id}/${question.id}`);
        if (Boolean(question.scored) !== (key.matcherType !== "ungraded")) throw new Error(`Не совпадает режим проверки: ${activity.id}/${variant.id}/${question.id}`);
        const choiceCount = question.options?.length || question.graph?.lines?.length || 0;
        if (key.matcherType === "choice" && (!Number.isInteger(Number(key.expected)) || Number(key.expected) < 1 || Number(key.expected) > choiceCount)) throw new Error(`Ответ вне диапазона: ${activity.id}/${variant.id}/${question.id}`);
        if (key.matcherType === "numeric" && !Number.isFinite(Number(key.expected))) throw new Error(`Некорректный числовой ответ: ${activity.id}/${variant.id}/${question.id}`);
        if (key.matcherType === "match" && (!Array.isArray(key.expected) || key.expected.length !== question.rows.length || key.expected.some((value) => !question.options.some((option, index) => String(typeof option === "object" ? option.value : index + 1) === String(value))))) throw new Error(`Некорректное соответствие: ${activity.id}/${variant.id}/${question.id}`);
        if (/<(?:script|iframe|object|embed|style|img|svg)\b|\son[a-z]+\s*=|javascript:/i.test(key.solutionHtml || "")) throw new Error(`Небезопасное решение: ${activity.id}/${variant.id}/${question.id}`);
        return sum + Number(key.points);
      }, 0);
      if (Number(variant.maxPoints) !== keyPoints) throw new Error(`Не совпадает максимум баллов: ${activity.id}/${variant.id}`);
    }
  }
  for (const key of privateKeys.keys()) if (!publicQuestionKeys.has(key)) throw new Error(`Лишний или устаревший приватный ключ: ${key}`);
}
console.log(`PASS: ${catalog.activities.length} карточек, ${publicQuestionKeys.size} вопросов, приватные ответы не опубликованы.`);

await import("./test-new-year-express.mjs");
