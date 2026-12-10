#!/usr/bin/env bun
// Validates the Case #148 Python project workspace data without a browser or a server.
//
//   bun scripts/check-project-missions.mjs
//
// What it proves:
//   1. src/data/projects/dsa2StringTransformProject.js imports cleanly and has the right shape.
//   2. The app copies in src/data/projects/dsa2-string-transform/ match the source folder
//      (ignoring any "Roll No:" line, which the app copies never carry).
//   3. For every mission: each patch `find` occurs exactly once, the starter parses, the starter
//      does NOT meet the goal and fails cleanly (a Python traceback, no hang, no stray crash),
//      and the original code does meet it. The stretch mission is proven with a ready example.
//   4. Wording limits: sentences of 22 words or fewer, 2-5 steps, at least 2 hints.
//   5. The benchmark target really runs (only when matplotlib is installed locally).
// Everything runs with `python3 -I` in a temp copy, never in the project or source folder.
// Set DSA2_WORK_DIR to choose where the temp copies go. Override the interpreter with PYTHON=...
// Exits non-zero on any failure.
//
// The browser runs the same main.py with Pyodide (see src/utils/pyodideRunner.js). This script checks
// the logic with local Python. The Pyodide path itself is covered by the Playwright check.
//
// If the source folder changed, the sync rows fail, and the same mission checks are repeated
// against the source files so you can see whether the missions still hold after you re-copy.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parsePythonTraceback } from "../src/utils/pythonTraceback.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RAW_DIR = path.join(ROOT, "src/data/projects/dsa2-string-transform");
const MODULE_PATH = path.join(ROOT, "src/data/projects/dsa2StringTransformProject.js");
const SOURCE_DIR =
  process.env.DSA2_SOURCE_DIR ||
  "/Users/ns/code/final-sem3-sprint2/dsa-ii-min-cost-string-transform/src";
const TEXT_FILES = ["main.py", "results.csv"];
const BINARY_FILES = ["runtime.png"];
const EXPECTED_FILES = [...TEXT_FILES, ...BINARY_FILES];
// The public app copies drop the header line with the student's name and roll number.
const appCopy = (text) => text.split("\n").filter((line) => !line.includes("Roll No:")).join("\n");
const PY = process.env.PYTHON || "python3";
const RUN_TIMEOUT_MS = 20000;
const MAX_WORDS = 22;
const LEVELS = ["Warm-up", "Core", "Stretch"];
const PASS_LINE = "PASS: 12 test cases, 3 invalid costs and 1125 small comparisons";

const WORK = fs.mkdtempSync(path.join(process.env.DSA2_WORK_DIR || os.tmpdir(), "dsa2-check-"));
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
// Python runner
// ---------------------------------------------------------------------------------------------
function pythonVersion() {
  const r = spawnSync(PY, ["-I", "--version"], { encoding: "utf8" });
  return r.status === 0 ? `${r.stdout}${r.stderr}`.trim() : null;
}
const PY_VERSION = pythonVersion();

const dirCache = new Map();
// files: Map path -> text. Returns a temp folder holding exactly those files (made once per content).
function materialize(files) {
  const hash = crypto.createHash("sha1");
  for (const [p, t] of [...files].sort(([a], [b]) => a.localeCompare(b))) hash.update(`${p}\0${t}\0`);
  const key = hash.digest("hex").slice(0, 16);
  if (dirCache.has(key)) return dirCache.get(key);
  const dir = path.join(WORK, key);
  fs.mkdirSync(dir, { recursive: true });
  for (const [p, t] of files) fs.writeFileSync(path.join(dir, p), t);
  dirCache.set(key, dir);
  return dir;
}

const runCache = new Map();
function run(files, args, { timeoutMs = RUN_TIMEOUT_MS } = {}) {
  const dir = materialize(files);
  const key = `${dir}\0${args.join("\u0001")}`;
  if (runCache.has(key)) return runCache.get(key);
  // A fresh copy per run, because --benchmark writes results.csv and runtime.png next to main.py.
  const runDir = fs.mkdtempSync(path.join(WORK, "run-"));
  for (const f of fs.readdirSync(dir)) fs.copyFileSync(path.join(dir, f), path.join(runDir, f));
  const r = spawnSync(PY, ["-I", "main.py", ...args], {
    cwd: runDir,
    encoding: "utf8",
    timeout: timeoutMs,
    maxBuffer: 32 * 1024 * 1024,
    env: { PATH: process.env.PATH, MPLCONFIGDIR: path.join(WORK, "mpl"), MPLBACKEND: "Agg" },
  });
  const stdout = r.stdout || "";
  const stderr = r.stderr || "";
  const timedOut = Boolean(r.error && r.error.code === "ETIMEDOUT");
  const tb = parsePythonTraceback(stderr, ["main.py"]);
  const result = {
    stdout,
    stderr,
    status: r.status,
    signal: r.signal,
    timedOut,
    clean: !timedOut && r.signal === null && r.status !== null,
    tb,
    errorType: tb.hasError ? tb.message.split(":")[0] : "",
    runDir,
  };
  runCache.set(key, result);
  return result;
}

