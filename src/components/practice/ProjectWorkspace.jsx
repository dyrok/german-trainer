import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Play,
  FileCode2,
  FileText,
  TerminalSquare,
  RotateCcw,
  Lock,
  CheckCircle2,
  Circle,
  Lightbulb,
  ChevronRight,
  FolderOpen,
  Target,
  Loader2,
  AlertTriangle,
  MessageCircle,
  Eye,
  EyeOff,
  Square,
  Image as ImageIcon,
} from "lucide-react";
import CppCodeEditor from "./CppCodeEditor.jsx";
import { AppleSegmentedControl } from "../duolingo/ApplePrimitives.jsx";
import { runCppProject } from "../../utils/cppLabApi.js";
import {
  runPythonProject,
  stopPython,
  disposePython,
  PYODIDE_CORE_MB,
  PACKAGE_MB,
} from "../../utils/pyodideRunner.js";
import { PROJECT_LOADERS } from "../../data/projects/index.js";

/* ──────────────────────────────────────────────────────────────────────────
   Project workspace: the whole case-study codebase in one window.
   Learners browse every file, edit any of them, run a target, read the real
   test output, and clear missions that blank or break parts of the code.
   Two runtimes: "cpp" projects compile on the judge (POST /api/cpp/project);
   "python" projects run in the browser with Pyodide inside a Web Worker, so
   the Stop button can end even an endless loop.
   ────────────────────────────────────────────────────────────────────────── */

const LEVEL_TONE = {
  "Warm-up": "text-[var(--text-secondary)] border-[var(--border-soft)]",
  Core: "text-[var(--accent-primary-ink)] border-[var(--accent-primary)]/40",
  Stretch: "text-[#b45309] border-[#f59e0b]/40",
};

// Projects bump `storageVersion` when their files change, so edits saved for old code never load.
function storageKey(project, suffix) {
  const version = project.storageVersion ? `_v${project.storageVersion}` : "";
  return `algolingo_ws_${project.id}${version}_${suffix}`;
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the workspace still works for this visit */
  }
}

/** Original files with the mission's patches applied (each `find` must occur exactly once). */
export function buildMissionFiles(project, mission) {
  const files = {};
  for (const f of project.files) files[f.path] = f.content;
  for (const patch of mission?.patches || []) {
    const src = files[patch.file];
    const at = typeof src === "string" ? src.indexOf(patch.find) : -1;
    if (at < 0 || src.indexOf(patch.find, at + 1) >= 0) {
      console.warn(`[workspace] patch for ${patch.file} in ${mission.id} does not apply cleanly`);
      continue;
    }
    files[patch.file] = src.slice(0, at) + patch.replace + src.slice(at + patch.find.length);
  }
  return files;
}

/** Splits test-suite stdout into [PASS] / [FAIL] names. */
export function parseTestOutput(stdout = "") {
  const pass = [];
  const fail = [];
  for (const line of String(stdout).split("\n")) {
    if (line.startsWith("[PASS] ")) pass.push(line.slice(7).trim());
    else if (line.startsWith("[FAIL] ")) fail.push(line.slice(7).trim());
  }
  return { pass, fail };
}

/** Same rule as scripts/check-project-missions.mjs: exit 0 plus the goal's output (C++: no [FAIL], enough [PASS]). */
export function evaluateGoal(goal, result) {
  if (!result) return { met: false, reason: "Not run yet" };
  if (result.networkError) return { met: false, reason: result.runtime === "python" ? "Python did not load" : "Judge unreachable" };
  if (result.stopped) return { met: false, reason: "Stopped" };
  if (!result.compileOk) return { met: false, reason: "Build failed" };
  if (result.timedOut) return { met: false, reason: "Time limit exceeded" };
  const { pass, fail } = parseTestOutput(result.stdout);
  switch (goal?.type) {
    case "all-pass": {
      const need = goal.minPass || 1;
      const met = result.exitCode === 0 && fail.length === 0 && pass.length >= need;
      return { met, reason: met ? "" : `${pass.length} passed, ${fail.length} failed (need ${need} and 0 failed)` };
    }
    case "names-pass": {
      const missing = (goal.names || []).filter((n) => !pass.some((p) => p === n || p.startsWith(n)));
      const met = result.exitCode === 0 && fail.length === 0 && missing.length === 0;
      return { met, reason: met ? "" : missing.length ? `Still failing: ${missing[0]}` : `${fail.length} failed` };
    }
    case "output": {
      const missing = (goal.includes || []).filter((t) => !String(result.stdout).includes(t));
      const met = result.exitCode === 0 && missing.length === 0;
      // A Python run that crashed names the error and the line, which beats "output is missing".
      const crash = result.runtime === "python" ? (result.diagnostics || []).find((d) => d.severity === "error") : null;
      const reason = crash
        ? `${crash.message} in ${crash.file} line ${crash.line}`
        : missing.length
          ? `Output is missing "${missing[0]}"`
          : `Exit code ${result.exitCode}`;
      return { met, reason: met ? "" : reason };
    }
    default:
      return { met: false, reason: "Unknown goal" };
  }
}

