// Reads a Python traceback (the text on stderr) and finds where it points in the project files.
// Pure and free of browser APIs, so scripts/check-project-missions.mjs imports it too.

const FRAME_RE = /File "([^"]+)", line (\d+)/g;

/**
 * @param {string} stderr  text Python wrote to stderr
 * @param {string[]} projectFiles  paths that belong to the project, e.g. ["main.py"]
 * @returns {{ hasError: boolean, file: string|null, line: number|null, message: string, diagnostics: object[] }}
 *   `line` is the innermost frame inside a project file (the line that actually raised).
 */
export function parsePythonTraceback(stderr = "", projectFiles = ["main.py"]) {
  const text = String(stderr || "");
  const known = new Set(projectFiles);
  let file = null;
  let line = null;
  for (const m of text.matchAll(FRAME_RE)) {
    const name = m[1].split("/").pop();
    if (known.has(m[1]) || known.has(name)) {
      file = known.has(m[1]) ? m[1] : name;
      line = Number(m[2]);
    }
  }
  const lines = text.split("\n").map((l) => l.trimEnd()).filter(Boolean);
  const hasError =
    /Traceback \(most recent call last\)/.test(text) || /^\w*(SyntaxError|IndentationError|TabError)\b/m.test(text);
  const message = hasError ? lines[lines.length - 1] || "Error" : "";
  const diagnostics =
    hasError && file && line ? [{ file, line, severity: "error", message }] : [];
  return { hasError, file, line, message, diagnostics };
}
