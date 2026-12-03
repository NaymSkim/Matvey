import { startGuidedPractice } from "./guided-practice.js?v=3";
import { problems } from "./work-energy-problems.js?v=1";

const themes = [
  { id: "gravity", title: "Работа силы тяжести", homework: "../task.html?activity=gravity-work-homework" },
  { id: "kinetic", title: "Кинетическая энергия", homework: "../task.html?activity=kinetic-energy-homework" },
  { id: "potential", title: "Потенциальная энергия", homework: "../task.html?activity=potential-energy-homework" },
];

function renderProblemCard(problem) {
  const plot = problem.plot === "kinetic-velocity"
    ? '<figure class="practice-plot"><img src="work-energy-velocity-practice.png" alt="График vₓ(t): прямая от −4 м/с при t = 0 с до 8 м/с при t = 6 с."></figure>'
    : "";
  return `<article class="problem-card"><p>${problem.prompt}</p>${plot}</article>`;
}

const wideScreen = window.matchMedia("(min-width: 901px)");
const sidebar = document.querySelector(".sidebar");
sidebar.open = wideScreen.matches;
wideScreen.addEventListener("change", ({ matches }) => { sidebar.open = matches; });
startGuidedPractice({
  problems,
  themes,
  storageKey: "physics-work-energy-practice-v1",
  renderProblemCard,
  groupLevels: true,
});