function runDescription(res) {
  if (res.timedOut) return `timed out after ${RUN_TIMEOUT_MS / 1000}s`;
  if (res.signal) return `killed by ${res.signal}`;
  return `exit ${res.status}${res.errorType ? ` (${res.errorType})` : ""}`;
}

// Same rule as evaluateGoal in ProjectWorkspace.jsx: exit code 0 and every text present.
function evalGoal(goal, res) {
  if (res.timedOut || res.signal) return { met: false, why: runDescription(res) };
  if (goal.type === "output") {
    const missing = goal.includes.filter((s) => !res.stdout.includes(s));
    const met = res.status === 0 && missing.length === 0;
    return {
      met,
      why: met ? "all text found, exit 0" : missing.length ? `output lacks: ${missing.join(" | ")} (${runDescription(res)})` : runDescription(res),
    };
  }
  return { met: false, why: `unsupported goal type ${goal.type}` };
}

function short(text, n = 110) {
  const one = String(text).replace(/\s+/g, " ").trim();
  return one.length > n ? `${one.slice(0, n - 1)}…` : one;
}

function parses(text) {
  const dir = materialize(new Map([["main.py", text]]));
  const r = spawnSync(
    PY,
    ["-I", "-W", "error", "-c", "import pathlib, sys; compile(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'), 'main.py', 'exec')", path.join(dir, "main.py")],
    { encoding: "utf8" },
  );
  return { ok: r.status === 0, log: short(`${r.stderr}`.split("\n").filter(Boolean).slice(-1).join(" "), 200) };
}

// ---------------------------------------------------------------------------------------------
// Load the data module. Vite's `?raw` and `?url` imports are rewritten to plain string constants,
// so this runs in Bun and in Node alike and also proves that every file the module names exists.
// ---------------------------------------------------------------------------------------------
async function loadModule() {
  let text = fs.readFileSync(MODULE_PATH, "utf8");
  const imported = [];
  text = text.replace(/^import\s+(\w+)\s+from\s+"([^"]+)\?(raw|url)";?\s*$/gm, (_, name, spec, kind) => {
    const file = path.resolve(path.dirname(MODULE_PATH), spec);
    if (!fs.existsSync(file)) throw new Error(`import does not exist: ${spec}`);
    imported.push(path.basename(file));
    return kind === "raw"
      ? `const ${name} = ${JSON.stringify(fs.readFileSync(file, "utf8"))};`
      : `const ${name} = ${JSON.stringify(`/assets/${path.basename(file)}`)};`;
  });
  if (/^import\s/m.test(text)) throw new Error("module has an import that is not a ?raw or ?url import");
  const tmp = path.join(WORK, "module.mjs");
  fs.writeFileSync(tmp, text);
  const mod = await import(pathToFileURL(tmp).href);
  return { mod, imported, source: text };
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

