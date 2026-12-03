export function normalizeFormula(tokens) {
  const text = Array.isArray(tokens) ? tokens.join("") : String(tokens ?? "");
  return text.normalize("NFKC").replace(/[\s*×]/g, "").replace(/[–—−]/g, "-").replace(/,/g, ".");
}

export function formulaTokens(container) {
  return JSON.parse(container.querySelector("output").dataset.tokens || "[]");
}

export function setFormulaTokens(container, tokens) {
  const output = container.querySelector("output");
  output.dataset.tokens = JSON.stringify(tokens);
  output.textContent = tokens.join(" ");
}

export function buildFormulaInput(container, symbols) {
  container.classList.add("formula-control");
  const output = document.createElement("output");
  output.className = "formula-output";
  output.setAttribute("aria-label", "Собранная формула");

  const palette = document.createElement("div");
  palette.className = "formula-palette";
  palette.setAttribute("role", "group");
  palette.setAttribute("aria-label", "Символы для формулы");

  function button(label, callback) {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = label;
    control.addEventListener("click", callback);
    return control;
  }

  symbols.forEach((symbol) => {
    palette.append(button(symbol, () => {
      const tokens = formulaTokens(container);
      if (tokens.length < 60) setFormulaTokens(container, [...tokens, symbol]);
    }));
  });

  const actions = document.createElement("div");
  actions.className = "formula-actions";
  actions.append(
    button("Убрать последний", () => setFormulaTokens(container, formulaTokens(container).slice(0, -1))),
    button("Очистить", () => setFormulaTokens(container, [])),
  );
  actions.querySelectorAll("button").forEach(control => { control.className = "formula-clear"; });
  container.append(output, palette, actions);
}
