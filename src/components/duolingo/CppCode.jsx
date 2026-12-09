import React from "react";

const CPP_KEYWORDS = new Set([
  "auto", "bool", "break", "case", "char", "class", "const", "constexpr",
  "continue", "default", "delete", "do", "double", "else", "enum", "false",
  "float", "for", "if", "inline", "int", "long", "namespace", "new",
  "nullptr", "private", "public", "return", "short", "signed", "sizeof",
  "static", "struct", "switch", "template", "this", "true", "typedef",
  "typename", "unsigned", "using", "void", "while",
  "def", "import", "from", "as", "in", "is", "not", "and", "or",
  "elif", "None", "True", "False", "lambda", "with", "yield", "try", "except",
  "raise", "pass", "Role", "Context", "Task", "Constraints", "Format",
]);

const CPP_STL_TYPES = new Set([
  "vector", "string", "unordered_map", "unordered_set", "map", "set",
  "multiset", "priority_queue", "stack", "queue", "deque", "pair", "tuple",
  "array", "bitset", "list", "std", "size_t", "ListNode", "TreeNode",
  "Node", "greater", "less", "sort", "reverse", "swap", "min", "max",
  "abs", "push_back", "emplace_back", "pop_back", "push", "pop", "top",
  "front", "back", "empty", "size", "begin", "end", "find", "count",
  "insert", "erase", "INT_MAX", "INT_MIN", "LLONG_MAX", "numeric_limits",
  "np", "numpy", "pd", "pandas", "plt", "sklearn", "Pipeline",
  "LinearRegression", "LogisticRegression", "KMeans", "PCA",
  "RandomForestClassifier", "DecisionTreeClassifier", "KNeighborsClassifier",
  "MLPClassifier", "StandardScaler", "MinMaxScaler", "SimpleImputer",
  "OneHotEncoder", "train_test_split", "cross_val_score", "accuracy_score",
  "f1_score", "mean_squared_error", "confusion_matrix", "fit", "predict",
  "transform", "fit_transform", "joblib", "pickle", "dump", "load", "print", "len", "range",
]);

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#\s*(?:include|define|pragma|ifndef|ifdef|endif|if|elif|else|undef)\b(?:\s*<[^>\n]+>|\s*"[^"\n]*")?|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?[uUlLfF]*)\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

function highlightSegments(text) {
  const out = [];
  let last = 0;
  TOKEN_RE.lastIndex = 0;
  let m;
  let idx = 0;
  while ((m = TOKEN_RE.exec(text)) !== null) {
    if (m.index > last) {
      out.push(
        <span key={idx++} className="text-[#a1a1a6]">
          {text.slice(last, m.index)}
        </span>
      );
    }
    const tok = m[0];
    let cls = "text-[#ededed]";
    if (tok.startsWith("//") || tok.startsWith("/*")) {
      cls = "text-[#85858b]";
    } else if (tok.startsWith("#")) {
      cls = /^#\s*(?:include|define|pragma|ifndef|ifdef|endif|if|elif|else|undef)\b/.test(tok)
        ? "text-[#f47c54] font-medium"
        : "text-[#85858b]";
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      cls = "text-[#4cc38a]";
    } else if (/^\d/.test(tok)) {
      cls = "text-[#e5a93b] font-medium";
    } else if (CPP_KEYWORDS.has(tok)) {
      cls = "text-[#f06438] font-medium";
    } else if (CPP_STL_TYPES.has(tok)) {
      cls = "text-[#60a5fa] font-medium";
    }
    out.push(
      <span key={idx++} className={cls}>
        {tok}
      </span>
    );
    last = TOKEN_RE.lastIndex;
  }
  if (last < text.length) {
    out.push(
      <span key={idx++} className="text-[#a1a1a6]">
        {text.slice(last)}
      </span>
    );
  }
  return out;
}

/**
 * Single-line C++17 / Python / Prompt syntax highlighter for live trace panels and checkpoints.
 */
export function CppLine({ code = "", className = "" }) {
  return <span className={`font-mono text-[#ededed] ${className}`}>{highlightSegments(code)}</span>;
}