function lineOf(text, find) {
  if (!find || typeof text !== "string") return null;
  const at = text.indexOf(find);
  return at < 0 ? null : text.slice(0, at).split("\n").length;
}

function useIsDesktop() {
  const query = "(min-width: 1024px)";
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== "undefined" && window.matchMedia?.(query).matches);
  useEffect(() => {
    const mql = window.matchMedia?.(query);
    if (!mql) return undefined;
    const onChange = () => setIsDesktop(mql.matches);
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, []);
  return isDesktop;
}

export default function ProjectWorkspace({
  projectId,
  lesson = null,
  onExit,
  onComplete,
  onRecordComplete,
  onAskAI,
  playSfx,
}) {
  const [project, setProject] = useState(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let alive = true;
    const loader = PROJECT_LOADERS[projectId];
    if (!loader) {
      setLoadError(`Unknown project workspace: ${projectId}`);
      return undefined;
    }
    loader()
      .then((mod) => alive && setProject(mod.default || mod.DSA2_PROJECT))
      .catch((err) => alive && setLoadError(err?.message || "Could not load the project files."));
    return () => {
      alive = false;
    };
  }, [projectId]);

  if (loadError) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 p-6 text-center">
        <AlertTriangle className="text-[var(--accent-primary)]" />
        <p className="text-sm text-[var(--text-secondary)]">{loadError}</p>
        {onExit && (
          <button type="button" onClick={onExit} className="studio-keycap h-9 px-4 text-sm">
            Back
          </button>
        )}
      </div>
    );
  }
  if (!project) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center gap-2 text-sm text-[var(--text-secondary)]">
        <Loader2 size={16} className="animate-spin" /> Loading the codebase…
      </div>
    );
  }
  return (
    <WorkspaceShell
      project={project}
      lesson={lesson}
      onExit={onExit}
      onComplete={onComplete}
      onRecordComplete={onRecordComplete}
      onAskAI={onAskAI}
      playSfx={playSfx}
    />
  );
}

