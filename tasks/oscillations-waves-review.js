import { PhysicsTracker } from "../tracker.js?v=6";
import { startGuidedPractice } from "./guided-practice.js?v=6";
import { reviewExercises } from "./oscillations-waves-review-problems.js?v=1";

const reviewId = "oscillations-waves-review";
const message = document.querySelector("#review-message");
const picker = document.querySelector("#review-picker");
const runSelect = document.querySelector("#review-run");
const sidebar = document.querySelector("#review-sidebar");
const requestedRun = new URLSearchParams(location.search).get("run");
const wideScreen = window.matchMedia("(min-width: 901px)");

function renderPicker(runs, runId, variants) {
  if (runs.length < 2) return;
  runSelect.replaceChildren(...runs.map(run => {
    const option = document.createElement("option");
    const variant = variants.find(item => item.id === run.variantId);
    option.value = run.id;
    option.textContent = `Сдача ${run.number} · ${variant?.title || "Самостоятельная"}`;
    option.selected = run.id === runId;
    return option;
  }));
  picker.hidden = false;
  runSelect.addEventListener("change", () => {
    const url = new URL(location.href);
    url.searchParams.set("run", runSelect.value);
    location.assign(url);
  });
}

function reviewProblems(variant, attempts) {
  const outcome = new Map(attempts.map(item => [item.questionId, item.correct]));
  const questions = new Map(variant.questions.map(item => [item.id, item]));
  return variant.problemGroups.flatMap((group, index) => group.questionIds.flatMap((id, position) => {
    const original = questions.get(id);
    if (!original.scored || outcome.get(id) === true) return [];
    const exercise = reviewExercises[id];
    if (!exercise) throw new Error("Для этого шага пока нет упражнения на повторение.");
    const missed = !outcome.has(id);
    return [{
      id,
      short: `${index + 1}.${position + 1} · ${exercise.title}`,
      title: exercise.title,
      category: `Задача ${index + 1} · шаг ${position + 1} · ${missed ? "Пропущен" : "Ошибка"}`,
      subtitle: `«${group.title}» · ${original.title}`,
      review: exercise.review,
      steps: [exercise.step],
      takeaways: [exercise.review],
      missed,
    }];
  }));
}

async function initReview() {
  const [review, response] = await Promise.all([
    PhysicsTracker.loadOscillationsReview(requestedRun),
    fetch("../data/task-content/oscillations-waves-independent.json"),
  ]);
  if (!response.ok) throw new Error("Не удалось загрузить условия самостоятельной.");

  const entryKey = `physics-entry:${reviewId}`;
  const entryId = sessionStorage.getItem(entryKey) || crypto.randomUUID();
  await PhysicsTracker.openActivity(reviewId, entryId, location.pathname);
  sessionStorage.removeItem(entryKey);

  if (!review.runId) {
    message.textContent = "Сдай самостоятельную по колебаниям и волнам. После сдачи здесь появится разбор.";
    return;
  }
  const { variants } = await response.json();
  const run = review.runs.find(item => item.id === review.runId);
  const variant = variants.find(item => item.id === run?.variantId);
  if (!variant) throw new Error("Не удалось найти вариант этой сдачи.");
  renderPicker(review.runs, run.id, variants);
  const problems = reviewProblems(variant, review.attempts);
  if (!problems.length) {
    message.textContent = `Сдача ${run.number} · ${variant.title}. Все шаги выполнены верно.`;
    return;
  }

  const missed = problems.filter(problem => problem.missed).length;
  message.textContent = `Сдача ${run.number} · ${variant.title}. Ошибок — ${problems.length - missed}, пропусков — ${missed}. Для каждого шага есть новая задача.`;
  sidebar.hidden = false;
  sidebar.open = wideScreen.matches;
  wideScreen.addEventListener("change", ({ matches }) => { sidebar.open = matches; });
  document.querySelector("#review-progress").hidden = false;
  document.querySelector("#reset-progress").hidden = false;
  startGuidedPractice({
    problems,
    storageKey: `physics-oscillations-review-v1:${run.id}`,
    renderProblemCard: problem => `<article class="problem-card review-method"><p class="eyebrow">Короткий разбор</p><p>${problem.review}</p></article>`,
  });
}

initReview().catch(error => {
  message.textContent = error.message || "Не удалось открыть работу над ошибками.";
  if (requestedRun && (error.status === 400 || error.status === 404)) {
    document.querySelector("#review-latest").hidden = false;
  }
});
