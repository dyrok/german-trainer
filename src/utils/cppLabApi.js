/**
 * C++17 Rust Judge & Simulation API client + persistent draft helpers.
 */

const URL_OVERRIDE_KEY = "algolingo_cpp_lab_url";
const DRAFTS_KEY = "algolingo_cpp_drafts_v1";

export function normalizeBaseUrl(raw) {
  return String(raw || "").trim().replace(/\/+$/, "");
}

export function getCppLabBaseUrl() {
  try {
    const custom = window.localStorage.getItem(URL_OVERRIDE_KEY);
    if (custom && custom.trim()) return normalizeBaseUrl(custom);
  } catch {}
  const envUrl = typeof import.meta !== "undefined" ? import.meta.env?.VITE_CPP_LAB_API_URL : "";
  return normalizeBaseUrl(envUrl || "");
}

export function setCppLabBaseUrl(url) {
  const clean = normalizeBaseUrl(url);
  try {
    if (!clean) window.localStorage.removeItem(URL_OVERRIDE_KEY);
    else window.localStorage.setItem(URL_OVERRIDE_KEY, clean);
  } catch {}
  return clean;
}

function buildEndpoint(path) {
  const base = getCppLabBaseUrl();
  if (!base) return path; // e.g. /api/cpp/run proxied in Vite dev or same-origin reverse proxy
  if (base.endsWith("/api/cpp") && path.startsWith("/api/cpp")) {
    return base + path.slice("/api/cpp".length);
  }
  return base + path;
}

export async function checkCppLabHealth(timeoutMs = 3500) {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetch(buildEndpoint("/api/cpp/health"), {
      method: "GET",
      signal: ctrl?.signal,
    });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = await res.json();
    return { ok: !!data?.ok, ...data };
  } catch (err) {
    return {
      ok: false,
      error: err?.name === "AbortError" ? "Connection timed out" : err?.message || "Server unreachable",
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function runCppCode({ code, stdin = "", simulate = true }) {
  try {
    const res = await fetch(buildEndpoint("/api/cpp/run"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, stdin, simulate }),
    });
    if (!res.ok) {
      return {
        ok: false,
        compileOk: false,
        networkError: true,
        stderr: `Judge HTTP ${res.status}`,
        diagnostics: clientSyntaxPrecheck(code),
        traceEvents: [],
      };
    }
    return await res.json();
  } catch (err) {
    return {
      ok: false,
      compileOk: false,
      networkError: true,
      stderr: err?.message || "Cannot reach Rust C++ Judge backend.",
      diagnostics: clientSyntaxPrecheck(code),
      traceEvents: [],
    };
  }
}

export async function judgeCppProblem({ problemId, code, mode = "run", harness, tests }) {
  try {
    const res = await fetch(buildEndpoint("/api/cpp/judge"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ problemId, code, mode, harness, tests }),
    });
    if (!res.ok) {
      return {
        ok: false,
        verdict: "Offline",
        networkError: true,
        rawError: `Judge HTTP ${res.status}`,
        cases: [],
        diagnostics: clientSyntaxPrecheck(code),
        traceEvents: [],
      };
    }
    return await res.json();
  } catch (err) {
    return {
      ok: false,
      verdict: "Offline",
      networkError: true,
      rawError: err?.message || "Cannot reach Rust C++ Judge backend.",
      cases: [],
      diagnostics: clientSyntaxPrecheck(code),
      traceEvents: [],
    };
  }
}

/**
 * Compiles and runs a small multi-file project (separate translation units) on the judge.
 * files: [{ path, content }] (headers + the sources to build), sources: [".cpp" names to compile].
 */
export async function runCppProject({ files, sources, args = [], stdin = "", program = "./prog", signal }) {
  try {
    const res = await fetch(buildEndpoint("/api/cpp/project"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ files, sources, args, stdin, program }),
      signal,
    });
    if (!res.ok) {
      return { ok: false, compileOk: false, networkError: true, stderr: `Judge HTTP ${res.status}`, stdout: "", diagnostics: [] };
    }
    return await res.json();
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    return {
      ok: false,
      compileOk: false,
      networkError: true,
      stderr: err?.message || "Cannot reach the C++ judge.",
      stdout: "",
      diagnostics: [],
    };
  }
}

/** Lightweight brace/parenthesis sanity pre-check when offline. */
export function clientSyntaxPrecheck(code) {
  const diags = [];
  const stack = [];
  const pairs = { ")": "(", "}": "{", "]": "[" };
  const lines = String(code || "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let inStr = false;
    let quote = "";
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (!inStr && ch === "/" && line[j + 1] === "/") break;
      if (inStr) {
        if (ch === "\\") { j++; continue; }
        if (ch === quote) inStr = false;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inStr = true;
        quote = ch;
      } else if (ch === "(" || ch === "{" || ch === "[") {
        stack.push({ ch, line: i + 1, col: j + 1 });
      } else if (ch === ")" || ch === "}" || ch === "]") {
        const top = stack[stack.length - 1];
        if (!top || top.ch !== pairs[ch]) {
          diags.push({
            line: i + 1,
            col: j + 1,
            severity: "warning",
            message: `Unmatched '${ch}' (offline pre-check).`,
            tip: "Balance brackets before submitting to the C++ compiler.",
          });
        } else {
          stack.pop();
        }
      }
    }
  }
  if (stack.length) {
    const last = stack[stack.length - 1];
    diags.push({
      line: last.line,
      col: last.col,
      severity: "warning",
      message: `Unclosed '${last.ch}' opened on line ${last.line} (offline pre-check).`,
      tip: "Add the matching closing bracket.",
    });
  }
  return diags;
}

function readDraftStore() {
  try {
    const raw = window.localStorage.getItem(DRAFTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function loadCodeDraft(key, fallback = "") {
  const store = readDraftStore();
  return typeof store[key] === "string" ? store[key] : fallback;
}

export function saveCodeDraft(key, code) {
  try {
    const store = readDraftStore();
    store[key] = code;
    window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(store));
  } catch {}
}

export function clearCodeDraft(key) {
  try {
    const store = readDraftStore();
    delete store[key];
    window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(store));
  } catch {}
}