function checkShape(project, moduleSource) {
  const scope = "module";
  const fileNames = project.files.map((f) => f.path);
  row(scope, "id/subject", project.id === "dsa2-string-transform" && project.subject === "s2_dsa2", `${project.id} / ${project.subject}`);
  row(scope, "runtime = python, storageVersion >= 3", project.runtime === "python" && project.storageVersion >= 3, `${project.runtime} / v${project.storageVersion}`);
  row(
    scope,
    "files = raw folder",
    JSON.stringify([...fileNames].sort()) === JSON.stringify([...EXPECTED_FILES].sort()) &&
      JSON.stringify(fs.readdirSync(RAW_DIR).sort()) === JSON.stringify([...EXPECTED_FILES].sort()),
    `${fileNames.join(", ")}`,
  );
  const kinds = { "main.py": "source", "results.csv": "doc", "runtime.png": "image" };
  const badKind = project.files.filter(
    (f) => f.kind !== kinds[f.path] || (f.kind === "image" ? typeof f.src !== "string" || !f.src : typeof f.content !== "string" || !f.content.length),
  );
  row(scope, "file kinds/content", badKind.length === 0, badKind.map((f) => f.path).join(", "));
  const ro = project.files.filter((f) => f.readOnly).map((f) => f.path).sort();
  row(scope, "readOnly files", JSON.stringify(ro) === JSON.stringify(["results.csv", "runtime.png"]), ro.join(", "));
  const main = project.files.find((f) => f.path === "main.py");
  row(scope, "no Roll No line in app copy", !project.files.some((f) => typeof f.content === "string" && f.content.includes("Roll No:")), "");
  row(scope, "no C++ wording left in the data", !/\.cpp\b|C\+\+|\bg\+\+|\[PASS\]|\[FAIL\]/.test(moduleSource), "");

  const targetProblems = [];
  const targetIds = project.targets.map((t) => t.id);
  for (const t of project.targets) {
    if (t.entry !== "main.py" || !fileNames.includes(t.entry)) targetProblems.push(`${t.id}: entry`);
    if (!Array.isArray(t.args)) targetProblems.push(`${t.id}: args`);
    if (t.command !== "python3 main.py") targetProblems.push(`${t.id}: command`);
    if (!(t.timeoutMs >= 5000)) targetProblems.push(`${t.id}: timeoutMs`);
  }
  row(scope, "targets", targetIds.join() === "tests,demo,benchmark" && targetProblems.length === 0, targetProblems.join("; ") || targetIds.join(", "));
  const byId = Object.fromEntries(project.targets.map((t) => [t.id, t]));
  row(scope, "tests target = --test", JSON.stringify(byId.tests?.args) === JSON.stringify(["--test"]), "");
  row(scope, "demo target = cat cut 1 1 5, editable", JSON.stringify(byId.demo?.args) === JSON.stringify(["cat", "cut", "1", "1", "5"]) && byId.demo?.editableArgs === true, "");
  row(scope, "benchmark target loads matplotlib", JSON.stringify(byId.benchmark?.args) === JSON.stringify(["--benchmark"]) && JSON.stringify(byId.benchmark?.packages) === JSON.stringify(["matplotlib"]), "");
  void main;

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
  if (!m.goal || m.goal.type !== "output") problems.push("goal must be an output goal");
  else if (!(Array.isArray(m.goal.includes) && m.goal.includes.length)) problems.push("output needs includes");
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

// Code the mission text quotes must exist in the real code, or the hint would mislead.
const QUOTED_CODE = {
  "m3-fill-table": ["dp[i][0] = i * delete", "dp[0][j] = j * ins"],
  "m4-traceback": ['edits.append(("insert", "", b[j - 1]))', "i, j = m, n", "edits.reverse()"],
  "m5-two-rows": ["cur = [i * delete] + [0] * len(b)", "return prev[-1]", "prev = cur"],
  "m6-write-the-checker": ["return None, None", "pos == len(a)"],
  "m7-cost-swap": ["a, b = b, a"],
};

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

  const quoted = QUOTED_CODE[m.id] || [];
  if (quoted.length) {
    const missingQuote = quoted.filter((q) => !originals.get("main.py").includes(q));
    row(scope, "code quoted in the text exists in main.py", missingQuote.length === 0, missingQuote.join(" | ") || `${quoted.length} snippet(s)`);
  }

  // 2. Original must meet the goal, except the stretch mission, whose goal needs one extra test.
  const origRun = run(originals, target.args);
  const origGoal = evalGoal(m.goal, origRun);
  const stretch = m.level === "Stretch";

  if (stretch) {
    row(scope, "unmodified code does NOT meet goal", !origGoal.met && origRun.clean, origGoal.why);
    checkExtraTest(m, originals, scope, target);
  } else {
    row(scope, "original meets goal", origGoal.met, origGoal.why);
    if (m.patches.length === 0) {
      row(scope, "no-patch mission (tour)", true, "starting state = original");
    } else {
      // 3. Starter parses, fails cleanly, does not meet the goal.
      const pr = parses(starter.get("main.py"));
      row(scope, "starter parses, no warnings", pr.ok, pr.ok ? "clean" : pr.log);
      if (!pr.ok) return;
      const sr = run(starter, target.args);
      row(scope, "starter runs without hang", sr.clean, runDescription(sr));
      const sg = evalGoal(m.goal, sr);
      row(scope, "starter does NOT meet goal", !sg.met, sg.why);
      if (target.id === "tests") {
        row(scope, "starter fails with a clean AssertionError", sr.errorType === "AssertionError" && sr.status === 1, `${runDescription(sr)}; ${short(sr.tb.message, 80)}`);
      }
      row(
        scope,
        "traceback points at a main.py line (editor can highlight it)",
        sr.tb.diagnostics.length === 1 && sr.tb.line > 0 && sr.tb.line <= starter.get("main.py").split("\n").length,
        sr.tb.diagnostics.length ? `main.py:${sr.tb.line}` : "no frame found",
      );
      // A learner who finishes the TODO but leaves a starter safety net in place must still pass.
      const nets = m.patches.filter((p) => /safety net/i.test(p.replace));
      if (nets.length) {
        const { files: withNet } = applyPatches(originals, nets);
        const nr = run(withNet, target.args);
        const ng = evalGoal(m.goal, nr);
        row(scope, "solved + safety net kept meets goal", ng.met, ng.why);
      }
      row(scope, "starter failure", "skip", `${runDescription(sr)}; ${short(sr.tb.message || sr.stdout.split("\n").filter(Boolean).slice(-1)[0] || "", 100)}`);
    }
  }

  // 4. Extra claims made in the mission text.
  if (m.id === "m1-tour") {
    row(scope, "original prints the full PASS line", origRun.stdout.includes(PASS_LINE), short(origRun.stdout.trim(), 100));
  }
  if (m.id === "m2-read-the-demo") {
    const unit = run(originals, ["cat", "cut", "1", "1", "1"]);
    row(scope, "args 1 1 1 drop the weighted cost to 1", unit.stdout.includes("Weighted costs : 1"), "Weighted costs : 1");
    row(scope, "four steps under Weighted costs : 2", /Weighted costs : 2\n(  \w+ '.*' -> '.*'\n){4}  Replay: PASS/.test(origRun.stdout), "");
    row(scope, "hint claim: delete a then insert u", /delete 'a' -> ''\n {2}insert '' -> 'u'/.test(origRun.stdout), "");
  }
  if (m.id === "m7-cost-swap") {
    const demoArgs = ["a", "ab", "2", "5", "3"];
    const good = run(originals, demoArgs);
    const bad = run(starter, demoArgs);
    row(scope, "demo a ab 2 5 3: original two-row cost = weighted cost", /Weighted costs : 2/.test(good.stdout) && /Two-row weighted cost: 2/.test(good.stdout), "2 and 2");
    row(scope, "demo a ab 2 5 3: bug shows a different two-row cost", /Weighted costs : 2/.test(bad.stdout) && /Two-row weighted cost: 5/.test(bad.stdout), "2 vs 5");
  }
}

