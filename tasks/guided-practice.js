export function startGuidedPractice({ problems, storageKey, renderProblemCard, topic = "", groupLevels = false }) {
  const totalSteps = problems.reduce((sum, problem) => sum + problem.steps.length, 0);
  const workspace = document.getElementById("workspace");
  const nav = document.getElementById("module-nav");

  function emptyState() {
    return { version: 1, selected: problems[0].id, progress: Object.fromEntries(problems.map((problem) => [problem.id, { index: 0, statuses: [] }])) };
  }

  function loadState() {
    const fallback = emptyState();
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved?.version !== 1) return fallback;
      if (problems.some((problem) => problem.id === saved.selected)) fallback.selected = saved.selected;
      for (const problem of problems) {
        const raw = saved.progress?.[problem.id];
        if (!Array.isArray(raw?.statuses)) continue;
        const statuses = raw.statuses.slice(0, problem.steps.length).filter((status) => status === "self" || status === "assisted");
        fallback.progress[problem.id] = { statuses, index: Math.min(Math.max(0, Number(raw.index) || 0), statuses.length) };
      }
    } catch { /* A damaged saved state starts a fresh route. */ }
    return fallback;
  }

  let state = loadState();
  let wrongAttempts = 0;

  function saveState() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { /* The route remains usable without storage. */ }
  }

  function currentProblem() { return problems.find((problem) => problem.id === state.selected) || problems[0]; }
  function currentRun() { return state.progress[currentProblem().id]; }
  function completedCount() { return problems.reduce((sum, problem) => sum + state.progress[problem.id].statuses.length, 0); }

  function renderNav() {
    nav.replaceChildren();
    let previousLevel;
    problems.forEach((problem, index) => {
      if (groupLevels && problem.category !== previousLevel) {
        const label = document.createElement("p");
        label.className = "module-level";
        label.textContent = problem.category;
        nav.append(label);
        previousLevel = problem.category;
      }
      const done = state.progress[problem.id].statuses.length;
      const button = document.createElement("button");
      button.type = "button";
      button.className = `module-link${problem.id === state.selected ? " active" : ""}`;
      button.dataset.problem = problem.id;
      button.setAttribute("aria-current", problem.id === state.selected ? "step" : "false");
      button.innerHTML = `<span class="module-num">${index + 1}</span><span>${problem.short}</span><span class="module-count">${done}/${problem.steps.length}</span>`;
      nav.append(button);
    });
  }

  function renderProgress() {
    const done = completedCount();
    const percent = Math.round(done / totalSteps * 100);
    document.getElementById("progress-text").textContent = `${done} из ${totalSteps} этапов`;
    document.getElementById("progress-percent").textContent = `${percent}%`;
    document.getElementById("progress-fill").style.width = `${percent}%`;
  }

  function renderOptions(problem, run, step) {
    const shift = (run.index * 2 + problems.indexOf(problem)) % step.options.length;
    return step.options.map((_, position) => {
      const index = (position + shift) % step.options.length;
      return `<button class="option" type="button" data-option="${index}" aria-pressed="false">${step.options[index]}</button>`;
    }).join("");
  }

  function renderStep(problem, run) {
    const step = problem.steps[run.index];
    const solved = run.statuses[run.index];
    const backButton = run.index > 0 ? `<button class="secondary-button" type="button" data-action="back">← Предыдущий этап</button>` : "";
    const inputMode = step.signed ? "text" : "decimal";
    const content = solved
      ? `<div class="feedback good"><p><strong>${solved === "assisted" ? "Этап пройден с разбором." : "Верно."}</strong></p><p>${step.explain}</p></div><div class="step-actions">${backButton}<button class="primary-button" type="button" data-action="next">${run.index === problem.steps.length - 1 ? "Завершить задачу" : "Следующий этап →"}</button></div>`
      : `${step.lead ? `<p class="step-support">${step.lead}</p>` : ""}<p class="step-prompt">${step.prompt}</p>${step.kind === "choice" ? `<div class="options" role="group" aria-label="Варианты ответа">${renderOptions(problem, run, step)}</div>` : `<label class="number-field"><input id="number-answer" type="text" inputmode="${inputMode}" autocomplete="off" aria-label="Числовой ответ" placeholder="Введи число"><span>${step.unit}</span></label>`}<div class="step-actions">${backButton}<button class="primary-button" type="button" data-action="check">Проверить шаг</button><span class="subtle" id="attempt-note">Объяснение откроется после проверки.</span></div><div id="step-feedback" aria-live="polite"></div>`;
    return `<article class="step-card"><div class="step-header"><div><p class="eyebrow">${step.phase} · этап ${run.index + 1} из ${problem.steps.length}</p><h3>${step.label}</h3></div><span class="step-number">${solved ? "✓ Выполнено" : "Твой ход"}</span></div><div class="step-track" aria-hidden="true"><span style="width:${(run.index + (solved ? 1 : 0)) / problem.steps.length * 100}%"></span></div><div class="step-body">${content}</div></article>`;
  }

  function renderDone(problem) {
    return `<article class="done-card"><p class="eyebrow">Маршрут задачи завершён</p><h3>${problem.title}</h3><p>Ты прошёл все ${problem.steps.length} этапов. Оставь в черновике схему и проверь ключевые идеи ещё раз.</p><ul class="recap">${problem.takeaways.map((item) => `<li>${item}</li>`).join("")}</ul><div class="step-actions"><button class="secondary-button" type="button" data-action="review">Просмотреть этапы с начала</button><button class="secondary-button" type="button" data-action="other">${problems.every((item) => state.progress[item.id].statuses.length === item.steps.length) ? "Посмотреть другую задачу" : "Перейти к другой задаче →"}</button></div></article>`;
  }

  function render() {
    const problem = currentProblem();
    const run = currentRun();
    renderNav();
    renderProgress();
    workspace.innerHTML = `<div class="workspace-head"><p class="eyebrow">${problem.category}${topic ? ` · ${topic}` : ""}</p><h2>${problem.title}</h2><p>${problem.subtitle}</p></div>${renderProblemCard(problem)}${run.index < problem.steps.length ? renderStep(problem, run) : renderDone(problem)}`;
  }

  function showFeedback(message, kind, reveal = false) {
    const box = document.getElementById("step-feedback");
    if (!box) return;
    box.className = `feedback ${kind}`;
    box.replaceChildren();
    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    box.append(paragraph);
    if (reveal) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary-button";
      button.dataset.action = "reveal";
      button.textContent = "Открыть разбор и продолжить";
      button.style.marginTop = "10px";
      box.append(button);
    }
  }

  function checkStep() {
    const problem = currentProblem();
    const run = currentRun();
    const step = problem.steps[run.index];
    if (!step || run.statuses[run.index]) return;
    let correct = false;
    if (step.kind === "choice") {
      const selected = workspace.querySelector('.option[aria-pressed="true"]');
      if (!selected) { showFeedback("Сначала выбери ответ.", "hint"); return; }
      correct = Number(selected.dataset.option) === step.answer;
    } else {
      const raw = document.getElementById("number-answer")?.value.trim().replace(/[−–]/g, "-").replace(",", ".") || "";
      if (!raw) { showFeedback("Сначала введи число.", "hint"); return; }
      const value = Number(raw);
      if (!Number.isFinite(value)) { showFeedback("Введи число, например 0,5.", "hint"); return; }
      correct = Math.abs(value - step.answer) <= step.tolerance;
    }
    if (correct) {
      run.statuses[run.index] = "self";
      wrongAttempts = 0;
      saveState();
      render();
      return;
    }
    wrongAttempts += 1;
    document.getElementById("attempt-note").textContent = `Ошибок на этом этапе: ${wrongAttempts}`;
    showFeedback(wrongAttempts >= 3 ? `Пока не получилось. ${step.hint}` : `Проверь ещё раз. ${step.hint}`, wrongAttempts >= 3 ? "bad" : "hint", wrongAttempts >= 3);
  }

  workspace.addEventListener("click", (event) => {
    const option = event.target.closest(".option");
    if (option) {
      workspace.querySelectorAll(".option").forEach((button) => button.setAttribute("aria-pressed", String(button === option)));
      return;
    }
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "check") checkStep();
    if (action === "back") {
      currentRun().index = Math.max(0, currentRun().index - 1);
      wrongAttempts = 0;
      saveState();
      render();
      workspace.querySelector(".step-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (action === "reveal") {
      const run = currentRun();
      run.statuses[run.index] = "assisted";
      wrongAttempts = 0;
      saveState();
      render();
    }
    if (action === "next") {
      currentRun().index += 1;
      wrongAttempts = 0;
      saveState();
      render();
      workspace.querySelector(".step-card, .done-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (action === "other") {
      const current = problems.findIndex((problem) => problem.id === state.selected);
      const next = [...problems.slice(current + 1), ...problems.slice(0, current)].find((problem) => state.progress[problem.id].statuses.length < problem.steps.length);
      state.selected = (next || problems[(current + 1) % problems.length]).id;
      wrongAttempts = 0;
      saveState();
      render();
      workspace.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (action === "review") {
      currentRun().index = 0;
      saveState();
      render();
      workspace.querySelector(".step-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  workspace.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.id === "number-answer") checkStep();
  });

  nav.addEventListener("click", (event) => {
    const target = event.target.closest("[data-problem]");
    if (!target) return;
    state.selected = target.dataset.problem;
    wrongAttempts = 0;
    saveState();
    render();
    workspace.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const resetButton = document.getElementById("reset-progress");
  let resetPending = false;
  resetButton.addEventListener("click", () => {
    if (!resetPending) {
      resetPending = true;
      resetButton.textContent = "Подтвердить сброс";
      resetButton.classList.add("confirm-reset");
      return;
    }
    state = emptyState();
    wrongAttempts = 0;
    saveState();
    render();
    resetPending = false;
    resetButton.textContent = "Начать заново";
    resetButton.classList.remove("confirm-reset");
  });

  document.addEventListener("click", (event) => {
    if (!resetPending || event.target === resetButton) return;
    resetPending = false;
    resetButton.textContent = "Начать заново";
    resetButton.classList.remove("confirm-reset");
  });

  render();
}
