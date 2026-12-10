import React, { useEffect, useRef } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, Decoration } from "@codemirror/view";
import { EditorState, StateField, StateEffect } from "@codemirror/state";
import { cpp } from "@codemirror/lang-cpp";
import { python } from "@codemirror/lang-python";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { HighlightStyle, syntaxHighlighting, bracketMatching, indentUnit } from "@codemirror/language";
import { tags } from "@lezer/highlight";

const setHighlightsEffect = StateEffect.define();

const lineHighlightField = StateField.define({
  create() {
    return Decoration.none;
  },
  update(decos, tr) {
    for (const e of tr.effects) {
      if (e.is(setHighlightsEffect)) {
        const { activeLine, errorLines, doc } = e.value;
        const ranges = [];
        const addLine = (ln, cls) => {
          if (!ln || ln < 1 || ln > doc.lines) return;
          const line = doc.line(ln);
          ranges.push(Decoration.line({ attributes: { class: cls } }).range(line.from));
        };
        if (Array.isArray(errorLines)) {
          const uniq = [...new Set(errorLines)];
          for (const ln of uniq) {
            if (ln !== activeLine) addLine(ln, "cm-lab-error-line");
          }
        }
        if (activeLine) addLine(activeLine, "cm-lab-active-line");
        ranges.sort((a, b) => a.from - b.from);
        return Decoration.set(ranges, true);
      }
    }
    return decos.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

const draftingDarkTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#141415",
      color: "#ededed",
      fontSize: "13px",
      fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
      fontVariantLigatures: "none", // show == and -> as typed, not as one joined glyph
    },
    ".cm-content": {
      caretColor: "#f06438",
      padding: "12px 0",
      lineHeight: "1.6",
    },
    ".cm-scroller": {
      overflow: "auto",
      fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
    },
    ".cm-gutters": {
      backgroundColor: "#111113",
      color: "#6d6d74",
      borderRight: "1px solid rgba(237, 237, 237, 0.08)",
      minWidth: "40px",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "rgba(255,255,255,0.05)",
      color: "#ededed",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(255,255,255,0.03)",
    },
    "&.cm-focused .cm-selectionBackground, ::selection": {
      backgroundColor: "rgba(240, 100, 56, 0.25)",
    },
    ".cm-selectionBackground": {
      backgroundColor: "rgba(240, 100, 56, 0.18)",
    },
    ".cm-cursor": {
      borderLeftColor: "#f06438",
      borderLeftWidth: "2px",
    },
    ".cm-matchingBracket": {
      backgroundColor: "rgba(96, 165, 250, 0.22)",
      outline: "1px solid rgba(96, 165, 250, 0.45)",
    },
    ".cm-lab-active-line": {
      backgroundColor: "rgba(240, 100, 56, 0.18) !important",
      borderLeft: "3px solid #f06438",
    },
    ".cm-lab-error-line": {
      backgroundColor: "rgba(229, 72, 77, 0.18) !important",
      borderLeft: "3px solid #e5484d",
    },
  },
  { dark: true }
);

const draftingHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword], color: "#f06438", fontWeight: "500" },
  { tag: [tags.typeName, tags.standard(tags.typeName), tags.className, tags.namespace], color: "#60a5fa", fontWeight: "500" },
  { tag: [tags.string, tags.character], color: "#4cc38a" },
  { tag: [tags.number, tags.bool, tags.null], color: "#e5a93b", fontWeight: "500" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "#76767e", fontStyle: "italic" },
  { tag: [tags.meta, tags.processingInstruction], color: "#f47c54" },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: "#ededed" },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: "#a1a1a6" },
]);

const PROBE_SNIPPETS = [
  { label: "TRACE", insert: `TRACE(i);` },
  { label: "SIM_ARRAY", insert: `SIM_ARRAY("arr", nums, {i}, "step");` },
  { label: "SIM_PTRS", insert: `SIM_PTRS("arr", nums, {{"L", l}, {"R", r}}, {l, r}, "window");` },
];

