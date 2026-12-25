const railwayChapters = [
  {
    id: "rail-arrival", place: 0, title: "Локомотив с площади",
    teaser: "С поляны пришла весть, что звезда на вокзале осталась без питания. Локомотив везёт в депо ящик с запасным аккумулятором.",
    clue: ["Груз прибыл", "Локомотив остановился у депо. Теперь нужно перегрузить аккумулятор на тележку."],
    reward: "Локомотив остановился у депо. Открывай погрузочные ворота.",
    change: "На локомотиве вспыхнула фара. Ящик с аккумулятором доставлен к депо.",
    levels: [
      {
        id: "rail-arrival/momentum", title: "Проверь пробный заезд", topic: "Импульс тела",
        story: "Красный локомотив привёз ящик с аккумулятором. Перед депо он ехал равномерно, а датчик записал его скорость.",
        inspect: "Нажми на кабину локомотива.", target: "cab",
        given: [["Масса локомотива с ящиком", "60 кг"], ["Скорость перед торможением", "2 м/с"]],
        question: "Каков импульс локомотива перед торможением?",
        formulas: ["p = m / v", "p = mv", "p = mv² / 2"], formula: 1,
        formulaGuide: "У локомотива есть масса и скорость. Импульс в направлении движения растёт прямо пропорционально каждой из них.",
        formulaHint: "Умножь массу в килограммах на скорость в метрах в секунду.",
        answers: ["30 кг·м/с", "120 кг·м/с", "240 кг·м/с"], right: 1,
        solution: "p = 60 · 2 = 120 кг·м/с."
      },
      {
        id: "rail-arrival/impulse", title: "Проследи за торможением", topic: "Изменение импульса",
        story: "Локомотив остановился у ворот депо. Примем направление его движения до остановки за положительное.",
        inspect: "Нажми на колёса локомотива.", target: "wheels",
        given: [["Импульс до торможения", "+120 кг·м/с"], ["Импульс после остановки", "0 кг·м/с"]],
        question: "Чему равно изменение импульса с учётом знака?",
        formulas: ["Δp = p₀ + p", "Δp = p₀ − p", "Δp = p − p₀"], formula: 2,
        formulaGuide: "Изменение показывает, насколько конечное значение отличается от начального. При остановке импульс в выбранном направлении уменьшается.",
        formulaHint: "Из конечного импульса вычти начальный и сохрани знак.",
        answers: ["−120 кг·м/с", "+120 кг·м/с", "0 кг·м/с"], right: 0,
        solution: "Δp = 0 − 120 = −120 кг·м/с. Знак минус показывает, что импульс вдоль движения уменьшился."
      },
      {
        id: "rail-arrival/force", title: "Подбери силу торможения", topic: "Импульс силы",
        story: "Торможение длилось четыре секунды. Проверь расчёт, чтобы подтвердить остановку у депо.",
        inspect: "Нажми на переднюю фару.", target: "headlamp",
        activate: "headlamp", action: "Нажми на фару, чтобы подать сигнал о прибытии.",
        given: [["Модуль изменения импульса", "120 кг·м/с"], ["Время торможения", "4 с"]],
        question: "Каков модуль средней равнодействующей за время торможения?",
        formulas: ["F = |Δp| / Δt", "F = |Δp| · Δt", "F = Δt / |Δp|"], formula: 0,
        formulaGuide: "Импульс силы за всё торможение равен изменению импульса локомотива. Чтобы найти среднюю силу, выясни, на сколько в среднем менялся импульс за секунду.",
        formulaHint: "Раздели модуль изменения импульса на время в секундах. Ответ получится в ньютонах.",
        answers: ["480 Н", "4,8 Н", "30 Н"], right: 2,
        solution: "F = |Δp| / Δt = 120 / 4 = 30 Н. Равнодействующая направлена против движения."
      }
    ]
  },
  {
    id: "rail-depot", place: 1, title: "Погрузка в депо",
    teaser: "В депо есть рычажный подъёмник. Перенеси ящик на тележку, которая довезёт его через мост.",
    clue: ["Тележка загружена", "Ящик с аккумулятором подняли на платформу. Дальше путь ведёт к мосту."],
    reward: "Аккумулятор на тележке. Пора проверять подъезд к мосту.",
    change: "Лампа у крюка загорелась. Подъёмник готов, и аккумулятор закреплён на тележке.",
    levels: [
      {
        id: "rail-depot/load-moment", title: "Измерь короткое плечо", topic: "Момент силы",
        story: "Короткое плечо рычага держит ящик. Крюк тянет плечо перпендикулярно рычагу.",
        inspect: "Нажми на красный крюк у ворот депо.", target: "hook",
        given: [["Сила от ящика", "240 Н"], ["Короткое плечо", "0,25 м"]],
        question: "Каков момент силы, с которой ящик действует на рычаг?",
        formulas: ["M = F / l", "M = Fl", "M = F + l"], formula: 1,
        formulaGuide: "Способность силы повернуть рычаг зависит от её величины и от плеча — расстояния от оси до линии действия силы.",
        formulaHint: "Умножь силу в ньютонах на плечо в метрах.",
        answers: ["60 Н·м", "960 Н·м", "24 Н·м"], right: 0,
        solution: "M = 240 · 0,25 = 60 Н·м."
      },
      {
        id: "rail-depot/lever-force", title: "Уравновесь подъёмник", topic: "Равновесие рычага",
        story: "Направь силу перпендикулярно длинному плечу так, чтобы оно удержало ящик в равновесии. Весом рычага пренебрегаем.",
        inspect: "Нажми на механизм под крюком.", target: "winch",
        given: [["Момент от ящика", "60 Н·м"], ["Длинное плечо", "0,75 м"]],
        question: "С какой силой нужно нажать на длинное плечо?",
        formulas: ["F = Ml", "F = l / M", "F = M / l"], formula: 2,
        formulaGuide: "Ящик и работник поворачивают рычаг в разные стороны. В равновесии модули их моментов одинаковы.",
        formulaHint: "Найди силу, которая на длинном плече даёт момент 60 Н·м.",
        answers: ["45 Н", "80 Н", "240 Н"], right: 1,
        solution: "F = 60 / 0,75 = 80 Н."
      },
      {
        id: "rail-depot/lifting-work", title: "Поставь ящик на платформу", topic: "Работа при подъёме",
        story: "Ящик медленно поднимают с пола до платформы у ворот. Потерями энергии в подъёмнике пренебрегаем.",
        inspect: "Нажми на погрузочные ворота.", target: "door",
        activate: "hook", action: "Нажми на крюк, чтобы поднять ящик.",
        given: [["Масса ящика", "24 кг"], ["Высота платформы над полом", "0,5 м"], ["g", "10 Н/кг"]],
        question: "Какую работу совершает подъёмник над ящиком?",
        formulas: ["A = mg / h", "A = mgh", "A = mh / g"], formula: 1,
        formulaGuide: "Ящик движется медленно, поэтому работа подъёмника идёт на увеличение энергии положения. Нужна высота платформы относительно пола.",
        formulaHint: "Умножь массу ящика на g и на вертикальную высоту подъёма.",
        answers: ["480 Дж", "12 Дж", "120 Дж"], right: 2,
        solution: "A = 24 · 10 · 0,5 = 120 Дж."
      }
    ]
  },
  {
    id: "rail-bridge", place: 2, title: "Пружина у моста",
    teaser: "У моста с короткого спуска тележка выходит к пружинному упору. Проверь, сможет ли он мягко остановить груз.",
    clue: ["Упор испытан", "Тележка безопасно остановилась за мостом. Аккумулятор можно взять на вокзал."],
    reward: "Упор погасил движение тележки. До вокзала осталось получить сигнал с башни.",
    change: "На дальнем краю моста зажёгся путевой фонарь. Груз прошёл через мост.",
    levels: [
      {
        id: "rail-bridge/height", title: "Измерь перепад у моста", topic: "Потенциальная энергия",
        story: "Тележка с аккумулятором ждёт наверху короткого наклонного подъезда. За нулевой уровень примем рельсы внизу.",
        inspect: "Нажми на рельсы перед мостом.", target: "approach",
        given: [["Масса гружёной тележки", "60 кг"], ["Вертикальный перепад", "0,20 м"], ["g", "10 Н/кг"]],
        question: "Какова потенциальная энергия тележки наверху относительно нижних рельсов?",
        formulas: ["Eₚ = mgh", "Eₚ = mg / h", "Eₚ = mv² / 2"], formula: 0,
        formulaGuide: "Тележка находится выше нижних рельсов. Энергия положения определяется массой и перепадом высот между этими точками.",
        formulaHint: "Умножь массу в килограммах на g и высоту в метрах.",
        answers: ["12 Дж", "120 Дж", "3000 Дж"], right: 1,
        solution: "Eₚ = 60 · 10 · 0,20 = 120 Дж."
      },
      {
        id: "rail-bridge/rolling", title: "Найди скорость внизу", topic: "Сохранение энергии",
        story: "Тележку отпускают из покоя. До встречи с упором она катится без заметных потерь энергии.",
        inspect: "Нажми на рельсы на мосту.", target: "deck",
        given: [["Энергия положения в начале", "120 Дж"], ["Масса гружёной тележки", "60 кг"]],
        question: "Какова скорость тележки перед пружинным упором?",
        formulas: ["v = Eₚ / m", "v = √(Eₚ / 2m)", "v = √(2Eₚ / m)"], formula: 2,
        formulaGuide: "Упор стоит на уровне нижних рельсов. К этому месту энергия положения переходит в кинетическую энергию. В выражении для неё скорость стоит в квадрате.",
        formulaHint: "Приравняй mv² / 2 к 120 Дж, вырази v² и извлеки корень.",
        answers: ["2 м/с", "1 м/с", "4 м/с"], right: 0,
        solution: "mv² / 2 = 120 Дж. v = √(2 · 120 / 60) = 2 м/с."
      },
      {
        id: "rail-bridge/spring", title: "Испытай пружинный упор", topic: "Энергия пружины",
        story: "Пружина у дальнего фонаря изначально не сжата. В момент максимального сжатия тележка на мгновение останавливается. Потерями пренебрегаем.",
        inspect: "Нажми на дальний фонарь моста.", target: "lamp",
        activate: "lamp", action: "Нажми на фонарь, чтобы отметить безопасный проезд.",
        given: [["Кинетическая энергия перед упором", "120 Дж"], ["Жёсткость пружины", "24 000 Н/м"]],
        question: "На сколько сожмётся пружина?",
        formulas: ["x = Eₖ / k", "x = √(2Eₖ / k)", "x = √(Eₖ / 2k)"], formula: 1,
        formulaGuide: "В момент остановки энергия движения переходит в энергию сжатой пружины. Энергия пружины пропорциональна квадрату сжатия.",
        formulaHint: "Приравняй kx² / 2 к 120 Дж. После извлечения корня переведи метры в сантиметры.",
        answers: ["5 см", "20 см", "10 см"], right: 2,
        solution: "x = √(2 · 120 / 24 000) = √0,01 м = 0,10 м = 10 см."
      }
    ]
  },
  {
    id: "rail-tower", place: 3, title: "Сигнал с башни",
    teaser: "На башне часы задают время праздничного сигнала. Сверь маятник и убедись, что свисток слышен над ущельем.",
    clue: ["Сигнал принят", "Маятник выставлен, а эхо подтверждает, что сигнал дошёл до склона."],
    reward: "Семафор открыл путь. На вокзале ждут аккумулятор для звезды.",
    change: "Фонарь семафора сменил красный свет на зелёный. Путь к вокзалу открыт.",
    levels: [
      {
        id: "rail-tower/period", title: "Засеки ход часов", topic: "Период колебаний",
        story: "В башне отсчитали полные колебания маятника между одинаковыми положениями и направлениями движения.",
        inspect: "Нажми на освещённое окно башни.", target: "window",
        given: [["Число полных колебаний", "10"], ["Время замера", "20 с"]],
        question: "Каков период одного колебания?",
        formulas: ["T = N / t", "T = t / N", "T = tN"], formula: 1,
        formulaGuide: "Период — время одного полного колебания. Здесь дано суммарное время десяти одинаковых колебаний.",
        formulaHint: "Раздели время замера на число колебаний.",
        answers: ["0,5 с", "10 с", "2 с"], right: 2,
        solution: "T = 20 / 10 = 2 с."
      },
      {
        id: "rail-tower/length", title: "Сверь длину маятника", topic: "Нитяной маятник",
        story: "Маятник отклоняется на малый угол. Нужно проверить, какая длина подвеса даёт измеренный период.",
        inspect: "Нажми на крышу башни над точкой подвеса.", target: "roof",
        given: [["Период по замеру", "2,0 с"], ["g", "9,8 м/с²"], ["Число π", "≈ 3,14"]],
        question: "Какова длина маятника с точностью до сотых метра?",
        formulas: ["l = gT / (2π)", "l = g(2π / T)²", "l = g(T / 2π)²"], formula: 2,
        formulaGuide: "При малых колебаниях период нитяного маятника пропорционален корню из длины. Чтобы получить длину, нужно возвести выражение для корня в квадрат.",
        formulaHint: "Из T = 2π√(l / g) вырази l. Раздели период на 2π, возведи результат в квадрат и умножь на g.",
        answers: ["0,99 м", "3,12 м", "9,8 м"], right: 0,
        solution: "l = g(T / 2π)² = 9,8 · (2,0 / 6,28)² ≈ 0,99 м."
      },
      {
        id: "rail-tower/echo", title: "Услышь эхо свистка", topic: "Звук и эхо",
        story: "Дежурный подал короткий свисток. Эхо от склона вернулось к башне через 0,40 секунды.",
        inspect: "Нажми на сигнальный семафор.", target: "signal",
        activate: "signal", action: "Нажми на семафор, чтобы открыть путь к вокзалу.",
        given: [["Скорость звука", "340 м/с"], ["Время от свистка до эха", "0,40 с"]],
        question: "Как далеко от башни находится отражающий склон?",
        formulas: ["s = vt / 2", "s = vt", "s = 2vt"], formula: 0,
        formulaGuide: "За время до эха звук проходит путь до склона и обратно. Расстояние до склона занимает одну половину этого пути.",
        formulaHint: "Умножь скорость звука на 0,40 с и раздели полученный путь пополам.",
        answers: ["136 м", "68 м", "272 м"], right: 1,
        solution: "s = 340 · 0,40 / 2 = 68 м."
      }
    ]
  },
  {
    id: "rail-square", place: 4, title: "Звезда над вокзалом",
    teaser: "Аккумулятор доставлен. Проверь, хватит ли его на гирлянды до полуночи и на звезду после праздника.",
    clue: ["Звезда горит", "Поезд доставил аккумулятор, и золотая звезда зажглась над новогодним вокзалом."],
    reward: "Гирлянды зажглись. После полуночи звезда будет светить ещё два часа.",
    change: "Гирлянды вспыхнули по краю крыши, а над ними засияла золотая звезда.",
    levels: [
      {
        id: "rail-square/power", title: "Собери праздничный свет", topic: "Мощность",
        story: "До полуночи одновременно горят гирлянды вокзала и звезда. Для каждого прибора известна его мощность.",
        inspect: "Нажми на гирлянду под карнизом.", target: "garland",
        given: [["Мощность гирлянд", "18 Вт"], ["Мощность звезды", "6 Вт"]],
        question: "Какую мощность вместе потребляют гирлянды и звезда?",
        formulas: ["P = P₁ − P₂", "P = P₁ + P₂", "P = (P₁ + P₂) / 2"], formula: 1,
        formulaGuide: "Оба прибора работают одновременно. В общий расход энергии за секунду входит потребление каждого.",
        formulaHint: "Сложи мощности гирлянд и звезды. Результат вырази в ваттах.",
        answers: ["12 Вт", "108 Вт", "24 Вт"], right: 2,
        solution: "P = 18 + 6 = 24 Вт."
      },
      {
        id: "rail-square/budget", title: "Посчитай расход до полуночи", topic: "Работа электрического тока",
        story: "У двери записали, когда включают праздничное освещение. В полночь выключат гирлянды, а звезду оставят.",
        inspect: "Нажми на входную дверь вокзала.", target: "entrance",
        given: [["Общая мощность огней", "24 Вт"], ["Время до полуночи", "90 мин"]],
        question: "Сколько энергии уйдёт до полуночи в ватт-часах?",
        formulas: ["A = P / t", "A = t / P", "A = Pt"], formula: 2,
        formulaGuide: "Мощность всех огней остаётся постоянной. Чтобы найти расход энергии за весь праздник, свяжи мощность с длительностью работы.",
        formulaHint: "Переведи 90 минут в часы и умножь время на мощность в ваттах.",
        answers: ["36 Вт·ч", "16 Вт·ч", "2160 Вт·ч"], right: 0,
        solution: "90 мин = 1,5 ч. A = 24 · 1,5 = 36 Вт·ч."
      },
      {
        id: "rail-square/star", title: "Зажги звезду над вокзалом", topic: "Энергия и время работы",
        story: "После полуночи горит только звезда. Она питается от остатка энергии в доставленном аккумуляторе.",
        inspect: "Нажми на золотую звезду над крышей.", target: "star",
        activate: "star", action: "Нажми на звезду, чтобы зажечь вокзал.",
        given: [["Запас перед праздником", "48 Вт·ч"], ["Расход до полуночи", "36 Вт·ч"], ["Мощность звезды", "6 Вт"]],
        question: "Сколько часов звезда ещё сможет гореть после полуночи?",
        formulas: ["t = Aзап / P", "t = (Aзап − Aрасх) / P", "t = (Aзап + Aрасх) / P"], formula: 1,
        formulaGuide: "Сначала найди, сколько энергии осталось к полуночи. Затем выясни, на сколько часов хватит именно этого остатка при мощности одной звезды.",
        formulaHint: "Вычти расход из начального запаса и раздели остаток в ватт-часах на мощность звезды в ваттах.",
        answers: ["8 ч", "2 ч", "14 ч"], right: 1,
        solution: "Осталось 48 − 36 = 12 Вт·ч. Звезда проработает ещё 12 / 6 = 2 ч."
      }
    ]
  }
];