// Stretch mission: the goal needs one extra case that the learner writes. Prove it with the hint's example.
function checkExtraTest(m, originals, scope, target) {
  const hintCall = (m.hints.join(" ").match(/\("[^"]*", "[^"]*", \d+, \d+, \d+, \d+\),/) || [])[0];
  row(scope, "hint has a ready example tuple", Boolean(hintCall), hintCall ? short(hintCall, 90) : "no (a, b, ins, delete, sub, expected), in the hints");
  const call = hintCall || '("flaw", "lawn", 1, 1, 1, 2),';
  const text = originals.get(m.focus.file);
  const marker = m.focus.find;
  if (count(text, marker) !== 1) {
    row(scope, "extra case insertion point", false, `marker occurs ${count(text, marker)}x in ${m.focus.file}`);
    return;
  }
  const insert = (tuple) => {
    const files = new Map(originals);
    files.set(m.focus.file, text.replace(marker, () => `${marker}\n        ${tuple}`));
    return files;
  };
  const good = run(insert(call), target.args);
  const gg = evalGoal(m.goal, good);
  row(scope, "original + your case meets goal", gg.met, gg.why);

  // A wrong hand-worked cost must NOT count, otherwise the goal can be gamed.
  const wrongCall = call.replace(/(\d+)\),$/, (_, n) => `${Number(n) + 1}),`);
  const bad = run(insert(wrongCall), target.args);
  const bg = evalGoal(m.goal, bad);
  row(scope, "wrong expected cost does NOT meet goal", !bg.met && bad.errorType === "AssertionError", `${bg.why}`);
}

function checkMissions(project, originals, label) {
  for (const m of project.missions) {
    if (!label) checkMissionShape(m, project);
    checkMissionBuild(m, project, originals, label);
  }
}

