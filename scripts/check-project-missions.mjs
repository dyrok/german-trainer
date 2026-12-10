#!/usr/bin/env bun
// Validates the Case #148 project workspace data without the server.
//
//   bun scripts/check-project-missions.mjs
//
// What it proves:
//   1. src/data/projects/dsa2StringTransformProject.js imports cleanly and has the right shape.
//   2. The raw copies in src/data/projects/dsa2-string-transform/ match the source folder.
//   3. For every mission: each patch `find` occurs exactly once, the starter compiles, the starter
//      does NOT meet the goal (and fails cleanly, with no crash or hang), and the original code does.
//   4. Wording limits: sentences of 22 words or fewer, 2-5 steps, at least 2 hints.
// Needs clang++ or g++ on PATH (override with CXX=...). Exits non-zero on any failure.
//
// If the source folder changed, the sync rows fail, and the same mission checks are repeated
// against the source files so you can see whether the missions still hold after you re-copy.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RAW_DIR = path.join(ROOT, "src/data/projects/dsa2-string-transform");
const MODULE_PATH = path.join(ROOT, "src/data/projects/dsa2StringTransformProject.js");
const SOURCE_DIR =
  process.env.DSA2_SOURCE_DIR ||
  "/Users/ns/code/final-sem3-sprint2/dsa-ii-min-cost-string-transform/src";
const EXPECTED_FILES = [
  "edit_distance.h",
  "edit_distance.cpp",
  "tests.cpp",
  "main.cpp",
  "benchmark.cpp",
  "plot.py",
  "results.csv",
];
// The public app copies drop the header line with the student's name and roll number.
const appCopy = (text) => text.split("\n").filter((line) => !line.includes("Roll No:")).join("\n");
const FLAGS = ["-std=c++17", "-O1", "-Wall"];
const RUN_TIMEOUT_MS = 30000;
const MAX_WORDS = 22;
const LEVELS = ["Warm-up", "Core", "Stretch"];
const GOAL_TYPES = ["all-pass", "names-pass", "output"];

const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "dsa2-check-"));
process.on("exit", () => {
  try {
    fs.rmSync(WORK, { recursive: true, force: true });
  } catch {
    // best effort
  }
});

// ---------------------------------------------------------------------------------------------
// Result table
// ---------------------------------------------------------------------------------------------
const rows = [];
function row(scope, check, ok, detail = "") {
  rows.push({ scope, check, status: ok === "skip" ? "SKIP" : ok ? "PASS" : "FAIL", detail });
}
const failures = () => rows.filter((r) => r.status === "FAIL");

// ---------------------------------------------------------------------------------------------
// Compiler + runner
// ---------------------------------------------------------------------------------------------
function findCompiler() {
  const candidates = process.env.CXX ? [process.env.CXX] : ["clang++", "g++"];
  for (const c of candidates) {
    const r = spawnSync(c, ["--version"], { encoding: "utf8" });
    if (r.status === 0) return c;
  }
  return null;
}
const CXX = findCompiler();

const buildCache = new Map();
// files: Map path -> text (all project files). sources: the .cpp files to link.
function build(files, sources) {
  const hash = crypto.createHash("sha1");
  hash.update(CXX + FLAGS.join(" ") + "\0");
  for (const [p, t] of [...files].sort(([a], [b]) => a.localeCompare(b))) hash.update(p + "\0" + t + "\0");
  hash.update(sources.join(",") + "\0");
  const key = hash.digest("hex").slice(0, 16);
  if (buildCache.has(key)) return buildCache.get(key);

  const dir = path.join(WORK, key);
  fs.mkdirSync(dir, { recursive: true });
  for (const [p, t] of files) fs.writeFileSync(path.join(dir, p), t);
  const exe = path.join(dir, "prog");
  const r = spawnSync(CXX, [...FLAGS, ...sources, "-o", exe], { cwd: dir, encoding: "utf8" });
  const log = `${r.stdout || ""}${r.stderr || ""}`;
  const result = {
    ok: r.status === 0,
    exe,
    log,
    warnings: (log.match(/warning:/g) || []).length,
  };
  buildCache.set(key, result);
  return result;
}