const railway = {
  id: "railway",
  landmarks: [
    {
      x: 17, y: 71, focus: [18, 69], scale: 2.5, name: "Локомотив", icon: "🚂", scene: "rail-arrival",
      targets: [
        { id: "cab", label: "Кабина локомотива", x: 17, y: 60 },
        { id: "wheels", label: "Колёса локомотива", x: 23, y: 75 },
        { id: "headlamp", label: "Передняя фара", x: 11, y: 68 }
      ]
    },
    {
      x: 31, y: 34, focus: [35, 34], scale: 2.4, name: "Депо", icon: "🧰", scene: "rail-depot",
      targets: [
        { id: "hook", label: "Красный крюк", x: 47, y: 32 },
        { id: "winch", label: "Механизм подъёмника", x: 44, y: 39 },
        { id: "door", label: "Погрузочные ворота", x: 31, y: 34 }
      ]
    },
    {
      x: 55, y: 63, focus: [56, 64], scale: 2.15, name: "Мост", icon: "🌉", scene: "rail-bridge",
      targets: [
        { id: "approach", label: "Рельсы перед мостом", x: 38, y: 68 },
        { id: "deck", label: "Рельсы на мосту", x: 55, y: 61 },
        { id: "lamp", label: "Дальний фонарь моста", x: 71.6, y: 59 }
      ]
    },
    {
      x: 70, y: 20, focus: [69, 20], scale: 2.65, name: "Сигнальная башня", icon: "🚦", scene: "rail-tower",
      targets: [
        { id: "window", label: "Окно башни", x: 69, y: 21 },
        { id: "roof", label: "Крыша башни", x: 66, y: 15 },
        { id: "signal", label: "Семафор", x: 75, y: 12.5 }
      ]
    },
    {
      x: 84, y: 49, focus: [83, 44], scale: 2.25, revealScale: 1.9, name: "Вокзал", icon: "⭐", scene: "rail-square",
      targets: [
        { id: "garland", label: "Гирлянда под карнизом", x: 73, y: 45 },
        { id: "entrance", label: "Входная дверь вокзала", x: 83, y: 51 },
        { id: "star", label: "Золотая звезда", x: 81.4, y: 31 }
      ]
    }
  ],
  trail: [
    [[29, 66], [30, 53], [31, 44]],
    [[38, 48], [42, 58], [48, 62]],
    [[61, 59], [64, 51], [65, 39], [67, 31]],
    [[73, 30], [77, 37], [82, 43]]
  ]
};