/**
 * Multi-line C++17 / Python / Prompt code viewer with tabular line indices and Vermilion trace highlight.
 */
export function CppBlock({ code = "", lines, activeLine = -1, showLineNumbers = true, className = "" }) {
  const arr = Array.isArray(lines) ? lines : String(code).split("\n");
  return (
    <div
      className={`rounded-xl bg-[#141415] border border-white/[0.1] text-[#ededed] p-4 font-mono text-xs overflow-x-auto space-y-1 ${className}`}
    >
      {arr.map((line, idx) => {
        const active = idx === activeLine;
        return (
          <div
            key={idx}
            className={`flex items-start gap-3 rounded-md px-2 py-1 transition-colors ${
              active
                ? "bg-[#f06438]/15 border-l-2 border-[#f06438]"
                : "border-l-2 border-transparent"
            }`}
          >
            {showLineNumbers && (
              <span className="text-[11px] text-[#85858b] w-5 shrink-0 text-right select-none tabular-nums">
                {idx + 1}
              </span>
            )}
            <span className="whitespace-pre leading-relaxed">
              {line.length ? highlightSegments(line) : " "}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Detects primary C++17 STL containers & patterns used in a snippet for quiet code tags.
 */
export function detectCppStlTags(cpp = "") {
  const checks = [
    ["vector", /\bvector\s*</],
    ["unordered_map", /\bunordered_map\s*</],
    ["unordered_set", /\bunordered_set\s*</],
    ["priority_queue", /\bpriority_queue\s*</],
    ["stack", /\bstack\s*</],
    ["queue", /\bqueue\s*</],
    ["deque", /\bdeque\s*</],
    ["ListNode*", /\bListNode\s*\*/],
    ["TreeNode*", /\bTreeNode\s*\*/],
    ["std::sort", /\bsort\s*\(/],
    ["pair", /\bpair\s*</],
  ];
  const found = [];
  for (const [label, re] of checks) {
    if (re.test(cpp)) found.push(label);
    if (found.length >= 4) break;
  }
  if (!found.length) found.push("C++17");
  return found;
}

// *italic* only when the asterisks hug a word and are not part of math like `i * n` or a*b.
const ITALIC_RE = /(^|[^*\w])\*([^*\s](?:[^*]*[^*\s])?)\*(?![*\w])/g;

function withItalics(str, keyBase) {
  const out = [];
  let last = 0;
  let m;
  ITALIC_RE.lastIndex = 0;
  while ((m = ITALIC_RE.exec(str))) {
    const start = m.index + m[1].length;
    out.push(str.slice(last, start));
    out.push(<em key={`${keyBase}-${start}`}>{m[2]}</em>);
    last = ITALIC_RE.lastIndex;
  }
  out.push(str.slice(last));
  return out;
}

/**
 * Prose renderer for curriculum text: `code` spans become monospace chips, **bold** spans
 * become <strong> and *italic* spans become <em>. Stray ** markers (e.g. around a code span) are dropped.
 */
export function RichText({ text = "" }) {
  if (text === null || text === undefined) return null;
  const parts = String(text).split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.length >= 2 && part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={i}
              className="rounded border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-1 py-px font-mono text-[0.86em] text-[var(--text-main)] break-words"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        const bits = part.split(/(\*\*[^*]+\*\*)/g);
        return (
          <React.Fragment key={i}>
            {bits.map((b, j) =>
              b.length > 4 && b.startsWith("**") && b.endsWith("**") ? (
                <strong key={j} className="font-semibold text-[var(--text-main)]">
                  {b.slice(2, -2)}
                </strong>
              ) : (
                <React.Fragment key={j}>{withItalics(b.replace(/\*\*/g, ""), `${i}-${j}`)}</React.Fragment>
              )
            )}
          </React.Fragment>
        );
      })}
    </>
  );
}

/**
 * Renders prose with inline `backtick` segments styled as crisp monospace chips.
 */
export function InlineCodeText({ text = "" }) {
  const parts = String(text).split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length >= 2 ? (
          <code
            key={i}
            className="rounded border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--text-main)]"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}