export const CppCodeEditor = React.memo(function CppCodeEditor({
  value = "",
  onChange,
  onRun,
  onSubmit,
  onReset,
  activeLine = null,
  diagnostics = [],
  height = "340px",
  readOnly = false,
  showProbes = false,
  label = "solution.cpp",
  focusLine = null,
  language = "cpp", // "cpp" | "python"
  languageLabel = "",
}) {
  const hostRef = useRef(null);
  const viewRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  const onSubmitRef = useRef(onSubmit);
  const lastPropValueRef = useRef(value);

  onChangeRef.current = onChange;
  onRunRef.current = onRun;
  onSubmitRef.current = onSubmit;

  useEffect(() => {
    if (!hostRef.current) return;

    const customKeys = keymap.of([
      {
        key: "Mod-Enter",
        run: () => {
          onRunRef.current && onRunRef.current();
          return true;
        },
      },
      {
        key: "Mod-Shift-Enter",
        run: () => {
          onSubmitRef.current && onSubmitRef.current();
          return true;
        },
      },
      indentWithTab,
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        bracketMatching(),
        indentUnit.of("    "),
        language === "python" ? python() : cpp(),
        syntaxHighlighting(draftingHighlight),
        draftingDarkTheme,
        lineHighlightField,
        EditorState.readOnly.of(readOnly),
        customKeys,
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of((upd) => {
          if (upd.docChanged) {
            const next = upd.state.doc.toString();
            lastPropValueRef.current = next;
            onChangeRef.current && onChangeRef.current(next);
          }
        }),
        EditorView.theme({
          "&": { height },
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height, readOnly, language]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    if (value !== lastPropValueRef.current && value !== view.state.doc.toString()) {
      lastPropValueRef.current = value;
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const errorLines = (diagnostics || [])
      .filter((d) => d.severity === "error" && typeof d.line === "number")
      .map((d) => d.line);
    view.dispatch({
      effects: setHighlightsEffect.of({
        activeLine,
        errorLines,
        doc: view.state.doc,
      }),
    });
  }, [activeLine, diagnostics, value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || !focusLine || focusLine < 1 || focusLine > view.state.doc.lines) return;
    const line = view.state.doc.line(focusLine);
    view.dispatch({
      selection: { anchor: line.from },
      effects: EditorView.scrollIntoView(line.from, { y: "center" }),
    });
    view.focus();
  }, [focusLine]);

  const insertSnippet = (snippet) => {
    const view = viewRef.current;
    if (!view || readOnly) return;
    const sel = view.state.selection.main;
    view.dispatch({
      changes: { from: sel.from, to: sel.to, insert: snippet },
      selection: { anchor: sel.from + snippet.length },
    });
    view.focus();
  };

  return (
    <div className="rounded-xl overflow-hidden border border-white/[0.12] bg-[#141415]">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#111113] border-b border-white/[0.08] text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-block w-2 h-2 rounded-full bg-[#f06438] shrink-0" />
          <span className="font-mono text-[#ededed] font-medium truncate">{label}</span>
          <span className="font-mono text-[11px] text-[#85858b] hidden sm:inline">
            {languageLabel || (language === "python" ? "Python 3" : "C++17 · STL")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {showProbes && !readOnly && (
            <>
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-mono text-[#85858b] mr-1">
                <Sparkles size={12} strokeWidth={1.5} className="text-[#f06438]" /> Probes:
              </span>
              {PROBE_SNIPPETS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => insertSnippet(s.insert)}
                  className="rounded-md border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.1] px-2 py-0.5 font-mono text-[11px] text-[#a1a1a6] hover:text-[#ededed] transition-colors"
                >
                  +{s.label}
                </button>
              ))}
            </>
          )}
          {onReset && !readOnly && (
            <button
              type="button"
              onClick={onReset}
              title="Reset to starter code"
              className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.1] px-2 py-0.5 text-[11px] text-[#a1a1a6] hover:text-[#ededed] transition-colors"
            >
              <RotateCcw size={11} strokeWidth={1.5} /> Reset
            </button>
          )}
        </div>
      </div>

      <div ref={hostRef} className="w-full" />
    </div>
  );
});

export default CppCodeEditor;
