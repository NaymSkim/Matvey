import { startGuidedPractice } from "./guided-practice.js?v=3";
import { problems } from "./elastic-energy-problems.js?v=2";

const themes = [
  { id: "elastic", title: "Работа силы упругости", homework: "../task.html?activity=elastic-work-homework" },
  { id: "conservation", title: "Закон сохранения энергии", homework: "../task.html?activity=energy-conservation-homework" },
];

function renderProblemCard(problem) {
  return `<article class="problem-card"><p>${problem.prompt}</p></article>`;
}

const wideScreen = window.matchMedia("(min-width: 901px)");
const sidebar = document.querySelector(".sidebar");
sidebar.open = wideScreen.matches;
wideScreen.addEventListener("change", ({ matches }) => { sidebar.open = matches; });

startGuidedPractice({
  problems,
  themes,
  storageKey: "physics-elastic-energy-practice-v1",
  renderProblemCard,
  groupLevels: true,
});
