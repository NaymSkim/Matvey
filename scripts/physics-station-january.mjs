import { januaryDays } from "./physics-station-january-days.mjs";

function landmark(name, icon, scene, focus, scale, targets) {
  const [x, y] = focus;
  return {
    x, y, name, icon, scene, focus, scale,
    targets: targets.map(([id, label, x, y]) => ({ id, label, x, y })),
  };
}

const januaryWest = {
  id: "january-west",
  landmarks: [
    landmark("Грузовая", "🚂", "january-cargo", [13, 74], 2.7, [
      ["cab", "Кабина локомотива", 6.7, 69.6],
      ["crate", "Ящик у насыпи", 10.2, 83.1],
      ["lamp", "Фара локомотива", 16.2, 70.1],
    ]),
    landmark("Мастерская", "🧰", "january-workshop", [15.2, 32.9], 2.8, [
      ["hook", "Красный крюк", 21.9, 28.1],
      ["window", "Верхнее окно", 14.1, 26.5],
      ["door", "Ворота мастерской", 14.5, 33.9],
    ]),
    landmark("Каменный мост", "🌉", "january-crossing", [24.4, 49], 2.8, [
      ["near", "Ближний фонарь", 18.4, 44.2],
      ["arch", "Арка моста", 24.6, 48],
      ["far", "Дальний фонарь", 29.6, 43.7],
    ]),
    landmark("Ветряк", "🌬", "january-windmill", [31.6, 28.3], 2.8, [
      ["hub", "Ступица лопастей", 31.4, 21.3],
      ["ladder", "Нижние ступени лестницы", 33.4, 38.2],
      ["door", "Дверь ветряка", 29.7, 35.9],
    ]),
    landmark("Теплица", "🌱", "january-greenhouse", [31.9, 73.3], 2.8, [
      ["roof", "Стеклянная крыша", 33.3, 65.8],
      ["door", "Открытая дверь теплицы", 26.5, 74.3],
      ["beds", "Рассада за стеклом", 33.2, 73.7],
    ]),
  ],
  trail: [
    [[11, 64], [12, 55], [12, 44]],
    [[10, 38], [9, 43], [14.5, 48]],
    [[31, 48], [37, 45], [37, 37]],
    [[39, 34], [37, 43], [34.5, 48], [28, 50], [17, 54], [21, 64]],
  ],
};

const januaryEast = {
  id: "january-east",
  landmarks: [
    landmark("Метеостанция", "📡", "january-weather", [65.6, 23], 2.8, [
      ["window", "Окно метеостанции", 62.0, 26.6],
      ["wind", "Ветромер на мачте", 63.6, 12.8],
      ["antenna", "Антенна на крыше", 68.8, 14.2],
    ]),
    landmark("Водяная башня", "💧", "january-water", [52.9, 66], 2.8, [
      ["tank", "Деревянный бак", 50.4, 61.0],
      ["pipe", "Изогнутая труба", 55.2, 66.8],
      ["ramp", "Настил у башни", 55.1, 75.2],
    ]),
    landmark("Водяное колесо", "⚙", "january-watermill", [74.7, 46], 2.6, [
      ["stream", "Вода у колеса", 83.3, 52.2],
      ["wheel", "Ступица водяного колеса", 79.9, 46.6],
      ["window", "Окно у генератора", 71, 43.3],
    ]),
    landmark("Часовая башня", "🕰", "january-clock", [89, 23], 3.0, [
      ["steps", "Лестница башни", 91.5, 34.0],
      ["window", "Окно под часами", 89.8, 25.7],
      ["dial", "Циферблат башни", 89.9, 19.6],
    ]),
    landmark("Зимняя станция", "🏠", "january-station", [81.4, 69.9], 2.65, [
      ["entrance", "Главные двери станции", 81.4, 71.8],
      ["platform", "Левый край платформы", 69.9, 74.9],
      ["lamp", "Фонарь над дверью", 81.5, 66.3],
    ]),
  ],
  trail: [
    [[64, 34], [62, 43], [66, 54], [63, 63], [59, 67]],
    [[61, 70], [64, 64], [66, 59], [69, 54]],
    [[82, 46], [87, 41], [90, 34]],
    [[93, 36], [93, 47], [90, 56], [86, 65]],
  ],
};

const regions = [januaryWest, januaryEast];
const lights = [
  [[16.2, 70.1, 9], [6.1, 69, 6]],
  [[14.1, 26.5, 9], [14.6, 33.3, 10]],
  [[29.6, 43.7, 10], [18.4, 44.2, 6]],
  [[30.8, 29.7, 8], [31.1, 26, 6]],
  [[28.6, 74, 9], [31.6, 72.7, 9], [36, 72, 10]],
  [[68.8, 14.2, 9], [62.1, 26.6, 8]],
  [[55.3, 68.7, 7], [54.7, 60.9, 8]],
  [[71, 43.3, 8], [74.2, 43.6, 8], [80, 47.3, 8]],
  [[89.9, 19.6, 13], [89.8, 25.7, 8], [93.3, 30.3, 6]],
  [[81.5, 66.3, 14], [74.5, 69.8, 10], [77, 70, 10], [86.2, 69.9, 10], [90.5, 69.9, 9]],
];