const lights = [
  [{ x: 11, y: 68, size: 9 }, { x: 8, y: 71 }, { x: 14.8, y: 70.5 }],
  [{ x: 31.5, y: 31, size: 13 }, { x: 47, y: 31.8, color: "red" }],
  [{ x: 71.6, y: 59, size: 8 }, { x: 46.6, y: 62.2, delay: .2 }],
  [{ x: 74.8, y: 13, size: 8, color: "green" }],
  [
    { x: 70, y: 45, color: "red" }, { x: 73, y: 45, color: "blue", delay: .12 },
    { x: 76, y: 43.5, delay: .24 }, { x: 83, y: 39, size: 7, delay: .36 },
    { x: 88, y: 44, color: "red", delay: .48 }, { x: 92, y: 45, color: "blue", delay: .6 },
    { x: 81.4, y: 31, size: 19, delay: .85 }
  ]
];

const railwayStyles = `
    .map-board[data-region="railway"] .map-art, .hero[data-region="railway"] .scene-zoom { display: none; }
    .hero[data-region="railway"] .scene, .map-board[data-region="railway"],
    .festival-stage[data-region="railway"], .reveal-stage[data-region="railway"] { aspect-ratio: 3 / 2; }
    .hero[data-region="railway"] .scene { overflow: hidden; }
    .festival-world[data-region="railway"] { background-image: url("./railway-new-year.webp"); }
    .festival-light[data-color="green"] {
      background: radial-gradient(circle, #e1ffdc 0 8%, #9afaa5 18%, #27e78c88 34%, transparent 71%);
    }
    .festival-effect[data-lit] .railway-green-signal {
      position: absolute; left: 74.65%; top: 12.85%; width: .95%; aspect-ratio: 1;
      transform: translate(-50%, -50%); border-radius: 50%; background: #a6ffc5;
      box-shadow: 0 0 .5rem .14rem #32f57c;
    }
`;