function WorkspaceShell({ project, lesson, onExit, onComplete, onRecordComplete, onAskAI, playSfx }) {
  const isDesktop = useIsDesktop();
  const isPython = project.runtime === "python";
  const missions = project.missions || [];
  const targets = project.targets || [];
  const fileMeta = useMemo(() => Object.fromEntries(project.files.map((f) => [f.path, f])), [project]);
  const defaultFile = (project.files.find((f) => f.kind === "source") || project.files[0])?.path;

  const [missionId, setMissionId] = useState(() => {
    const last = readJson(storageKey(project, "last"), null);
    return missions.some((m) => m.id === last) ? last : missions[0]?.id;
  });
  const mission = missions.find((m) => m.id === missionId) || missions[0];
  const starter = useMemo(() => buildMissionFiles(project, mission), [project, mission]);

  const [solved, setSolved] = useState(() => new Set(readJson(storageKey(project, "solved"), [])));
  const [files, setFiles] = useState(starter);
  const [openPath, setOpenPath] = useState(mission?.focus?.file || defaultFile);
  const [focusLine, setFocusLine] = useState(null);
  const [results, setResults] = useState({});
  const [runningTarget, setRunningTarget] = useState(null);
  const [argsText, setArgsText] = useState({});
  const [hintTier, setHintTier] = useState(0);
  const [justSolved, setJustSolved] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [pane, setPane] = useState("mission");
  const [runStatus, setRunStatus] = useState(null); // Python only: { phase, detail } while a run is in flight
  const abortRef = useRef(null);
  const recordedRef = useRef(false);
  const asideRef = useRef(null);

  // Load the saved edits whenever the mission changes.
  useEffect(() => {
    const saved = readJson(storageKey(project, `m_${mission.id}`), {});
    const next = { ...starter };
    for (const [path, content] of Object.entries(saved)) {
      if (typeof content === "string" && path in next && !fileMeta[path]?.readOnly) next[path] = content;
    }
    setFiles(next);
    setResults({});
    setHintTier(0);
    setJustSolved(false);
    setShowOriginal(false);
    const focusFile = mission.focus?.file || defaultFile;
    setOpenPath(focusFile);
    setFocusLine(lineOf(next[focusFile], mission.focus?.find));
    writeJson(storageKey(project, "last"), mission.id);
    asideRef.current?.scrollTo?.({ top: 0 });
  }, [project.id, mission, starter, fileMeta, defaultFile]);

  // Save only the files that differ from the mission starter.
  useEffect(() => {
    const timer = setTimeout(() => {
      const changed = {};
      for (const [path, content] of Object.entries(files)) {
        if (content !== starter[path]) changed[path] = content;
      }
      writeJson(storageKey(project, `m_${mission.id}`), changed);
    }, 300);
    return () => clearTimeout(timer);
  }, [files, starter, project.id, mission.id]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (isPython) disposePython(); // closing the workspace frees the Python worker
    },
    [isPython]
  );

  const target = targets.find((t) => t.id === mission.target) || targets[0];
  const goalState = evaluateGoal(mission.goal, results[mission.target]);
  const dirtyPaths = useMemo(
    () => new Set(Object.keys(files).filter((p) => files[p] !== starter[p])),
    [files, starter]
  );

  const argsFor = useCallback(
    (t) => {
      const raw = argsText[t.id];
      if (typeof raw !== "string") return t.args || [];
      return raw.split(/\s+/).filter(Boolean).slice(0, 8);
    },
    [argsText]
  );

  const markSolved = useCallback(
    (id) => {
      setSolved((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        writeJson(storageKey(project, "solved"), [...next]);
        return next;
      });
    },
    [project.id]
  );

  const run = useCallback(
    async (t) => {
      if (!t || runningTarget) return;
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setRunningTarget(t.id);
      setRunStatus(isPython ? { phase: "starting" } : null);
      playSfx && playSfx("tap");
      try {
        let res;
        if (isPython) {
          // Every text file goes into Python's virtual folder, like running `python3 main.py` in the project.
          const payload = project.files
            .filter((f) => f.kind !== "image")
            .map((f) => ({ path: f.path, content: files[f.path] ?? f.content }));
          res = await runPythonProject({
            files: payload,
            entry: t.entry || "main.py",
            args: argsFor(t),
            packages: t.packages || [],
            timeoutMs: t.timeoutMs || 20000,
            onStatus: setRunStatus,
          });
        } else {
          // Send the headers plus this target's sources only, like the real g++ command.
          const payload = project.files
            .filter((f) => f.kind === "header" || t.sources.includes(f.path))
            .map((f) => ({ path: f.path, content: files[f.path] ?? f.content }));
          const program = t.command.split(" ")[0];
          res = await runCppProject({
            files: payload,
            sources: t.sources,
            args: argsFor(t),
            stdin: t.stdin || "",
            program,
            signal: ctrl.signal,
          });
        }
        setResults((prev) => ({ ...prev, [t.id]: { ...res, at: Date.now() } }));
        if (t.id === mission.target) {
          const verdict = evaluateGoal(mission.goal, res);
          if (verdict.met) {
            const firstTime = !solved.has(mission.id);
            markSolved(mission.id);
            setJustSolved(true);
            playSfx && playSfx("correct");
            if (firstTime && mission.level !== "Warm-up" && !recordedRef.current && lesson && onRecordComplete) {
              recordedRef.current = true;
              onRecordComplete(lesson, lesson.xp || 40, 100);
            }
          } else if (!res.networkError && !res.stopped) {
            playSfx && playSfx("wrong");
          }
        }
        // C++ build errors and Python syntax errors jump to the line. A Python crash only marks it,
        // so the editor does not pull you away from the code you are writing.
        const syntaxError = isPython && /^\w*(Syntax|Indentation|Tab)Error/.test(res.diagnostics?.[0]?.message || "");
        if (!res.compileOk || syntaxError) {
          const first = (res.diagnostics || []).find((d) => d.file && d.line);
          if (first) {
            setOpenPath(first.file);
            setFocusLine(first.line);
          }
        }
        if (!isDesktop) setPane("run");
      } catch (err) {
        if (err?.name !== "AbortError") {
          setResults((prev) => ({
            ...prev,
            [t.id]: { ok: false, compileOk: false, networkError: true, stderr: err?.message || "Run failed", stdout: "" },
          }));
        }
      } finally {
        setRunningTarget(null);
        setRunStatus(null);
      }
    },
    [runningTarget, playSfx, project.files, files, argsFor, mission, solved, markSolved, lesson, onRecordComplete, isDesktop, isPython]
  );

  const stopRun = useCallback(() => {
    if (isPython) stopPython();
    else abortRef.current?.abort();
  }, [isPython]);

  const resetFile = () => {
    setFiles((prev) => ({ ...prev, [openPath]: starter[openPath] }));
  };
  const resetMission = () => {
    setFiles({ ...starter });
    setResults({});
    setJustSolved(false);
  };

  const openFile = (path, line = null) => {
    setOpenPath(path);
    setFocusLine(line);
    setShowOriginal(false);
    if (!isDesktop) setPane("code");
  };

  const askMentor = () => {
    if (!onAskAI) return;
    const res = results[mission.target];
    const failing = res ? parseTestOutput(res.stdout).fail.slice(0, 3) : [];
    const firstError = (res?.diagnostics || []).find((d) => d.severity === "error");
    const status = !res
      ? "I have not run it yet."
      : firstError
        ? `My ${isPython ? "run stops" : "build fails"} in ${firstError.file || "a file"} line ${firstError.line || "?"}: ${firstError.message}`
        : failing.length
          ? `These checks still fail: ${failing.join("; ")}.`
          : goalState.reason;
    onAskAI(
      `I'm doing the Case #148 project mission "${mission.title}": ${mission.brief}\n${status}\nGive me one small hint about ${openPath} without writing the whole fix.`
    );
  };

  const currentMeta = fileMeta[openPath] || {};
  const editorValue = showOriginal ? currentMeta.content : files[openPath] ?? "";
  const lastResult = results[mission.target] || results[targets.find((t) => results[t.id])?.id];
  const fileDiagnostics = useMemo(
    () =>
      Object.values(results)
        .flatMap((r) => r?.diagnostics || [])
        .filter((d) => d.file === openPath)
        .map((d) => ({ ...d })),
    [results, openPath]
  );
  const solvedCount = missions.filter((m) => solved.has(m.id)).length;
  const missionIndex = missions.findIndex((m) => m.id === mission.id);
  const nextMission = missions[missionIndex + 1];
  const editorHeight = isDesktop ? "min(58vh, 640px)" : "62vh";

  const missionPanel = (
    <MissionPanel
      missions={missions}
      mission={mission}
      solved={solved}
      goalState={goalState}
      justSolved={justSolved}
      hintTier={hintTier}
      setHintTier={setHintTier}
      onPickMission={(id) => setMissionId(id)}
      onNext={nextMission ? () => setMissionId(nextMission.id) : null}
      onReset={resetMission}
      onOpenFocus={() => openFile(mission.focus?.file || openPath, lineOf(files[mission.focus?.file], mission.focus?.find))}
      target={target}
    />
  );

  const filePanel = (
    <FileTree
      project={project}
      openPath={openPath}
      dirtyPaths={dirtyPaths}
      diagnostics={Object.values(results).flatMap((r) => r?.diagnostics || [])}
      onOpen={(p) => openFile(p)}
    />
  );

  const editorPanel = (
    <div className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-mono text-[var(--text-muted)] truncate">
          {project.rootLabel}/<span className="text-[var(--text-main)]">{openPath}</span>
        </span>
        {currentMeta.readOnly && (
          <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
            <Lock size={11} /> read-only
          </span>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          {!currentMeta.readOnly && files[openPath] !== currentMeta.content && (
            <button
              type="button"
              onClick={() => setShowOriginal((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-soft)] bg-[var(--bg-surface)] h-7 px-2 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-main)]"
              title="Compare with the code in the submitted project"
            >
              {showOriginal ? <EyeOff size={12} /> : <Eye size={12} />}
              {showOriginal ? "Back to my code" : "Real code"}
            </button>
          )}
        </div>
      </div>
      {currentMeta.note && (
        <p className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)]">
          {currentMeta.note}
        </p>
      )}
      {currentMeta.kind === "image" ? (
        <div className="rounded-xl border border-white/[0.12] bg-[#141415] p-3 overflow-auto" style={{ maxHeight: editorHeight }}>
          <img src={currentMeta.src} alt={`${currentMeta.path} from the benchmark`} className="mx-auto max-w-full h-auto rounded-md bg-white" />
        </div>
      ) : currentMeta.kind === "doc" || currentMeta.kind === "script" ? (
        <pre
          className={`rounded-xl border border-white/[0.12] bg-[#141415] p-4 text-[12.5px] leading-relaxed text-[#ededed] font-mono overflow-auto ${
            openPath.endsWith(".csv") ? "whitespace-pre" : "whitespace-pre-wrap"
          }`}
          style={{ maxHeight: editorHeight }}
        >
          {currentMeta.content}
        </pre>
      ) : (
        <CppCodeEditor
          key={`${mission.id}:${openPath}:${showOriginal ? "orig" : "mine"}`}
          value={editorValue}
          onChange={(next) => !showOriginal && setFiles((prev) => ({ ...prev, [openPath]: next }))}
          onRun={() => run(target)}
          onReset={!showOriginal && dirtyPaths.has(openPath) ? resetFile : undefined}
          diagnostics={showOriginal ? [] : fileDiagnostics}
          height={editorHeight}
          readOnly={showOriginal || !!currentMeta.readOnly}
          label={showOriginal ? `${openPath} (submitted version)` : openPath}
          focusLine={focusLine}
          language={isPython ? "python" : "cpp"}
          languageLabel={isPython ? "Python 3 · runs in your browser" : ""}
        />
      )}
    </div>
  );

  const runPanel = (
    <RunPanel
      targets={targets}
      missionTarget={mission.target}
      results={results}
      runningTarget={runningTarget}
      argsFor={argsFor}
      argsText={argsText}
      setArgsText={setArgsText}
      onRun={run}
      onOpenDiagnostic={(d) => d.file && openFile(d.file, d.line)}
      lastResult={lastResult}
      isPython={isPython}
      runStatus={runStatus}
      onStop={stopRun}
    />
  );

  return (
    <div className="min-h-app bg-[var(--bg-canvas)] text-[var(--text-main)] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--border-soft)] bg-[var(--bg-surface)]/95 backdrop-blur-md pt-safe">
        <div className="mx-auto max-w-[1600px] px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {onExit && (
              <button
                type="button"
                onClick={onExit}
                aria-label="Close project workspace"
                className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-main)] shrink-0"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            )}
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-[var(--text-muted)] truncate">{project.title}</div>
              <h1 className="font-studio text-sm sm:text-base font-medium truncate">
                Mission {missionIndex + 1} · {mission.title}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onAskAI && (
              <button
                type="button"
                onClick={askMentor}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] h-8 px-2.5 text-xs font-medium text-[var(--accent-primary-ink)] hover:border-[var(--accent-primary)]"
              >
                <MessageCircle size={14} strokeWidth={1.5} />
                <span className="hidden sm:inline">Ask Mentor</span>
              </button>
            )}
            <span className="studio-keycap h-7 px-2.5 text-xs font-mono" title="Missions cleared">
              {solvedCount}/{missions.length}
            </span>
            {lesson && onComplete && solvedCount > 0 && (
              <button
                type="button"
                onClick={() => onComplete(lesson, lesson.xp || 40, 100)}
                className="studio-keycap studio-keycap-accent h-8 px-3 text-xs font-medium"
              >
                Finish
              </button>
            )}
          </div>
        </div>
      </header>

      {!isDesktop && (
        <div className="border-b border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-2">
          <AppleSegmentedControl
            layoutId="workspace-mobile-pane"
            fullWidthMobile
            value={pane}
            onChange={setPane}
            items={[
              { id: "mission", label: "Mission" },
              { id: "files", label: "Files" },
              { id: "code", label: "Code" },
              { id: "run", label: "Run" },
            ]}
          />
        </div>
      )}

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-3.5 sm:px-6 py-4 pb-safe">
        {isDesktop ? (
          <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-5 items-start">
            <aside ref={asideRef} className="space-y-4 sticky top-[72px] max-h-[calc(100dvh-88px)] overflow-y-auto pr-1">
              {missionPanel}
              {filePanel}
            </aside>
            <section className="min-w-0 space-y-4">
              {editorPanel}
              {runPanel}
            </section>
          </div>
        ) : (
          <div className="space-y-4">
            {pane === "mission" && missionPanel}
            {pane === "files" && filePanel}
            {pane === "code" && (
              <>
                {editorPanel}
                {isPython && runningTarget ? (
                  <>
                    <button
                      type="button"
                      onClick={stopRun}
                      className="w-full studio-keycap h-11 text-sm font-medium inline-flex items-center justify-center gap-2 border-[#e5484d]/50 text-[#e5484d]"
                    >
                      <Square size={14} fill="currentColor" /> Stop
                    </button>
                    <RunStatusLine status={runStatus} target={targets.find((x) => x.id === runningTarget) || target} light />
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => run(target)}
                    disabled={!!runningTarget}
                    className="w-full studio-keycap studio-keycap-accent h-11 text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {runningTarget ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                    {target.label}
                  </button>
                )}
              </>
            )}
            {pane === "run" && (
              <>
                {results[mission.target] && (
                  <button
                    type="button"
                    onClick={() => setPane("mission")}
                    className={`w-full flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm ${
                      goalState.met
                        ? "border-[var(--sem-positive,#15803d)]/40 bg-[var(--sem-positive-soft,#ecfdf5)] text-[var(--sem-positive,#15803d)]"
                        : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {goalState.met ? <CheckCircle2 size={16} /> : <Target size={16} />}
                    <span className="flex-1">{goalState.met ? "Mission cleared. Tap to read why." : `Not yet: ${goalState.reason}`}</span>
                    <ChevronRight size={14} />
                  </button>
                )}
                {runPanel}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function MissionPanel({
  missions,
  mission,
  solved,
  goalState,
  justSolved,
  hintTier,
  setHintTier,
  onPickMission,
  onNext,
  onReset,
  onOpenFocus,
  target,
}) {
  const done = solved.has(mission.id);
  const goalText =
    mission.goal?.type === "all-pass"
      ? `${target?.label}: at least ${mission.goal.minPass} checks pass and none fail`
      : mission.goal?.type === "output"
        ? `${target?.label}: output shows ${mission.goal.includes.map((t) => `“${t}”`).join(" and ")}, and the run ends without an error`
        : `${target?.label}: named checks pass`;
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className={`rounded-full border px-2 py-0.5 text-[11px] font-mono ${LEVEL_TONE[mission.level] || LEVEL_TONE["Warm-up"]}`}>
            {mission.level}
          </span>
          {done && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--sem-positive,#15803d)]">
              <CheckCircle2 size={13} /> Cleared
            </span>
          )}
        </div>
        <h2 className="font-studio text-base font-medium leading-snug">{mission.title}</h2>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{mission.brief}</p>
        <ol className="space-y-1.5 text-sm">
          {mission.steps.map((s, i) => (
            <li key={i} className="flex gap-2">
              <span className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5 w-4 shrink-0">{i + 1}.</span>
              <span className="text-[var(--text-main)] leading-snug">{s}</span>
            </li>
          ))}
        </ol>
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-medium text-[var(--text-main)]">
            <Target size={13} /> Goal
          </div>
          <p className="text-[var(--text-secondary)] leading-snug">{goalText}</p>
          {!goalState.met && goalState.reason && goalState.reason !== "Not run yet" && (
            <p className="text-[var(--accent-primary-ink)] leading-snug">Last run: {goalState.reason}</p>
          )}
        </div>
        {(justSolved || (done && goalState.met)) && (
          <div className="rounded-xl border border-[var(--sem-positive,#15803d)]/40 bg-[var(--sem-positive-soft,#ecfdf5)] p-3 text-sm space-y-2">
            <div className="flex items-center gap-1.5 font-medium text-[var(--sem-positive,#15803d)]">
              <CheckCircle2 size={15} /> Mission cleared
            </div>
            <p className="text-[var(--text-main)] leading-relaxed">{mission.explain}</p>
            {onNext && (
              <button type="button" onClick={onNext} className="studio-keycap studio-keycap-accent h-8 px-3 text-xs font-medium inline-flex items-center gap-1">
                Next mission <ChevronRight size={13} />
              </button>
            )}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onOpenFocus} className="studio-keycap h-8 px-3 text-xs inline-flex items-center gap-1.5">
            <FileCode2 size={13} /> Go to the spot
          </button>
          {mission.hints?.length > 0 && hintTier < mission.hints.length && (
            <button
              type="button"
              onClick={() => setHintTier((t) => Math.min(t + 1, mission.hints.length))}
              className="studio-keycap h-8 px-3 text-xs inline-flex items-center gap-1.5"
            >
              <Lightbulb size={13} /> {hintTier === 0 ? "Hint" : "Another hint"}
            </button>
          )}
          <button type="button" onClick={onReset} className="studio-keycap h-8 px-3 text-xs inline-flex items-center gap-1.5">
            <RotateCcw size={13} /> Reset mission
          </button>
        </div>
        {hintTier > 0 && (
          <ul className="space-y-1.5">
            {mission.hints.slice(0, hintTier).map((h, i) => (
              <li key={i} className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-soft)] px-3 py-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                <span className="font-mono text-[var(--text-muted)] mr-1">Hint {i + 1}</span>
                {h}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2">
        <div className="px-2 pt-1 pb-2 text-[11px] font-mono text-[var(--text-muted)]">Missions</div>
        <ul className="space-y-0.5">
          {missions.map((m, i) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => onPickMission(m.id)}
                aria-current={m.id === mission.id ? "step" : undefined}
                className={`w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm ${
                  m.id === mission.id ? "bg-[var(--bg-canvas)] text-[var(--text-main)]" : "text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
                }`}
              >
                {solved.has(m.id) ? (
                  <CheckCircle2 size={15} className="text-[var(--sem-positive,#15803d)] shrink-0" />
                ) : (
                  <Circle size={15} className="text-[var(--text-muted)] shrink-0" />
                )}
                <span className="font-mono text-[11px] text-[var(--text-muted)] w-4">{i + 1}</span>
                <span className="truncate">{m.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function FileTree({ project, openPath, dirtyPaths, diagnostics, onOpen }) {
  const errorFiles = new Set(diagnostics.filter((d) => d.severity === "error" && d.file).map((d) => d.file));
  return (
    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-2">
      <div className="flex items-center gap-1.5 px-2 pt-1 pb-2 text-[11px] font-mono text-[var(--text-muted)] truncate">
        <FolderOpen size={13} /> {project.rootLabel}
      </div>
      <ul className="space-y-0.5">
        {project.files.map((f) => {
          const Icon = f.kind === "image" ? ImageIcon : f.kind === "doc" || f.kind === "script" ? FileText : FileCode2;
          return (
            <li key={f.path}>
              <button
                type="button"
                onClick={() => onOpen(f.path)}
                aria-current={f.path === openPath ? "page" : undefined}
                className={`w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-left font-mono text-[12.5px] ${
                  f.path === openPath ? "bg-[var(--bg-canvas)] text-[var(--text-main)]" : "text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
                }`}
              >
                <Icon size={14} className="shrink-0 text-[var(--text-muted)]" />
                <span className="truncate">{f.path}</span>
                <span className="ml-auto flex items-center gap-1">
                  {errorFiles.has(f.path) && <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]" title="Has build errors" />}
                  {dirtyPaths.has(f.path) && <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" title="Edited" />}
                  {f.readOnly && <Lock size={11} className="text-[var(--text-muted)]" />}
                  {f.runnable === false && <span className="text-[10px] text-[var(--text-muted)]">Mac</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function useElapsedSeconds(since) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!since) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [since]);
  return since ? Math.max(0, Math.floor((now - since) / 1000)) : 0;
}

/** What the Python runtime is doing: downloading, loading a package, or running (with a timer). */
function RunStatusLine({ status, target, light = false }) {
  const elapsed = useElapsedSeconds(status?.phase === "running" ? status.startedAt : null);
  let text = "Starting Python…";
  if (status?.phase === "core") text = `Loading Python (first run downloads about ${PYODIDE_CORE_MB} MB, then it is cached)…`;
  else if (status?.phase === "packages") {
    const names = String(status.detail || "").split(", ").filter(Boolean);
    const mb = names.reduce((sum, n) => sum + (PACKAGE_MB[n] || 0), 0);
    text = `Loading ${names.join(", ") || "packages"}${mb ? ` (about ${mb} MB more, first time only)` : ""}…`;
  } else if (status?.phase === "running") {
    text = `Running ${[target?.command, ...(target?.args || [])].join(" ")} · ${elapsed} s`;
  }
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-2 text-xs leading-snug ${light ? "text-[var(--text-secondary)]" : "text-[#a1a1a6]"}`}
    >
      <Loader2 size={13} className="animate-spin shrink-0 mt-0.5" />
      <span>
        {text} <span className={light ? "text-[var(--text-muted)]" : "text-[#85858b]"}>Stop ends it at any time.</span>
      </span>
    </div>
  );
}

function RunPanel({
  targets,
  missionTarget,
  results,
  runningTarget,
  argsFor,
  argsText,
  setArgsText,
  onRun,
  onOpenDiagnostic,
  lastResult,
  isPython = false,
  runStatus = null,
  onStop,
}) {
  const [activeTab, setActiveTab] = useState(missionTarget);
  useEffect(() => setActiveTab(missionTarget), [missionTarget]);
  useEffect(() => {
    if (lastResult?.at) {
      const latest = targets.reduce((best, t) => ((results[t.id]?.at || 0) > (results[best]?.at || 0) ? t.id : best), targets[0].id);
      setActiveTab(latest);
    }
  }, [lastResult?.at, results, targets]);

  const t = targets.find((x) => x.id === activeTab) || targets[0];
  const res = results[t.id];
  const { pass, fail } = parseTestOutput(res?.stdout);
  const args = argsFor(t);
  const compileLine = isPython ? "" : `g++ -std=c++17 -O1 -Wall ${t.sources.join(" ")} -o ${t.command.replace(/^\.\//, "")}`;
  const failedPython = isPython && res && (res.diagnostics || []).find((d) => d.severity === "error");
  const passedPython = isPython && res && res.exitCode === 0 && /^PASS\b/m.test(res.stdout || "");
  const images = (res?.outputs || []).filter((o) => o.dataUrl);
  const otherOutputs = (res?.outputs || []).filter((o) => !o.dataUrl).map((o) => o.path);

  return (
    <div className="rounded-2xl border border-white/[0.12] bg-[#0f0f10] text-[#ededed] overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-white/[0.08] bg-[#141415]">
        <TerminalSquare size={15} className="text-[#85858b]" />
        <div className="flex gap-1" role="tablist" aria-label="Build targets">
          {targets.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={x.id === t.id}
              onClick={() => setActiveTab(x.id)}
              className={`rounded-md px-2 py-1 text-xs font-mono ${x.id === t.id ? "bg-white/[0.1] text-white" : "text-[#a1a1a6] hover:text-white"}`}
            >
              {x.tab || x.command.replace(/^\.\/build\//, "")}
              {x.id === missionTarget && <span className="ml-1 text-[#f06438]">•</span>}
            </button>
          ))}
        </div>
        {isPython && runningTarget === t.id ? (
          <button
            type="button"
            onClick={onStop}
            className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-[#e5484d] hover:bg-[#f0585d] px-3 h-8 text-xs font-medium text-white"
          >
            <Square size={12} fill="currentColor" /> Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onRun(t)}
            disabled={!!runningTarget}
            className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-[#f06438] hover:bg-[#ff7a50] disabled:opacity-60 px-3 h-8 text-xs font-medium text-white"
          >
            {runningTarget === t.id ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {t.label}
          </button>
        )}
      </div>

      {t.editableArgs && (
        <label className="flex items-center gap-2 px-3 py-2 border-b border-white/[0.06] text-xs font-mono">
          <span className="text-[#85858b] shrink-0">{t.command}</span>
          <input
            value={argsText[t.id] ?? (t.args || []).join(" ")}
            onChange={(e) => setArgsText((prev) => ({ ...prev, [t.id]: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && onRun(t)}
            spellCheck={false}
            aria-label="Program arguments"
            className="flex-1 min-w-0 bg-transparent border-b border-white/[0.15] focus:border-[#f06438] outline-none py-0.5 text-[#ededed]"
          />
        </label>
      )}

      {t.note && <p className="px-3 py-2 border-b border-white/[0.06] text-[11px] leading-snug text-[#85858b]">{t.note}</p>}

      <div className="px-3 py-3 font-mono [font-variant-ligatures:none] text-[12.5px] leading-relaxed max-h-[46vh] overflow-auto space-y-1">
        {compileLine && <div className="text-[#85858b] break-all">$ {compileLine}</div>}
        <div className="text-[#85858b] break-all">$ {[t.command, ...args].join(" ")}</div>
        {!res && !runningTarget && (
          <div className="text-[#a1a1a6] pt-1">
            {isPython
              ? `Press ${t.label} (or ⌘/Ctrl + Enter in the editor). Python runs in your browser. The first run downloads about ${PYODIDE_CORE_MB} MB, then it is cached.`
              : `Press ${t.label} (or ⌘/Ctrl + Enter in the editor) to build and run.`}
          </div>
        )}
        {runningTarget === t.id && (
          <div className="pt-1 font-sans">
            {isPython ? <RunStatusLine status={runStatus} target={{ ...t, args }} /> : <span className="text-[#a1a1a6] font-mono">Compiling {t.sources.length} files…</span>}
          </div>
        )}
        {res && runningTarget !== t.id && (
          <div className="pt-1 space-y-1">
            {res.networkError && (
              <div className="text-[#fca5a5]">
                {isPython
                  ? `${res.stderr} Check your connection and try again.`
                  : `Could not reach the C++ judge (${res.stderr}). Check your connection and try again.`}
              </div>
            )}
            {!res.networkError && (
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#85858b]">
                {!isPython && <span>{res.compileOk ? `built in ${res.compileMs} ms` : "build failed"}</span>}
                {res.compileOk && res.runtimeMs != null && <span>ran in {res.runtimeMs} ms</span>}
                {res.compileOk && !res.stopped && !res.timedOut && <span>exit {res.exitCode ?? "—"}</span>}
                {passedPython && <span className="text-[#86efac]">PASS</span>}
                {failedPython && <span className="text-[#fca5a5]">{failedPython.message.split(":")[0]}</span>}
                {(pass.length > 0 || fail.length > 0) && (
                  <span>
                    <span className="text-[#86efac]">{pass.length} passed</span> ·{" "}
                    <span className={fail.length ? "text-[#fca5a5]" : "text-[#85858b]"}>{fail.length} failed</span>
                  </span>
                )}
              </div>
            )}
            {(res.diagnostics || []).length > 0 && (
              <ul className="space-y-1 pt-1">
                {res.diagnostics.slice(0, 12).map((d, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => onOpenDiagnostic(d)}
                      className={`text-left w-full rounded-md px-2 py-1 ${d.severity === "error" ? "bg-[#7f1d1d]/40 text-[#fecaca]" : "bg-[#78350f]/40 text-[#fde68a]"} hover:brightness-125`}
                    >
                      {d.file ? `${d.file}:${d.line ?? "?"}` : "sandbox"} · {d.severity}: {d.message}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {!res.compileOk && !res.networkError && !(res.diagnostics || []).length && res.compileOutput && (
              <pre className="whitespace-pre-wrap text-[#fecaca]">{res.compileOutput}</pre>
            )}
            {res.stdout && (
              <div className="pt-1">
                {res.stdout.split("\n").map((line, i) => (
                  <div
                    key={i}
                    className={`whitespace-pre-wrap break-words ${
                      line.startsWith("[PASS]") || (isPython && line.startsWith("PASS"))
                        ? "text-[#86efac]"
                        : line.startsWith("[FAIL]") || (isPython && /^FAIL/.test(line))
                          ? "text-[#fca5a5]"
                          : "text-[#ededed]"
                    }`}
                  >
                    {line || " "}
                  </div>
                ))}
              </div>
            )}
            {res.stderr && !res.networkError && (
              // A traceback lines up its ^^^^ markers under the code, so keep its spacing and scroll sideways.
              <pre className={`text-[#fca5a5] pt-1 ${failedPython ? "whitespace-pre overflow-x-auto" : "whitespace-pre-wrap break-words"}`}>{res.stderr}</pre>
            )}
            {images.map((img) => (
              <figure key={img.path} className="pt-2 font-sans">
                <img src={img.dataUrl} alt={`${img.path} drawn by this run`} className="max-w-full h-auto rounded-md bg-white" />
                <figcaption className="pt-1 text-[11px] text-[#85858b]">{img.path} drawn by this run, in the browser's memory.</figcaption>
              </figure>
            ))}
            {otherOutputs.length > 0 && (
              <div className="pt-1 font-sans text-[11px] text-[#85858b]">
                Also wrote {otherOutputs.join(", ")} in the browser's memory. Your files above are unchanged.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
