import { startGuidedPractice } from "./guided-practice.js?v=4";
import { problems } from "./oscillations-waves-problems.js?v=1";

const themes = [
  { id: "oscillations", title: "Колебания" },
  { id: "waves", title: "Волны и звук" },
];

function renderProblemCard(problem) {
  const source = problem.source ? `<p class="problem-source">${problem.source} по учебнику Перышкина.</p>` : "";
  return `<article class="problem-card"><p>${problem.prompt}</p>${source}</article>`;
}

const wideScreen = window.matchMedia("(min-width: 901px)");
const sidebar = document.querySelector(".sidebar");
sidebar.open = wideScreen.matches;
wideScreen.addEventListener("change", ({ matches }) => { sidebar.open = matches; });

startGuidedPractice({
  problems,
  themes,
  storageKey: "physics-oscillations-waves-practice-v1",
  renderProblemCard,
  groupLevels: true,
});
