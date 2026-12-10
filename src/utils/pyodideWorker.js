/* Dedicated module worker that runs Python for the project workspace.
   The page keeps working while a slow run is going, and the page can stop a run by
   terminating this worker (see pyodideRunner.js).

   Pyodide itself is fetched from the CDN the first time a run needs it, never at page load.
   Messages in:  { type: "run", id, base, files, entry, args, packages, workdir }
   Messages out: { type: "ready" } | { type: "status", id, phase, detail? }
                 | { type: "result", id, exitCode, stdout, stderr, runtimeMs, outputs }
                 | { type: "error", id, phase, message } */

const RUNNER_SOURCE = String.raw`
import io, linecache, os, sys, traceback

def algolingo_run(workdir, entry, argv):
    out, err = io.StringIO(), io.StringIO()
    saved_io, saved_argv = (sys.stdout, sys.stderr), sys.argv
    saved_path, saved_cwd, saved_mods = list(sys.path), os.getcwd(), set(sys.modules)
    sys.stdout, sys.stderr = out, err
    sys.argv = [entry] + list(argv)
    os.chdir(workdir)
    sys.path.insert(0, workdir)
    linecache.clearcache()
    code = 0
    try:
        with open(entry, encoding="utf-8") as f:
            source = f.read()
        compiled = compile(source, entry, "exec")
        scope = {"__name__": "__main__", "__file__": os.path.join(workdir, entry), "__builtins__": __builtins__}
        exec(compiled, scope)
    except SystemExit as e:
        if e.code is None:
            code = 0
        elif isinstance(e.code, int):
            code = e.code
        else:
            err.write(str(e.code) + "\n")
            code = 1
    except BaseException as e:
        code = 1
        tb = e.__traceback__
        if tb is not None and tb.tb_frame.f_code.co_name == "algolingo_run":
            tb = tb.tb_next
        traceback.print_exception(type(e), e, tb, file=err)
    finally:
        sys.stdout, sys.stderr = saved_io
        sys.argv = saved_argv
        sys.path[:] = saved_path
        os.chdir(saved_cwd)
        for name in set(sys.modules) - saved_mods:
            if str(getattr(sys.modules.get(name), "__file__", "") or "").startswith(workdir):
                sys.modules.pop(name, None)  # forget modules the learner's files defined
    return [code, out.getvalue()[:400000], err.getvalue()[:100000]]

def algolingo_reset(workdir):
    import shutil
    shutil.rmtree(workdir, ignore_errors=True)
    os.makedirs(workdir, exist_ok=True)
`;

let pyodide = null;
let loading = null;

function post(message) {
  self.postMessage(message);
}

function ensurePyodide(base, id) {
  if (pyodide) return Promise.resolve(pyodide);
  if (!loading) {
    loading = (async () => {
      post({ type: "status", id, phase: "core" });
      // Pyodide 314 ships its worker build as an ES module only (pyodide.js refuses classic workers).
      const { loadPyodide } = await import(/* @vite-ignore */ base + "pyodide.mjs");
      const py = await loadPyodide({ indexURL: base });
      py.runPython(RUNNER_SOURCE);
      pyodide = py;
      post({ type: "ready" });
      return py;
    })();
    loading.catch(() => {
      loading = null;
    });
  }
  return loading;
}

function safePath(path) {
  if (typeof path !== "string" || !path || path.startsWith("/") || path.split("/").includes("..")) {
    throw new Error(`Refusing to write ${JSON.stringify(path)}`);
  }
  return path;
}

function snapshot(py, dir) {
  const seen = new Map();
  const walk = (folder) => {
    for (const name of py.FS.readdir(folder)) {
      if (name === "." || name === "..") continue;
      const full = folder + "/" + name;
      const st = py.FS.stat(full);
      if (py.FS.isDir(st.mode)) walk(full);
      else seen.set(full, `${st.size}:${st.mtime.getTime()}`);
    }
  };
  walk(dir);
  return seen;
}

function toBase64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

const MIME = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", svg: "image/svg+xml" };

function collectOutputs(py, dir, before) {
  const outputs = [];
  for (const [full, stamp] of snapshot(py, dir)) {
    if (before.get(full) === stamp) continue;
    const path = full.slice(dir.length + 1);
    const ext = path.split(".").pop().toLowerCase();
    const bytes = py.FS.readFile(full);
    if (bytes.length > 2_000_000) continue;
    if (MIME[ext]) outputs.push({ path, dataUrl: `data:${MIME[ext]};base64,${toBase64(bytes)}` });
    else outputs.push({ path, text: new TextDecoder().decode(bytes) });
  }
  return outputs;
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (!msg || msg.type !== "run") return;
  const { id } = msg;
  let phase = "core";
  try {
    const py = await ensurePyodide(msg.base, id);
    if (msg.packages && msg.packages.length) {
      phase = "packages";
      post({ type: "status", id, phase: "packages", detail: msg.packages.join(", ") });
      await py.loadPackage(msg.packages);
    }
    phase = "running";
    const dir = msg.workdir;
    py.globals.get("algolingo_reset")(dir);
    for (const file of msg.files) {
      const full = dir + "/" + safePath(file.path);
      const folder = full.slice(0, full.lastIndexOf("/"));
      py.FS.mkdirTree(folder);
      py.FS.writeFile(full, file.content);
    }
    const before = snapshot(py, dir);
    post({ type: "status", id, phase: "running" });
    const started = performance.now();
    const proxy = py.globals.get("algolingo_run")(dir, msg.entry, msg.args || []);
    const [exitCode, stdout, stderr] = proxy.toJs();
    proxy.destroy();
    const runtimeMs = Math.round(performance.now() - started);
    post({ type: "result", id, exitCode, stdout, stderr, runtimeMs, outputs: collectOutputs(py, dir, before) });
  } catch (err) {
    post({ type: "error", id, phase, message: String((err && err.message) || err) });
  }
};