// ---------------------------------------------------------------------------------------------
// Benchmark target: the real run, when matplotlib exists locally
// ---------------------------------------------------------------------------------------------
function checkBenchmark(originals) {
  const probe = spawnSync(PY, ["-I", "-c", "import matplotlib"], { encoding: "utf8" });
  if (probe.status !== 0) {
    row("benchmark", "python3 main.py --benchmark", "skip", "matplotlib is not installed locally");
    return;
  }
  const r = run(originals, ["--benchmark"], { timeoutMs: 120000 });
  row("benchmark", "runs and exits 0", r.status === 0, runDescription(r));
  row("benchmark", "prints the Wrote line", r.stdout.includes("Wrote results.csv and runtime.png in"), short(r.stdout.trim().split("\n").slice(-1)[0] || "", 100));
  const csvPath = path.join(r.runDir, "results.csv");
  const pngPath = path.join(r.runDir, "runtime.png");
  const lines = fs.existsSync(csvPath) ? fs.readFileSync(csvPath, "utf8").trim().split("\n") : [];
  const body = lines.slice(1);
  row("benchmark", "writes results.csv with 20 PASS rows", body.length === 20 && body.every((l) => l.trim().endsWith(",PASS")), `${body.length} rows`);
  const png = fs.existsSync(pngPath) ? fs.readFileSync(pngPath) : Buffer.alloc(0);
  row("benchmark", "writes a PNG", png.length > 1000 && png.subarray(1, 4).toString() === "PNG", `${png.length} bytes`);
}

// ---------------------------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------------------------
function readDir(dir) {
  const map = new Map();
  for (const f of TEXT_FILES) {
    const p = path.join(dir, f);
    if (fs.existsSync(p)) map.set(f, appCopy(fs.readFileSync(p, "utf8")));
  }
  return map;
}

const sha = (buf) => crypto.createHash("sha1").update(buf).digest("hex").slice(0, 12);

async function main() {
  if (!PY_VERSION) {
    row("env", "python3", false, `${PY} not found (set PYTHON=...)`);
    return finish();
  }
  row("env", "python3", true, `${PY_VERSION} (run with -I)`);

  let project;
  let moduleSource = "";
  try {
    const { mod, imported, source } = await loadModule();
    moduleSource = source;
    project = mod.DSA2_PROJECT;
    row("module", "imports cleanly", true, `${imported.length} raw/url imports`);
    row("module", "exports DSA2_PROJECT + default", Boolean(project) && mod.default === project, "");
    row("module", `all ${EXPECTED_FILES.length} files imported`, EXPECTED_FILES.every((f) => imported.includes(f)), imported.join(", "));
  } catch (err) {
    row("module", "imports cleanly", false, short(String(err && err.message ? err.message : err), 240));
    return finish();
  }

  checkShape(project, moduleSource);

  // Originals as the app will serve them: the module's own text files.
  const originals = new Map(project.files.filter((f) => typeof f.content === "string").map((f) => [f.path, f.content]));

  // The app copies must equal the source folder, or the mission patches may be stale.
  let drifted = false;
  if (fs.existsSync(SOURCE_DIR)) {
    const source = readDir(SOURCE_DIR);
    for (const f of TEXT_FILES) {
      if (!source.has(f)) {
        row("sync", f, false, `missing in source folder ${SOURCE_DIR}`);
        drifted = true;
      } else if (source.get(f) !== originals.get(f)) {
        row("sync", f, false, `differs from source; re-copy without the Roll No line: sed '/Roll No:/d' "${path.join(SOURCE_DIR, f)}" > "${path.join(RAW_DIR, f)}"`);
        drifted = true;
      } else {
        row("sync", f, true, "identical to source (Roll No lines ignored)");
      }
    }
    for (const f of BINARY_FILES) {
      const src = path.join(SOURCE_DIR, f);
      const app = path.join(RAW_DIR, f);
      if (!fs.existsSync(src)) {
        row("sync", f, false, `missing in source folder ${SOURCE_DIR}`);
        drifted = true;
      } else if (!fs.existsSync(app) || sha(fs.readFileSync(src)) !== sha(fs.readFileSync(app))) {
        row("sync", f, false, `differs from source; re-copy: cp "${src}" "${app}"`);
        drifted = true;
      } else {
        row("sync", f, true, "identical to source");
      }
    }
    if (drifted) row("sync", "source drift", false, "mission checks below run on the app copies, then again on the source files");
  } else {
    row("sync", "source folder", "skip", `not found: ${SOURCE_DIR}`);
  }

  const mainParse = parses(originals.get("main.py"));
  row("module", "main.py compiles with warnings as errors", mainParse.ok, mainParse.log);

  checkMissions(project, originals, "");
  checkBenchmark(originals);

  if (drifted) {
    const source = readDir(SOURCE_DIR);
    if (source.size === TEXT_FILES.length) checkMissions(project, source, "[source folder]");
  }

  return finish();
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