function makeChapters() {
  return januaryDays.map(({ id, activate, action, tasks, ...chapter }, index) => {
    const region = regions[Math.floor(index / 5)];
    const place = index % 5;
    const site = region.landmarks[place];
    return {
      id, place, ...chapter,
      levels: tasks.map(({ guide, method, formulas, answers, ...task }, number) => {
        const object = site.targets.find(target => target.id === task.target);
        if (!object) throw new Error(`Не найден объект ${task.target} для ${id}.`);
        const formula = (index + number * 2) % formulas.length;
        const right = (index * 2 + number + 1) % answers.length;
        const ordered = (options, position) => {
          const [correct, ...result] = options;
          result.splice(position, 0, correct);
          return result;
        };
        return {
          id: `${id}/${number + 1}`, ...task,
          inspect: `Найди на картинке предмет «${object.label}» и нажми на него.`,
          formulas: ordered(formulas, formula), formula,
          answers: ordered(answers, right), right,
          formulaGuide: guide, formulaHint: method,
          ...(number === tasks.length - 1 ? { activate, action } : {}),
        };
      }),
    };
  });
}

const styles = `
    :is(.map-board, .hero)[data-region^="january-"] :is(.map-art, .scene-zoom) { display: none; }
    .map-board[data-region^="january-"], .hero[data-region^="january-"] .scene,
    .festival-stage[data-region^="january-"], .reveal-stage[data-region^="january-"] { aspect-ratio: 3 / 2; }
    .hero[data-region^="january-"] .scene { overflow: hidden; }
    .festival-world[data-region^="january-"] { background-image: url("./station-january-village.webp"); }
    .festival-effect.january-effect .festival-light {
      background: radial-gradient(circle, #fffcdd 0 8%, #ffe89ccc 19%, #ffb5657a 38%, transparent 70%);
    }
    .map-board[data-region^="january-"] .map-pin { width: clamp(35px, 9vw, 48px); height: clamp(35px, 9vw, 48px); }
`;

function makeTemplates() {
  return regions.map(region => {
    const effects = lights.map((landmarkLights, index) => {
      const bulbs = landmarkLights.map(([x, y, size], number) =>
        `<i class="festival-light" style="--x:${x}%;--y:${y}%;--size:${size}%;--delay:${number * .13}s"></i>`
      ).join("");
      return `      <div class="festival-effect january-effect" data-chapter="${januaryDays[index].id}">${bulbs}</div>`;
    }).join("\n");
    return `  <template id="${region.id}-template">
    <div class="festival-world" data-region="${region.id}" aria-hidden="true">
${effects}
    </div>
  </template>`;
  }).join("\n");
}

export function addPhysicsStationJanuary(html) {
  const chapterEnd = ";\n\n    const missions = chapters.flatMap";
  const nextRegion = `      { name: "Новогодний вокзал", region: railway }`;
  const template = `  <template id="railway-template">`;
  const newChapters = JSON.stringify(makeChapters(), null, 2).slice(1, -2);
  const edits = [
    ["  </style>", styles + "  </style>"],
    [template, makeTemplates() + "\n" + template],
    ["    ]" + chapterEnd, "," + newChapters.replace(/^  /gm, "      ") + "\n    ]" + chapterEnd],
    [`    const routeSections = [`, `    const januaryWest = ${JSON.stringify(januaryWest)};
    const januaryEast = ${JSON.stringify(januaryEast)};
    const routeSections = [`],
    [nextRegion, nextRegion + `,
      { name: "Зимний посёлок", region: januaryWest },
      { name: "Другой берег", region: januaryEast }`],
    ["new Map([festival, railway].map(region => {", "new Map([festival, railway, januaryWest, januaryEast].map(region => {"],
    [`    function drawInteractiveScene(id, region, hiddenDay = null) {`,
      `    function effectDay(effect, defaultDay) {
      return effect.dataset.chapter ? chapters.findIndex(chapter => chapter.id === effect.dataset.chapter) : defaultDay;
    }

    function drawInteractiveScene(id, region, hiddenDay = null) {`],
    [`          const day = firstDay + place;`,
      `          const day = effectDay(effect, firstDay + place);`],
    [`        [...world.children].forEach((effect, place) => effect.toggleAttribute("data-current", chapter.place === place));`,
      `        const firstDay = firstDayOf(region);
        [...world.children].forEach((effect, place) => {
          effect.toggleAttribute("data-current", effectDay(effect, firstDay + place) === day);
        });`],
    [`["pass-night", "rail-square"].includes(landmark.scene)`, `["pass-night", "rail-square", "january-station"].includes(landmark.scene)`],
    [`Гирлянды зажглись. После полуночи звезда будет светить ещё два часа.`,
      `Гирлянды зажглись. После полуночи звезда будет светить ещё два часа. Следующая остановка поезда — зимний посёлок.`],
    [`["🌅", "Первый рейс", "Заверши спецвыпуск 1 января", holidayAwards.morning?.completed === true]`,
      `["🌅", "Первый рейс", "Заверши спецвыпуск 1 января", holidayAwards.morning?.completed === true],
        ["🌱", "Тепло после праздников", "Заверши дни 31–35", januaryWest.landmarks.every((_, place) => dayDone(firstDayOf(januaryWest) + place))],
        ["🏠", "Свет на двух берегах", "Заверши дни 36–40", januaryEast.landmarks.every((_, place) => dayDone(firstDayOf(januaryEast) + place))]`],
  ];
  for (const [before, after] of edits) {
    const position = html.indexOf(before);
    if (position < 0 || html.indexOf(before, position + before.length) >= 0) {
      throw new Error(`Не удалось встроить зимний посёлок. Проверь строку ${before.trim().split("\n")[0]}`);
    }
    html = html.slice(0, position) + after + html.slice(position + before.length);
  }
  return html;
}
