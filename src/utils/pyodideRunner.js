import { parsePythonTraceback } from "./pythonTraceback.js";

/* Runs a Python project in the browser with Pyodide (CPython compiled to WebAssembly).

   - Pyodide is NOT bundled. It is loaded from the official jsDelivr CDN inside a Web Worker,
     and only when a run first needs it (never when the page loads).
   - The worker is reused between runs, so only the first run waits for the download.
   - Stop (or the per-run timeout) terminates the worker. That is the only way to interrupt
     Python without SharedArrayBuffer, and it always works, even inside an endless loop.
     The next run simply starts a fresh worker (the CDN files come from the browser cache). */

export const PYODIDE_VERSION = "314.0.8"; // Python 3.14.2, current stable on npm / jsDelivr (checked 2026-12-11)
export const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
export const PYODIDE_CORE_MB = 6; // pyodide.asm.wasm (3.4 MB compressed) + python_stdlib.zip (2.5 MB)
export const PACKAGE_MB = { matplotlib: 13 }; // matplotlib + numpy + pillow + fonttools + friends, on top of the core
const WORKDIR = "/home/pyodide/project";
const LOAD_TIMEOUT_MS = 180000;

let worker = null;
let warm = false;
let active = null; // { id, resolve, onStatus, timeoutMs, timer, loadTimer, startedAt }
let nextId = 1;

function finish(result) {
  const run = active;
  if (!run) return;
  active = null;
  clearTimeout(run.timer);
  clearTimeout(run.loadTimer);
  run.resolve(result);
}

function killWorker() {
  if (worker) {
    worker.onmessage = null;
    worker.onerror = null;
    worker.terminate();
  }
  worker = null;
  warm = false;
}

function withDiagnostics(result, files) {
  const tb = parsePythonTraceback(result.stderr, files);
  return { ...result, runtime: "python", compileOk: true, diagnostics: tb.diagnostics };
}

function handleMessage(event) {
  const msg = event.data;
  if (!msg) return;
  if (msg.type === "ready") {
    warm = true;
    return;
  }
  if (!active || msg.id !== active.id) return;
  if (msg.type === "status") {
    if (msg.phase === "running") {
      clearTimeout(active.loadTimer);
      const run = active;
      run.startedAt = Date.now();
      run.timer = setTimeout(() => stopRun("timeout"), run.timeoutMs);
    }
    active.onStatus?.({ phase: msg.phase, detail: msg.detail, startedAt: active.startedAt });
    return;
  }
  if (msg.type === "result") {
    const files = active.files;
    finish(
      withDiagnostics(
        {
          ok: msg.exitCode === 0,
          exitCode: msg.exitCode,
          stdout: msg.stdout,
          stderr: msg.stderr,
          runtimeMs: msg.runtimeMs,
          outputs: msg.outputs || [],
        },
        files
      )
    );
    return;
  }
  if (msg.type === "error") {
    const loadFailed = msg.phase === "core" || msg.phase === "packages";
    if (loadFailed) killWorker();
    finish({
      ok: false,
      runtime: "python",
      compileOk: true,
      networkError: loadFailed,
      exitCode: null,
      stdout: "",
      stderr: loadFailed
        ? `Could not download ${msg.phase === "packages" ? "the Python packages" : "Python"} from cdn.jsdelivr.net (${msg.message}).`
        : msg.message,
      diagnostics: [],
      outputs: [],
    });
  }
}

function stopRun(reason) {
  const run = active;
  if (!run) return;
  const seconds = run.startedAt ? Math.round((Date.now() - run.startedAt) / 1000) : 0;
  killWorker();
  if (reason === "load") {
    finish({
      ok: false,
      runtime: "python",
      compileOk: true,
      networkError: true,
      exitCode: null,
      stdout: "",
      stderr: "Python took longer than 3 minutes to download. Check your connection and try again.",
      diagnostics: [],
      outputs: [],
    });
    return;
  }
  finish({
    ok: false,
    runtime: "python",
    compileOk: true,
    exitCode: null,
    stdout: "",
    stderr:
      reason === "timeout"
        ? `Stopped after ${seconds} s: the run took longer than ${Math.round(run.timeoutMs / 1000)} s. Look for an endless loop or a very slow call.`
        : `Stopped after ${seconds} s. Python restarts on the next run.`,
    timedOut: reason === "timeout",
    stopped: reason !== "timeout",
    diagnostics: [],
    outputs: [],
  });
}

function spawnWorker() {
  worker = new Worker(new URL("./pyodideWorker.js", import.meta.url), { type: "module" });
  worker.onmessage = handleMessage;
  worker.onerror = (event) => {
    const message = event?.message || "the Python worker crashed";
    killWorker();
    finish({
      ok: false,
      runtime: "python",
      compileOk: true,
      networkError: true,
      exitCode: null,
      stdout: "",
      stderr: `The Python worker could not start (${message}).`,
      diagnostics: [],
      outputs: [],
    });
  };
}

/**
 * Runs `entry` from `files` as __main__ with sys.argv = [entry, ...args].
 * Resolves (never rejects) with { ok, exitCode, stdout, stderr, runtimeMs, outputs, diagnostics, ... }.
 * `files` is [{ path, content }] with text content only. `onStatus({ phase, detail })` reports
 * "core" (downloading Python), "packages" (downloading e.g. matplotlib) and "running".
 */
export function runPythonProject({ files, entry = "main.py", args = [], packages = [], timeoutMs = 20000, onStatus }) {
  if (active) return Promise.resolve({ ok: false, runtime: "python", compileOk: true, exitCode: null, stdout: "", stderr: "A run is already in progress.", diagnostics: [], outputs: [] });
  return new Promise((resolve) => {
    const id = nextId++;
    active = {
      id,
      resolve,
      onStatus,
      timeoutMs,
      timer: null,
      startedAt: null,
      files: files.map((f) => f.path),
      loadTimer: setTimeout(() => stopRun("load"), LOAD_TIMEOUT_MS),
    };
    try {
      if (!worker) spawnWorker();
      if (warm && !packages.length) onStatus?.({ phase: "starting" });
      worker.postMessage({ type: "run", id, base: PYODIDE_BASE, files, entry, args, packages, workdir: WORKDIR });
    } catch (err) {
      killWorker();
      finish({
        ok: false,
        runtime: "python",
        compileOk: true,
        networkError: true,
        exitCode: null,
        stdout: "",
        stderr: `Could not start Python in this browser (${err?.message || err}).`,
        diagnostics: [],
        outputs: [],
      });
    }
  });
}

/** Stops the run in progress (if any). The worker is discarded; the next run starts a new one. */
export function stopPython() {
  stopRun("stopped");
}

/** Frees the Python worker and its memory, for example when the workspace closes. */
export function disposePython() {
  if (active) stopRun("stopped");
  killWorker();
}

export function isPythonRunning() {
  return Boolean(active);
}

export function isPythonWarm() {
  return warm;
}
