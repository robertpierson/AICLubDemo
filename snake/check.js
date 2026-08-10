// node check.js  — proves the snake demo actually learns, without opening a browser.
// Pulls the logic straight out of index.html and runs 120 generations headless.
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const logic = script.slice(0, script.indexOf("/* ---------- drawing")); // everything above this line is DOM-free

const simulate = new Function(`
  ${logic}
  startFresh();
  const curve = [], restarts = [];
  for (let g = 0; g < 120; g++){
    // same stopping rule the page uses: everyone dead, or someone hit the cap
    while (step() > 0 && Math.max(...snakes.map(s => s.alive ? s.apples : 0)) < SCORE_CAP){}
    nextGeneration();
    if (history.length === 0){ restarts.push(g + 1); curve.push(null); }  // auto-restart fired
    else curve.push(history[history.length - 1].best);
  }
  return { curve, restarts, runs: run, cap: SCORE_CAP };
`);

const { curve, restarts, runs, cap } = simulate();
console.log("best apples per generation:", curve.map(v => v === null ? "|RESTART|" : v).join(" "));
console.log("auto-restarts after generation:", restarts.join(", ") || "none", "| total runs:", runs);

// A restart wipes the brains, so improvement is only meaningful WITHIN one run.
// Split on the restart markers and judge each completed run on its own.
const laps = [];
let lap = [];
for (const v of curve){ if (v === null){ laps.push(lap); lap = []; } else lap.push(v); }
const finished = laps.filter(l => l.length >= 5);
console.assert(finished.length > 0, "FAIL: no run ever completed");

let allGood = finished.length > 0;
finished.forEach((l, i) => {
  const start = l.slice(0, 3).reduce((a, c) => a + c, 0) / 3;
  const peak = Math.max(...l);
  const solvedAt = l.findIndex(v => v >= cap) + 1;
  const ok = peak >= cap && peak > start;
  if (!ok) allGood = false;
  console.log(`run ${i+1}: starts at ${start.toFixed(1)} apples, peaks at ${peak}, solves at generation ${solvedAt || "never"}${ok ? "" : "  <-- FAIL"}`);
});
console.assert(allGood, "FAIL: a run never learned to reach the cap");
console.assert(restarts.length > 0, "FAIL: solved runs never auto-restarted, demo would freeze");
console.log(allGood && restarts.length ? "OK — every run learns from scratch, and it loops forever" : "BROKEN");
