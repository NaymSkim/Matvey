import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { addPhysicsStationGuides } from "./physics-station-guides.mjs";
import { addPhysicsStationRailway } from "./physics-station-railway.mjs";
import { addPhysicsStationHolidays } from "./physics-station-holidays.mjs";
import { addPhysicsStationJanuary } from "./physics-station-january.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const files = [
  "index.html", "guides.html", "games.html", "teacher.html", "task.html", "styles.css", "config.js", "formula-input.js",
];

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
for (const file of files) fs.copyFileSync(path.join(root, file), path.join(dist, file));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "data", "activities.json"), "utf8"));
fs.mkdirSync(path.join(dist, "data", "task-content"), { recursive: true });
fs.mkdirSync(path.join(dist, "tasks"), { recursive: true });
for (const asset of ["drawing-board.css", "drawing-board.js"]) {
  fs.copyFileSync(path.join(root, "tasks", asset), path.join(dist, "tasks", asset));
}
fs.mkdirSync(path.join(dist, "guides"), { recursive: true });
fs.mkdirSync(path.join(dist, "games"), { recursive: true });
fs.copyFileSync(path.join(root, "guides", "fizika-9-klass-oge.pdf"), path.join(dist, "guides", "fizika-9-klass-oge.pdf"));
fs.copyFileSync(path.join(root, "guides", "fizika-9-klass-oge-preview.png"), path.join(dist, "guides", "fizika-9-klass-oge-preview.png"));
fs.cpSync(path.join(root, "guides", "formulas"), path.join(dist, "guides", "formulas"), { recursive: true });
const stationPath = path.join("games", "physics-station.html");
const stationHtml = fs.readFileSync(path.join(root, stationPath), "utf8");
const stationWithRailway = addPhysicsStationRailway(addPhysicsStationGuides(stationHtml));
const stationWithHolidays = addPhysicsStationHolidays(stationWithRailway);
fs.writeFileSync(path.join(dist, stationPath), addPhysicsStationJanuary(stationWithHolidays));
for (const game of [
  "railway-new-year.webp", "physics-station-holidays.html", "physics-station-holidays.css", "physics-station-holidays.js",
  "station-midnight.webp", "station-first-morning.webp", "station-january-village.webp",
  "formula-blitz.html", "field.html", "goldberg.html", "alchemy.html", "pressure-duel.html", "physics-detective.html",
]) {
  fs.copyFileSync(path.join(root, "games", game), path.join(dist, "games", game));
}
// Independent one-hour New Year Express quest. Reuse the station's festive artwork.
fs.copyFileSync(path.join(root, "games", "new-year-express.html"), path.join(dist, "games", "new-year-express.html"));
fs.cpSync(path.join(root, "games", "new-year-express"), path.join(dist, "games", "new-year-express"), { recursive: true });
for (const [source, target] of [
  ["railway-new-year.webp", "station.webp"],
  ["station-midnight.webp", "clock.webp"],
  ["station-first-morning.webp", "dawn.webp"],
]) {
  fs.copyFileSync(path.join(root, "games", source), path.join(dist, "games", "new-year-express", target));
}
fs.copyFileSync(path.join(root, "data", "activities.json"), path.join(dist, "data", "activities.json"));
const copiedTaskPages = new Set();
for (const activity of catalog.activities.filter((item) => item.published)) {
  if (activity.verificationMode === "server-graded") {
    const name = `${activity.id}.json`;
    fs.copyFileSync(path.join(root, "data", "task-content", name), path.join(dist, "data", "task-content", name));
  } else {
    const parsed = new URL(activity.url, "https://portal.local/");
    const taskPath = parsed.pathname.replace(/^\//, "");
    const safeQuery = [...parsed.searchParams].every(([key, value]) => key === "work" && /^\d+$/.test(value));
    const impulseWorkPage = taskPath === "tasks/impulse-work/index.html";
    if ((!/^tasks\/[a-z0-9-]+\.html$/.test(taskPath) && !impulseWorkPage) || parsed.hash || !safeQuery) throw new Error(`Небезопасный путь работы: ${activity.url}`);
    if (!copiedTaskPages.has(taskPath)) {
      if (impulseWorkPage) fs.cpSync(path.join(root, "tasks", "impulse-work"), path.join(dist, "tasks", "impulse-work"), { recursive: true });
      else fs.copyFileSync(path.join(root, taskPath), path.join(dist, taskPath));
      copiedTaskPages.add(taskPath);
    }
  }
}
// Preserve old direct links to the independent works after moving them to task.html.
for (let number = 14; number <= 28; number += 1) {
  const name = `gromtseva-sr-${number}.html`;
  fs.copyFileSync(path.join(root, "tasks", name), path.join(dist, "tasks", name));
}
fs.copyFileSync(path.join(root, "tasks", "olympiad-impulse-work.js"), path.join(dist, "tasks", "olympiad-impulse-work.js"));
for (const asset of [
  "lever-equilibrium.js", "mechanical-energy.js", "momentum-practice.js", "momentum-force-graph.png",
  "guided-practice.js", "guided-practice.css", "guided-levels.css",
  "work-energy-practice.js", "work-energy-problems.js", "work-energy-velocity-practice.png", "work-energy-velocity-homework.png",
  "elastic-energy-practice.js", "elastic-energy-problems.js",
  "oscillations-waves-practice.js", "oscillations-waves-problems.js",
  "wave-graphs.js", "wave-graphs.css",
  "pendulum-lab.js", "pendulum-model.js", "pendulum-lab.css",
  "oscillations-waves-review.js", "oscillations-waves-review-problems.js", "oscillations-waves-review.css",
]) {
  fs.copyFileSync(path.join(root, "tasks", asset), path.join(dist, "tasks", asset));
}
const olympiadAssets = path.join(root, "tasks", "olympiad-assets");
if (fs.existsSync(olympiadAssets)) fs.cpSync(olympiadAssets, path.join(dist, "tasks", "olympiad-assets"), { recursive: true });
fs.writeFileSync(path.join(dist, ".nojekyll"), "");

const publicUrl = process.env.SUPABASE_URL || "";
const publicKey = process.env.SUPABASE_PUBLISHABLE_KEY || "";
if (process.env.REQUIRE_SUPABASE_CONFIG === "1" && (!publicUrl || !publicKey)) {
  throw new Error("Для публикации нужны SUPABASE_URL и SUPABASE_PUBLISHABLE_KEY.");
}
if (publicUrl || publicKey) {
  if (!/^https:\/\/.+\.supabase\.co$/.test(publicUrl) || !publicKey.startsWith("sb_publishable_")) {
    throw new Error("SUPABASE_URL или SUPABASE_PUBLISHABLE_KEY имеют неверный формат.");
  }
  const configPath = path.join(dist, "config.js");
  const config = fs.readFileSync(configPath, "utf8")
    .replace('supabaseUrl: ""', `supabaseUrl: ${JSON.stringify(publicUrl)}`)
    .replace('supabasePublishableKey: ""', `supabasePublishableKey: ${JSON.stringify(publicKey)}`);
  fs.writeFileSync(configPath, config);
}

await build({
  absWorkingDir: root,
  entryPoints: ["portal.js", "guides.js", "games.js", "teacher.js", "task-page.js", "tracker.js", "practice-tracker.js"],
  outdir: dist,
  bundle: true,
  format: "esm",
  splitting: true,
  chunkNames: "assets/[name]-[hash]",
  minify: true,
  legalComments: "none",
  target: "es2022",
  logLevel: "silent",
});

const forbiddenNamePattern = /(^|[._-])(answers?|solutions?)[._-]?(private|backup|secret)?\.(json|html|js)$|^\.env/i;
const sensitivePattern = /(sb_secret_|SUPABASE_SECRET_KEY|SUPABASE_SERVICE_ROLE_KEY|"expected_json"\s*:|"answerImage"\s*:)/i;
function inspect(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (forbiddenNamePattern.test(entry.name)) throw new Error(`Приватный файл попал в сборку: ${absolute}`);
    if (entry.isDirectory()) inspect(absolute);
    else if (/\.(?:html|js|json|css)$/i.test(entry.name)) {
      const text = fs.readFileSync(absolute, "utf8");
      if (sensitivePattern.test(text)) throw new Error(`Служебные данные найдены в публичной сборке: ${absolute}`);
    }
  }
}
inspect(dist);
console.log(`PASS: публичная сборка создана в ${dist}`);