function run(exe, args, stdin = "") {
  const r = spawnSync(exe, args, { input: stdin, encoding: "utf8", timeout: RUN_TIMEOUT_MS, maxBuffer: 32 * 1024 * 1024 });
  const stdout = r.stdout || "";
  const pass = [];
  const fail = [];
  for (const line of stdout.split("\n")) {
    if (line.startsWith("[PASS] ")) pass.push(line.slice(7));
    else if (line.startsWith("[FAIL] ")) fail.push(line.slice(7));
  }
  const timedOut = r.error && r.error.code === "ETIMEDOUT";
  return {
    stdout,
    stderr: r.stderr || "",
    status: r.status,
    signal: r.signal,
    timedOut: Boolean(timedOut),
    clean: !timedOut && r.signal === null && r.status !== null,
    pass,
    fail,
  };
}

function runDescription(res) {
  if (res.timedOut) return `timed out after ${RUN_TIMEOUT_MS / 1000}s`;
  if (res.signal) return `killed by ${res.signal}`;
  return `exit ${res.status}`;
}

function nameMatches(passLine, name) {
  return passLine === name || passLine.startsWith(`${name} (`);
}

function evalGoal(goal, res) {
  if (res.timedOut || res.signal) return { met: false, why: runDescription(res) };
  if (goal.type === "all-pass") {
    const met = res.status === 0 && res.fail.length === 0 && res.pass.length >= goal.minPass;
    return {
      met,
      why: `${res.pass.length} pass, ${res.fail.length} fail, exit ${res.status}, need >= ${goal.minPass} pass and 0 fail`,
    };
  }
  if (goal.type === "names-pass") {
    const missing = goal.names.filter((n) => !res.pass.some((p) => nameMatches(p, n)));
    return { met: missing.length === 0, why: missing.length ? `not passing: ${missing.join(" | ")}` : "all names pass" };
  }
  if (goal.type === "output") {
    const missing = goal.includes.filter((s) => !res.stdout.includes(s));
    return { met: missing.length === 0, why: missing.length ? `output lacks: ${missing.join(" | ")}` : "all text found" };
  }
  return { met: false, why: `unknown goal type ${goal.type}` };
}

function short(text, n = 110) {
  const one = text.replace(/\s+/g, " ").trim();
  return one.length > n ? `${one.slice(0, n - 1)}…` : one;
}

// ---------------------------------------------------------------------------------------------
// Load the data module. Vite's `?raw` imports are rewritten to plain string constants, so this
// runs in Bun and in Node alike and also proves that every raw file the module names exists.
// ---------------------------------------------------------------------------------------------
async function loadModule() {
  let text = fs.readFileSync(MODULE_PATH, "utf8");
  const imported = [];
  text = text.replace(/^import\s+(\w+)\s+from\s+"([^"]+)\?raw";?\s*$/gm, (_, name, spec) => {
    const file = path.resolve(path.dirname(MODULE_PATH), spec);
    if (!fs.existsSync(file)) throw new Error(`raw import does not exist: ${spec}`);
    imported.push(path.basename(file));
    return `const ${name} = ${JSON.stringify(fs.readFileSync(file, "utf8"))};`;
  });
  if (/^import\s/m.test(text)) throw new Error("module has an import that is not a ?raw import");
  const tmp = path.join(WORK, "module.mjs");
  fs.writeFileSync(tmp, text);
  const mod = await import(pathToFileURL(tmp).href);
  return { mod, imported };
}