function lightMarkup({ x, y, size, color, delay }) {
  const style = [`--x:${x}%`, `--y:${y}%`];
  if (size) style.push(`--size:${size}%`);
  if (delay) style.push(`--delay:${delay}s`);
  const tone = color ? ` data-color="${color}"` : "";
  return `<i class="festival-light"${tone} style="${style.join(";")}"></i>`;
}

const railwayEffects = lights.map((landmarkLights, index) => {
  const glow = landmarkLights.map(lightMarkup).join("");
  const signal = railway.landmarks[index].scene === "rail-tower" ? '<i class="railway-green-signal"></i>' : "";
  return `      <div class="festival-effect">${glow}${signal}</div>`;
}).join("\n");

const railwayTemplate = `  <template id="railway-template">
    <div class="festival-world" data-region="railway" aria-hidden="true">
${railwayEffects}
    </div>
  </template>`;

export function addPhysicsStationRailway(html) {
  const chapterEnd = `
    ];

    const missions = chapters.flatMap`;
  const appendedChapters = JSON.stringify(railwayChapters, null, 2).slice(1, -2).split("\n")
    .map(line => line ? "    " + line : line).join("\n");
  const edits = [
    ["  </style>", railwayStyles + "  </style>"],
    ["  <template id=\"festival-template\">", railwayTemplate + '\n  <template id="festival-template">'],
    ['Обе гирлянды и звезда зажглись. Новогодний маршрут завершён.',
      'Обе гирлянды и звезда зажглись. С вокзала попросили привезти запасной аккумулятор.'],
    ['Ёлка сияет! Теперь её огни видны со всех тропинок.',
      'Ёлка сияет! С вокзала передали, что там погасла звезда. На помощь отправляют красный локомотив.'],
    [chapterEnd, "," + appendedChapters + chapterEnd],
    [`    const routeSections = [`, `    const railway = ${JSON.stringify(railway, null, 2)};\n    const routeSections = [`],
    [`      { name: "Новогодняя поляна", region: festival }`,
      `      { name: "Новогодняя поляна", region: festival },
      { name: "Новогодний вокзал", region: railway }`],
    [`    const festivalStart = routeSections.findIndex(section => section.region === festival) * daysPerSection;`,
      `    const firstDayOf = region => routeSections.findIndex(section => section.region === region) * daysPerSection;
    const festivalStart = firstDayOf(festival);
    const railwayStart = firstDayOf(railway);`],
    [`    const festivalWorld = {};
    for (const id of ["festival-hero-scene", "festival-map-scene", "festival-stage", "reveal-stage"]) {
      const world = ui["festival-template"].content.firstElementChild.cloneNode(true);
      ui[id].prepend(world);
      festivalWorld[id] = world;
    }`,
      `    const interactiveWorlds = new Map([festival, railway].map(region => {
      const template = ui[region.id + "-template"];
      const worlds = {};
      for (const id of ["festival-hero-scene", "festival-map-scene", "festival-stage", "reveal-stage"]) {
        const world = template.content.firstElementChild.cloneNode(true);
        world.hidden = true;
        ui[id].prepend(world);
        worlds[id] = world;
      }
      return [region, worlds];
    }));`],
    [`    function drawFestival(world, hiddenDay = null) {
      [...world.children].forEach((effect, place) => {
        const day = festivalStart + place;
        effect.toggleAttribute("data-lit", day !== hiddenDay && dayDone(day));
      });
    }`,
      `    function drawInteractiveScene(id, region, hiddenDay = null) {
      const firstDay = firstDayOf(region);
      for (const [sceneRegion, worlds] of interactiveWorlds) {
        const world = worlds[id];
        world.hidden = sceneRegion !== region;
        if (world.hidden) continue;
        [...world.children].forEach((effect, place) => {
          const day = firstDay + place;
          effect.toggleAttribute("data-lit", day !== hiddenDay && dayDone(day));
        });
      }
      return interactiveWorlds.get(region)?.[id];
    }`],
    [`    function drawObservation(mission, run, landmark) {`,
      `    function drawObservation(mission, run, landmark, region) {`],
    [`      const world = festivalWorld["festival-stage"];
      world.style.transform = camera.transform;
      drawFestival(world);`,
      `      ui["festival-stage"].dataset.region = region.id;
      const world = drawInteractiveScene("festival-stage", region);
      world.style.transform = camera.transform;`],
    [`      ui["festival-hero-scene"].hidden = region !== festival;`,
      `      ui["festival-hero-scene"].hidden = !interactiveWorlds.has(region);`],
    [`      if (region === festival) drawFestival(festivalWorld["festival-hero-scene"]);`,
      `      drawInteractiveScene("festival-hero-scene", region);`],
    [`      drawObservation(mission, run, landmark);`,
      `      drawObservation(mission, run, landmark, region);`],
    [`      if (revealDay >= festivalStart) drawFestival(festivalWorld["reveal-stage"]);
      else drawPass(passWorld["reveal-stage"]);`,
      `      const { region } = routeSections[Math.floor(revealDay / daysPerSection)];
      if (region === pass) drawPass(passWorld["reveal-stage"]);
      else drawInteractiveScene("reveal-stage", region);`],
    [`      const isFestival = day >= festivalStart;
      const region = isFestival ? festival : pass;`,
      `      const { region } = routeSections[Math.floor(day / daysPerSection)];
      const isInteractive = interactiveWorlds.has(region);`],
    [`      const world = (isFestival ? festivalWorld : passWorld)["reveal-stage"];
      festivalWorld["reveal-stage"].hidden = !isFestival;
      passWorld["reveal-stage"].hidden = isFestival;`,
      `      const interactiveWorld = drawInteractiveScene("reveal-stage", region, day);
      const world = interactiveWorld || passWorld["reveal-stage"];
      passWorld["reveal-stage"].hidden = isInteractive;
      ui["reveal-stage"].dataset.region = region.id;`],
    [`      dialog.toggleAttribute("data-finale", landmark.scene === "pass-night");
      ui["reveal-stage"].dataset.change = isFestival ? landmark.scene : passFeatures[chapter.place];`,
      `      dialog.toggleAttribute("data-finale", ["pass-night", "rail-square"].includes(landmark.scene));
      ui["reveal-stage"].dataset.change = isInteractive ? landmark.scene : passFeatures[chapter.place];`],
    [`      ui["reveal-note"].textContent = isFestival ? "Смотрим, что изменилось на поляне."
        : "Приближаемся к месту, где ты запустил оборудование.";`,
      `      ui["reveal-note"].textContent = "Приближаемся к месту, где ты закончил задание.";`],
    [`      if (isFestival) {
        [...world.children].forEach((effect, place) => effect.toggleAttribute("data-current", chapter.place === place));
        drawFestival(world, day);
      } else drawPass(world, day);`,
      `      if (isInteractive) {
        [...world.children].forEach((effect, place) => effect.toggleAttribute("data-current", chapter.place === place));
      } else drawPass(world, day);`],
    [`      ui["festival-map-scene"].hidden = region !== festival;
      if (region === pass) drawPass(passWorld["pass-map-scene"]);
      if (region === festival) drawFestival(festivalWorld["festival-map-scene"]);`,
      `      ui["festival-map-scene"].hidden = !interactiveWorlds.has(region);
      if (region === pass) drawPass(passWorld["pass-map-scene"]);
      drawInteractiveScene("festival-map-scene", region);`],
    [`      const awards = [`,
      `      const firstTryLevels = Object.values(state.entries).filter(run =>
        run.step === 2 && run.attempts?.[0] === 1 && run.attempts?.[1] === 1).length;
      const awards = [`],
    [`        ["🎄", "Хранитель новогодней поляны", "Заверши дни 21–25", festival.landmarks.every((_, place) => dayDone(festivalStart + place))]`,
      `        ["🎄", "Хранитель новогодней поляны", "Заверши дни 21–25", festival.landmarks.every((_, place) => dayDone(festivalStart + place))],
        ["🗓️", "Дежурный по станции", "Зайди в игру в любые 7 дней", visits.size >= 7],
        ["📔", "Старожил станции", "Зайди в игру в любые 14 дней", visits.size >= 14],
        ["🎯", "Точный расчёт", "Пройди 10 уровней с первой попытки на каждом шаге", firstTryLevels >= 10],
        ["🧮", "Мастер расчётов", "Пройди 25 уровней с первой попытки на каждом шаге", firstTryLevels >= 25],
        ["🚂", "Груз прибыл", "Останови локомотив в день 26", dayDone(railwayStart)],
        ["🧰", "Мастер депо", "Погрузи аккумулятор в день 27", dayDone(railwayStart + 1)],
        ["🌉", "Мост пройден", "Испытай пружинный упор в день 28", dayDone(railwayStart + 2)],
        ["🚦", "Путь открыт", "Подай сигнал в день 29", dayDone(railwayStart + 3)],
        ["🌟", "Звезда вокзала", "Зажги звезду в день 30", dayDone(railwayStart + 4)]`]
  ];
  for (const [before, after] of edits) {
    const position = html.indexOf(before);
    if (position === -1 || html.indexOf(before, position + before.length) !== -1) {
      throw new Error(`Не удалось встроить новогодний вокзал. Проверь строку ${before.trim().split("\n")[0]}`);
    }
    html = html.slice(0, position) + after + html.slice(position + before.length);
  }
  return html;
}
