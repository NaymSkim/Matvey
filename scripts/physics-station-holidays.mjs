const holidayStorageKey = "physics-station:holidays:2027:v1";

const styles = `
    .holiday-entry {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 7px 16px;
      margin: 16px 0; padding: 12px 17px; border-radius: 13px; border: 1px solid #c1a574;
      color: #fff3df; background: linear-gradient(115deg, #1c3255, #364769);
    }
    .holiday-entry a { color: #fff3df; font-weight: 850; text-underline-offset: 3px; }
    .holiday-entry span { color: #ffe0ae; font-size: .875rem; }
`;

const banner = `
    <aside class="holiday-entry" aria-label="Праздничные спецвыпуски">
      <a id="holiday-link" href="./physics-station-holidays.html">🎆 Новогодние спецвыпуски →</a>
      <a id="express-link" href="./new-year-express.html">🚂 Операция «Новый год» · квест на час →</a>
      <span>31 декабря и 1 января по московскому времени</span>
    </aside>
`;

const awards = `
    function readHolidayAwards() {
      if (preview) return {};
      try {
        return JSON.parse(localStorage.getItem(${JSON.stringify(holidayStorageKey)}))?.editions || {};
      } catch {
        return {};
      }
    }

`;

export function addPhysicsStationHolidays(html) {
  const mapStart = '    <section class="panel progress-panel map-section"';
  const checklist = "    function drawChecklist() {";
  const awardEnd = '["🌟", "Звезда вокзала", "Зажги звезду в день 30", dayDone(railwayStart + 4)]';
  const originalDraw = "    draw();\n    if (!preview) {";
  const edits = [
    ["  </style>", styles + "  </style>"],
    [mapStart, banner + "\n" + mapStart],
    [checklist, awards + checklist + "\n      const holidayAwards = readHolidayAwards();"],
    [awardEnd, awardEnd + `,
        ["🎆", "Хранитель полуночи", "Заверши спецвыпуск 31 декабря", holidayAwards.midnight?.completed === true],
        ["🌅", "Первый рейс", "Заверши спецвыпуск 1 января", holidayAwards.morning?.completed === true]`],
    [originalDraw, `    if (preview) {
      ui["holiday-link"].search = "?preview=teacher";
      ui["express-link"].search = "?preview=teacher";
    }
    window.addEventListener("pageshow", drawChecklist);
    window.addEventListener("storage", event => {
      if (event.key === ${JSON.stringify(holidayStorageKey)}) drawChecklist();
    });
${originalDraw}`],
  ];
  for (const [before, after] of edits) {
    const position = html.indexOf(before);
    if (position < 0 || html.indexOf(before, position + before.length) >= 0) {
      throw new Error(`Проверь место подключения спецвыпусков «Физической станции»: ${before.trim().split("\n")[0]}`);
    }
    html = html.slice(0, position) + after + html.slice(position + before.length);
  }
  return html;
}