// ---------------------------------------------------------------------------------------------
// Structure + wording checks
// ---------------------------------------------------------------------------------------------
function sentences(text) {
  return String(text)
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
function longSentence(text) {
  return sentences(text).find((s) => s.split(/\s+/).length > MAX_WORDS);
}

function checkShape(project) {
  const scope = "module";
  const fileNames = project.files.map((f) => f.path);
  row(scope, "id/subject", project.id === "dsa2-string-transform" && project.subject === "s2_dsa2", `${project.id} / ${project.subject}`);
  row(
    scope,
    "files = raw folder",
    JSON.stringify([...fileNames].sort()) === JSON.stringify([...EXPECTED_FILES].sort()) &&
      JSON.stringify(fs.readdirSync(RAW_DIR).sort()) === JSON.stringify([...EXPECTED_FILES].sort()),
    `${fileNames.length} files`,
  );
  const kinds = new Set(["doc", "header", "source", "script"]);
  const badKind = project.files.filter((f) => !kinds.has(f.kind) || typeof f.content !== "string" || !f.content.length);
  row(scope, "file kinds/content", badKind.length === 0, badKind.map((f) => f.path).join(", "));
  const bench = project.files.find((f) => f.path === "benchmark.cpp");
  row(scope, "benchmark not runnable", bench && bench.runnable === false && Boolean(bench.note), "");
  const ro = project.files.filter((f) => f.readOnly).map((f) => f.path).sort();
  row(scope, "readOnly files", JSON.stringify(ro) === JSON.stringify(["plot.py", "results.csv"]), ro.join(", "));

  const targetIds = project.targets.map((t) => t.id);
  const targetProblems = [];
  for (const t of project.targets) {
    for (const s of t.sources) if (!fileNames.includes(s)) targetProblems.push(`${t.id}: missing ${s}`);
    if (t.sources.some((s) => project.files.find((f) => f.path === s)?.runnable === false)) targetProblems.push(`${t.id}: non-runnable source`);
    if (!Array.isArray(t.args)) targetProblems.push(`${t.id}: args`);
  }
  row(scope, "targets", targetIds.join() === "tests,demo" && targetProblems.length === 0, targetProblems.join("; ") || targetIds.join(", "));

  const ids = project.missions.map((m) => m.id);
  row(scope, "mission ids", new Set(ids).size === ids.length && ids.every((id) => /^m\d+(-[a-z0-9]+)+$/.test(id)), ids.join(", "));
  row(scope, "mission count", project.missions.length >= 6 && project.missions.length <= 8, String(project.missions.length));
  row(
    scope,
    "mission levels order",
    project.missions.every((m) => LEVELS.includes(m.level)) &&
      project.missions.map((m) => LEVELS.indexOf(m.level)).every((v, i, a) => i === 0 || a[i - 1] <= v),
    project.missions.map((m) => m.level).join(", "),
  );
}

function checkMissionShape(m, project) {
  const scope = m.id;
  const problems = [];
  for (const k of ["id", "title", "level", "brief", "target", "explain"]) if (typeof m[k] !== "string" || !m[k]) problems.push(`${k} missing`);
  if (!Array.isArray(m.steps) || m.steps.length < 2 || m.steps.length > 5) problems.push("steps must be 2-5");
  if (!Array.isArray(m.hints) || m.hints.length < 2) problems.push("need at least 2 hints");
  if (!project.targets.some((t) => t.id === m.target)) problems.push(`unknown target ${m.target}`);
  if (!Array.isArray(m.patches)) problems.push("patches must be an array");
  if (!m.goal || !GOAL_TYPES.includes(m.goal.type)) problems.push("bad goal type");
  else if (m.goal.type === "all-pass" && !(m.goal.minPass > 0)) problems.push("all-pass needs minPass");
  else if (m.goal.type === "names-pass" && !(Array.isArray(m.goal.names) && m.goal.names.length)) problems.push("names-pass needs names");
  else if (m.goal.type === "output" && !(Array.isArray(m.goal.includes) && m.goal.includes.length)) problems.push("output needs includes");
  if (m.goal?.type === "output" && project.targets.find((t) => t.id === m.target)?.id !== "demo") problems.push("output goal needs the demo target");
  if (!m.focus || !project.files.some((f) => f.path === m.focus.file) || !m.focus.find) problems.push("bad focus");
  row(scope, "shape", problems.length === 0, problems.join("; "));

  const texts = [["brief", m.brief], ["explain", m.explain], ...(m.steps || []).map((s, i) => [`step ${i + 1}`, s]), ...(m.hints || []).map((s, i) => [`hint ${i + 1}`, s])];
  const long = texts.map(([label, t]) => [label, longSentence(t)]).filter(([, s]) => s);
  row(scope, `sentences <= ${MAX_WORDS} words`, long.length === 0, long.map(([l, s]) => `${l}: ${short(s, 60)}`).join(" || "));
}

// ---------------------------------------------------------------------------------------------
// Mission checks against one set of original files
// ---------------------------------------------------------------------------------------------
function count(text, find) {
  if (!find) return 0;
  let n = 0;
  for (let i = text.indexOf(find); i >= 0; i = text.indexOf(find, i + find.length)) n++;
  return n;
}

function applyPatches(originals, patches) {
  const files = new Map(originals);
  const problems = [];
  patches.forEach((p, idx) => {
    const label = `patch ${idx + 1} (${p.file})`;
    if (!files.has(p.file)) {
      problems.push(`${label}: no such file`);
      return;
    }
    if (typeof p.find !== "string" || typeof p.replace !== "string") {
      problems.push(`${label}: find/replace must be strings`);
      return;
    }
    const inOriginal = count(originals.get(p.file), p.find);
    if (inOriginal !== 1) problems.push(`${label}: find occurs ${inOriginal}x in the original, need exactly 1`);
    const current = files.get(p.file);
    const inCurrent = count(current, p.find);
    if (inCurrent !== 1) {
      if (inOriginal === 1) problems.push(`${label}: overlaps an earlier patch`);
      return;
    }
    const at = current.indexOf(p.find);
    files.set(p.file, current.slice(0, at) + p.replace + current.slice(at + p.find.length));
  });
  return { files, problems };
}

function checkMissionBuild(m, project, originals, label) {
  const scope = label ? `${m.id} ${label}` : m.id;
  const target = project.targets.find((t) => t.id === m.target);
  if (!target) return;

  // 1. Patches apply exactly once; build the starting state.
  const { files: starter, problems } = applyPatches(originals, m.patches);
  row(scope, "patches apply once", problems.length === 0, problems.join("; ") || `${m.patches.length} patch(es)`);
  if (problems.length) return;

  // Every patch must keep the file different from the original, or the "starter" is the solution.
  if (m.patches.length) {
    const unchanged = m.patches.filter((p) => p.find === p.replace);
    row(scope, "patches change code", unchanged.length === 0, "");
  }

  const focusText = starter.get(m.focus.file) || "";
  const focusCount = count(focusText, m.focus.find);
  row(scope, "focus line unique in starter", focusCount === 1, focusCount === 1 ? short(m.focus.find, 70) : `found ${focusCount}x: ${short(m.focus.find, 70)}`);

  // 2. Original must meet the goal (mission 7 needs one extra test, handled below).
  const origBuild = build(originals, target.sources);
  if (!origBuild.ok) {
    row(scope, "original compiles", false, short(origBuild.log, 200));
    return;
  }
  const origRun = run(origBuild.exe, target.args, target.stdin);
  const origGoal = evalGoal(m.goal, origRun);
  const goal = m.goal;
  const needsExtra =
    goal.type === "all-pass" &&
    m.patches.length === 0 &&
    !origGoal.met &&
    origRun.clean &&
    origRun.fail.length === 0 &&
    origRun.pass.length === goal.minPass - 1;

  if (goal.type === "all-pass" && !needsExtra) {
    row(scope, "original suite size = minPass", origRun.pass.length === goal.minPass, `${origRun.pass.length} checks in the source, goal says ${goal.minPass}`);
  }

  if (needsExtra) {
    row(scope, "starter does NOT meet goal", true, `unmodified code: ${origRun.pass.length} pass, goal needs ${goal.minPass}`);
    checkExtraTest(m, project, originals, scope, target);
  } else {
    row(scope, "original meets goal", origGoal.met, origGoal.why);
    if (m.patches.length === 0) {
      row(scope, "no-patch mission (tour)", true, "starting state = original");
    } else {
      // 3. Starter compiles, fails cleanly, does not meet the goal.
      const sb = build(starter, target.sources);
      if (!sb.ok) {
        row(scope, "starter compiles", false, short(sb.log, 220));
        return;
      }
      row(scope, "starter compiles, no warnings", sb.warnings === 0, sb.warnings ? short(sb.log, 220) : "clean");
      const sr = run(sb.exe, target.args, target.stdin);
      row(scope, "starter runs without crash/hang", sr.clean, runDescription(sr));
      const sg = evalGoal(goal, sr);
      row(scope, "starter does NOT meet goal", !sg.met, sg.why);
      if (target.report === "pass-fail") row(scope, "starter shows [FAIL] lines", sr.fail.length > 0, `${sr.pass.length} pass / ${sr.fail.length} fail`);
      // A learner who finishes the TODO but leaves a starter safety net in place must still pass.
      const nets = m.patches.filter((p) => /safety net/i.test(p.replace));
      if (nets.length) {
        const { files: withNet } = applyPatches(originals, nets);
        const nb = build(withNet, target.sources);
        if (nb.ok) {
          const nr = run(nb.exe, target.args, target.stdin);
          const ng = evalGoal(goal, nr);
          row(scope, "solved + safety net kept meets goal", ng.met, ng.why);
        } else {
          row(scope, "solved + safety net kept compiles", false, short(nb.log, 200));
        }
      }
      const first = sr.fail[0] ? `[FAIL] ${sr.fail[0]}` : short(sr.stdout.split("\n").filter(Boolean).slice(-2).join(" | "));
      row(scope, "starter failure", "skip", `${sr.pass.length} pass / ${sr.fail.length} fail; first: ${short(first, 100)}`);
    }
  }

  // 4. Extra claims made in the mission text.
  if (m.id === "m2-read-the-demo") {
    const b = build(originals, target.sources);
    const r = run(b.exe, ["cat", "cut", "1", "1", "1"]);
    row(scope, "args 1 1 1 drop cost to 1", r.stdout.includes("Your costs (1,1,1): cost 1"), "Your costs (1,1,1): cost 1");
  }
}

// Last mission: the goal needs one extra test that the learner writes. Prove it with the example from the hints.
function checkExtraTest(m, project, originals, scope, target) {
  const hintCall = (m.hints.join(" ").match(/testPair\([^;]*\);/) || [])[0];
  row(scope, "hint has a ready example call", Boolean(hintCall), hintCall ? short(hintCall, 90) : "no testPair(...); in the hints");
  const call = hintCall || 'testPair("flaw", "lawn", 1, 1, 1, 2, "");';
  const marker = 'cout << passed << " passed, "';
  const text = originals.get(m.focus.file);
  if (count(text, marker) !== 1) {
    row(scope, "extra test insertion point", false, `marker occurs ${count(text, marker)}x in ${m.focus.file}`);
    return;
  }
  const insert = (expr) => {
    const files = new Map(originals);
    files.set(m.focus.file, text.replace(marker, () => `${expr}\n    ${marker}`));
    return files;
  };
  const good = build(insert(call), target.sources);
  if (!good.ok) {
    row(scope, "original + 1 extra call compiles", false, short(good.log, 220));
    return;
  }
  const gr = run(good.exe, target.args, target.stdin);
  const gg = evalGoal(m.goal, gr);
  row(scope, "original + your call meets goal", gg.met, gg.why);

  // A wrong hand-worked cost must NOT count, otherwise the goal can be gamed.
  const wrongCall = call.replace(/,\s*(\d+)\s*,\s*("[^"]*")\s*\);$/, (_, n, path) => `, ${Number(n) + 1}, ${path});`);
  const bad = build(insert(wrongCall), target.sources);
  if (bad.ok) {
    const br = run(bad.exe, target.args, target.stdin);
    const bg = evalGoal(m.goal, br);
    row(scope, "wrong expected cost does NOT meet goal", !bg.met && br.fail.length === 1, bg.why);
  } else {
    row(scope, "wrong-cost copy compiles", false, short(bad.log, 160));
  }
}

function checkMissions(project, originals, label) {
  for (const m of project.missions) {
    if (!label) checkMissionShape(m, project);
    checkMissionBuild(m, project, originals, label);
  }
}

// ---------------------------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------------------------
function readDir(dir) {
  const map = new Map();
  for (const f of EXPECTED_FILES) {
    const p = path.join(dir, f);
    if (fs.existsSync(p)) map.set(f, appCopy(fs.readFileSync(p, "utf8")));
  }
  return map;
}

async function main() {
  if (!CXX) {
    row("env", "C++ compiler", false, "neither clang++ nor g++ found (set CXX=...)");
    return finish();
  }
  row("env", "C++ compiler", true, `${CXX} ${FLAGS.join(" ")}`);

  let project;
  try {
    const { mod, imported } = await loadModule();
    project = mod.DSA2_PROJECT;
    row("module", "imports cleanly", true, `${imported.length} raw imports`);
    row("module", "exports DSA2_PROJECT + default", Boolean(project) && mod.default === project, "");
    row("module", `all ${EXPECTED_FILES.length} raw files imported`, EXPECTED_FILES.every((f) => imported.includes(f)), imported.join(", "));
  } catch (err) {
    row("module", "imports cleanly", false, short(String(err && err.message ? err.message : err), 240));
    return finish();
  }

  checkShape(project);

  // Originals as the app will serve them: the module's own file contents.
  const originals = new Map(project.files.map((f) => [f.path, f.content]));

  // The raw copies must equal the source folder, or the mission patches may be stale.
  let drifted = false;
  if (fs.existsSync(SOURCE_DIR)) {
    const source = readDir(SOURCE_DIR);
    for (const f of EXPECTED_FILES) {
      if (!source.has(f)) {
        row("sync", f, false, `missing in source folder ${SOURCE_DIR}`);
        drifted = true;
      } else if (source.get(f) !== originals.get(f)) {
        row("sync", f, false, `differs from source; re-copy without the Roll No line: sed '/Roll No:/d' "${path.join(SOURCE_DIR, f)}" > "${path.join(RAW_DIR, f)}"`);
        drifted = true;
      } else {
        row("sync", f, true, "identical to source");
      }
    }
    if (drifted) {
      row("sync", "source drift", false, "mission checks below run on the repo copies, then again on the source files");
    }
  } else {
    row("sync", "source folder", "skip", `not found: ${SOURCE_DIR}`);
  }

  // Non-runnable and script files still have to be sane.
  const syntax = spawnSync(CXX, [...FLAGS, "-fsyntax-only", "benchmark.cpp"], { cwd: prepDir(originals), encoding: "utf8" });
  row("module", "benchmark.cpp compiles (syntax only)", syntax.status === 0, syntax.status === 0 ? "" : short(`${syntax.stderr}`, 200));
  const py = spawnSync("python3", ["-c", "import ast,sys; ast.parse(open(sys.argv[1]).read())", path.join(prepDir(originals), "plot.py")], { encoding: "utf8" });
  row("module", "plot.py parses", py.status === 0, py.status === 0 ? "" : short(py.stderr, 200));

  checkMissions(project, originals, "");

  if (drifted) {
    const source = readDir(SOURCE_DIR);
    if (source.size === EXPECTED_FILES.length) checkMissions(project, source, "[source folder]");
  }

  return finish();
}

let prepared = null;
function prepDir(files) {
  if (prepared) return prepared;
  prepared = path.join(WORK, "all-files");
  fs.mkdirSync(prepared, { recursive: true });
  for (const [p, t] of files) fs.writeFileSync(path.join(prepared, p), t);
  return prepared;
}

function finish() {
  const w = (k) => Math.max(...rows.map((r) => String(r[k]).length), k.length);
  const scopeW = w("scope");
  const checkW = w("check");
  const pad = (s, n) => String(s).padEnd(n);
  console.log(`${pad("SCOPE", scopeW)}  ${pad("CHECK", checkW)}  STATUS  DETAIL`);
  console.log(`${"-".repeat(scopeW)}  ${"-".repeat(checkW)}  ------  ------`);
  for (const r of rows) {
    console.log(`${pad(r.scope, scopeW)}  ${pad(r.check, checkW)}  ${pad(r.status, 6)}  ${r.detail}`);
  }
  const bad = failures();
  const passed = rows.filter((r) => r.status === "PASS").length;
  console.log("");
  console.log(`${passed} passed, ${bad.length} failed, ${rows.filter((r) => r.status === "SKIP").length} info/skipped`);
  if (bad.length) {
    console.log("FAILED:");
    for (const r of bad) console.log(`  - ${r.scope} / ${r.check}: ${r.detail}`);
    process.exitCode = 1;
  } else {
    console.log("OK: every mission starter fails its goal and the original code passes it.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 2;
});
