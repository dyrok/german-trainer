import React, { useState, useEffect, useMemo, useRef } from "react";
import { AnimatePresence, motion, Reorder } from "framer-motion";
import {
  X, Check, ArrowRight, ArrowLeft, RotateCcw, Infinity as InfinityIcon,
  Heart, MessageCircle, Flame, Bug, Link2, Eye, Lightbulb, ThumbsUp, ThumbsDown,
  BookOpen, CheckCircle2, GripVertical, Layers, ChevronDown,
} from "lucide-react";
import { AlgoMascot, CHARACTERS, DuoBtn, DuoProgressBar, HeartsPill } from "./Mascot.jsx";
import { CppBlock, CppLine, RichText } from "./CppCode.jsx";
import { RenderVisualizer } from "../visualizers/VisualizerRegistry.jsx";
import { getFromScratchLesson } from "../../data/fromScratchLessons.js";
import { CODEDEX_EXERCISES } from "../../data/codedexExercises.js";
import { CodedexLessonView } from "./CodedexLessonView.jsx";

const ProjectWorkspace = React.lazy(() => import("../practice/ProjectWorkspace.jsx"));
import { StoryIllustration, hasStoryIllustration } from "./StoryIllustrations.jsx";
import { AppleDraggableCard, AppleSheetModal } from "./ApplePrimitives.jsx";
import { APPLE_DRAG_SPRING, APPLE_SPRING_SNAPPY, VIEW_VARIANTS } from "../../utils/appleMotion.js";
import { useGlassSpecular } from "./LiquidGlassNav.jsx";

function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const CHALLENGE_TAG = {
  predict: "Predict step",
  mcq: "Quick choice",
  truefalse: "True or false",
  glance: "5-second glance",
  fillblank: "Complete code",
  matchpairs: "Match pairs",
  spotbug: "Spot the bug",
  codeblocks: "Build in order",
};

const PRAISE = ["Nailed it", "Spot on", "Clean logic", "Saw right through that", "Smooth"];
const EMPATHY = ["Close — tricky one", "Plot twist — check why below", "Good guess, here is the catch"];

/** Fixed bottom bar so the next-step action stays on screen instead of scrolling away. */
function LessonActionBar({ maxWidth = "max-w-3xl", children }) {
  return (
    <motion.footer
      data-mentor-protected
      initial={{ y: 12, opacity: 0.96 }}
      animate={{ y: 0, opacity: 1, transition: APPLE_SPRING_SNAPPY }}
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom, 0px))" }}
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-soft)] bg-[var(--bg-surface)]"
    >
      <div className={`mx-auto ${maxWidth} px-3.5 sm:px-4 py-3 sm:py-4 flex items-center gap-3`}>{children}</div>
    </motion.footer>
  );
}

function pointerClientXY(e, info) {
  const touch = e?.changedTouches?.[0] || e?.touches?.[0];
  if (touch && typeof touch.clientX === "number") {
    return { x: touch.clientX, y: touch.clientY };
  }
  if (e && typeof e.clientX === "number") {
    return { x: e.clientX, y: e.clientY };
  }
  return {
    x: (info?.point?.x || 0) - (typeof window !== "undefined" ? window.scrollX : 0),
    y: (info?.point?.y || 0) - (typeof window !== "undefined" ? window.scrollY : 0),
  };
}

function ReorderCodeToken({ tok, idx, disabled, onRemove }) {
  const draggedRef = useRef(false);
  return (
    <Reorder.Item
      value={tok}
      drag={!disabled}
      transition={APPLE_SPRING_SNAPPY}
      whileDrag={{ scale: 1.02, zIndex: 30 }}
      onDragStart={() => {
        draggedRef.current = true;
      }}
      onDragEnd={() => {
        setTimeout(() => {
          draggedRef.current = false;
        }, 90);
      }}
      onClick={() => {
        if (disabled || draggedRef.current) return;
        onRemove(tok);
      }}
      className={`rounded-lg border border-[var(--accent-primary-border)] bg-[var(--accent-primary-soft)] px-3 py-2 font-mono text-xs font-medium text-[var(--accent-primary-ink)] select-none inline-flex items-center gap-2 ${
        disabled ? "opacity-80" : "cursor-grab active:cursor-grabbing"
      }`}
      title="Drag to reorder or tap to remove"
    >
      <GripVertical size={14} strokeWidth={1.5} className="opacity-50 shrink-0" />
      <span className="opacity-60 tabular-nums">{idx + 1}.</span>
      <span>{tok.text}</span>
    </Reorder.Item>
  );
}

function DraggableBankToken({ tok, disabled, trayRef, onTapAdd, onDropInTray }) {
  const draggedRef = useRef(false);
  return (
    <motion.button
      type="button"
      disabled={disabled}
      drag={!disabled}
      dragSnapToOrigin
      dragElastic={0.35}
      dragTransition={APPLE_DRAG_SPRING}
      whileDrag={{ scale: 1.02, zIndex: 40 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={APPLE_SPRING_SNAPPY}
      onDragStart={() => {
        draggedRef.current = true;
      }}
      onDragEnd={(e, info) => {
        const rect = trayRef.current?.getBoundingClientRect();
        if (rect && !disabled) {
          const pt = pointerClientXY(e, info);
          const pad = 16;
          if (
            pt.x >= rect.left - pad &&
            pt.x <= rect.right + pad &&
            pt.y >= rect.top - pad &&
            pt.y <= rect.bottom + pad
          ) {
            onDropInTray(tok);
          }
        }
        setTimeout(() => {
          draggedRef.current = false;
        }, 90);
      }}
      onClick={() => {
        if (disabled || draggedRef.current) return;
        onTapAdd(tok);
      }}
      className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs font-medium text-[var(--text-main)] hover:border-[var(--accent-primary)] cursor-grab active:cursor-grabbing transition-colors"
    >
      {tok.text}
    </motion.button>
  );
}

/**
 * Declarative diagram renderer for Stage 1 concept cards.
 */
const ScratchVisual = React.memo(function ScratchVisual({ visual }) {
  if (!visual) return null;

  if (visual.type === "boxes") {
    return (
      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-3">
        <div className="flex flex-wrap items-end justify-center gap-3">
          {(visual.items || []).map((item, idx) => {
            const hl = (visual.highlight || []).includes(idx);
            const ptr = visual.pointers?.[idx];
            return (
              <AppleDraggableCard key={idx} className="flex flex-col items-center gap-1">
                {ptr && (
                  <span className="studio-keycap studio-keycap-accent h-5 px-2 text-[10px] font-medium">
                    {ptr}
                  </span>
                )}
                <div
                  className={`min-w-[64px] px-3 py-2 rounded-lg border font-mono text-xs sm:text-sm font-medium text-center transition-colors tabular-nums ${
                    hl
                      ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white"
                      : "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)]"
                  }`}
                >
                  {item}
                </div>
              </AppleDraggableCard>
            );
          })}
        </div>
        {visual.caption && (
          <div className="text-center text-xs text-[var(--text-secondary)] leading-snug">
            <RichText text={visual.caption} />
          </div>
        )}
      </div>
    );
  }

  if (visual.type === "arrows") {
    const nodes = visual.nodes || [];
    const hasLoop = typeof visual.loopTo === "number" && visual.loopTo >= 0 && visual.loopTo < nodes.length;
    return (
      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {nodes.map((nd, idx) => (
            <React.Fragment key={idx}>
              <AppleDraggableCard>
                <div
                  className={`px-3 py-2 rounded-lg border font-mono text-xs font-medium ${
                    hasLoop && idx === visual.loopTo
                      ? "bg-[var(--sem-warn-soft)] border-[var(--sem-warn-border)] text-[var(--sem-warn)]"
                      : nd === "nullptr" || nd.startsWith("null")
                      ? "bg-[var(--bg-canvas)] border-[var(--border-soft)] text-[var(--text-muted)]"
                      : "bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-main)]"
                  }`}
                >
                  {nd}
                </div>
              </AppleDraggableCard>
              {idx < nodes.length - 1 && (
                <span className="font-mono text-sm font-medium text-[var(--accent-primary-ink)]">→</span>
              )}
            </React.Fragment>
          ))}
        </div>
        {hasLoop && (
          <div className="text-center">
            <span className="inline-block rounded-md border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-3 py-1 text-xs font-mono text-[var(--sem-warn)]">
              Last node links back to {nodes[visual.loopTo]}
            </span>
          </div>
        )}
        {visual.caption && (
          <div className="text-center text-xs text-[var(--text-secondary)] leading-snug">
            <RichText text={visual.caption} />
          </div>
        )}
      </div>
    );
  }

  if (visual.type === "compare") {
    return (
      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { box: visual.left, cls: "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)]", tagCls: "text-[var(--sem-positive)]" },
            { box: visual.right, cls: "border-[var(--border-soft)] bg-[var(--bg-surface)]", tagCls: "text-[var(--text-muted)]" },
          ].map(({ box, cls, tagCls }, idx) =>
            box ? (
              <div key={idx} className={`rounded-xl border p-4 text-center space-y-1 ${cls}`}>
                <div className={`text-xs font-mono ${tagCls}`}>{box.label}</div>
                <div className="font-mono text-lg font-medium text-[var(--text-main)] tabular-nums">{box.value}</div>
                <div className="text-xs text-[var(--text-secondary)]">{box.sub}</div>
              </div>
            ) : null
          )}
        </div>
        {visual.caption && (
          <div className="text-center text-xs text-[var(--text-secondary)] leading-snug">
            <RichText text={visual.caption} />
          </div>
        )}
      </div>
    );
  }

  if (visual.type === "stack") {
    return (
      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-3">
        <div className="max-w-xs mx-auto flex flex-col gap-2">
          {(visual.items || []).map((item, idx) => {
            const isTop = idx === 0;
            return (
              <div
                key={idx}
                className={`rounded-lg border px-3 py-2 font-mono text-xs font-medium flex items-center justify-between gap-2 ${
                  isTop
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                    : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)]"
                }`}
              >
                <span>{item}</span>
                {isTop && (
                  <span className="rounded bg-white/20 px-2 py-0.5 text-[10px] font-sans font-medium">
                    {visual.topLabel || "Top"}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {visual.caption && (
          <div className="text-center text-xs text-[var(--text-secondary)] leading-snug">
            <RichText text={visual.caption} />
          </div>
        )}
      </div>
    );
  }

  return null;
});

/**
 * 3-Stage Lesson Runner: Concept Cards -> Visual Lab -> Active Recall Quiz -> Summary.
 */
export function LessonRunner({
  lesson,
  unit,
  hearts,
  coins,
  dailyGoalXp = 50,
  dailyXp = 0,
  streakCount = 0,
  onLoseHeart,
  onRefillFree,
  onRefillCoins,
  onEnableUnlimited,
  onComplete,
  onRecordComplete,
  onNextLesson,
  nextLessonTitle = "",
  onExit,
  onAskAI,
  playSfx,
}) {
  const isBoss = lesson.kind === "boss";
  if (!isBoss && lesson?.workspaceId) {
    const finish = (l, xp, acc) => {
      if (onNextLesson) {
        onRecordComplete?.(l, xp, acc);
        onNextLesson();
      } else if (onComplete) onComplete(l, xp, acc);
      else onExit?.();
    };
    return (
      <React.Suspense
        fallback={<div className="min-h-app flex items-center justify-center text-sm text-[var(--text-secondary)]">Loading the codebase…</div>}
      >
        <ProjectWorkspace
          projectId={lesson.workspaceId}
          lesson={lesson}
          onExit={onExit}
          onComplete={finish}
          onRecordComplete={onRecordComplete}
          onAskAI={onAskAI}
          playSfx={playSfx}
        />
      </React.Suspense>
    );
  }
  const codedexExercise = !isBoss && lesson?.id ? CODEDEX_EXERCISES[lesson.id] : null;
  if (codedexExercise) {
    return (
      <CodedexLessonView
        lesson={lesson}
        unit={unit}
        exercise={codedexExercise}
        onComplete={onComplete}
        onRecordComplete={onRecordComplete}
        onNextLesson={onNextLesson}
        nextLessonTitle={nextLessonTitle}
        onExit={onExit}
        onAskAI={onAskAI}
        playSfx={playSfx}
      />
    );
  }
  const scratch = useMemo(() => (isBoss ? null : lesson.fromScratch || getFromScratchLesson(lesson.id)), [lesson, isBoss]);
  const scratchCards = scratch?.cards || [];

  const [stage, setStage] = useState(() =>
    !isBoss && scratchCards.length > 0 ? "teach" : isBoss || !lesson.vizId ? "quiz" : "watch"
  );
  const [teachIdx, setTeachIdx] = useState(0);
  const [quickPicked, setQuickPicked] = useState(null);
  const [activeCodeRow, setActiveCodeRow] = useState(0);

  const [queue, setQueue] = useState(() => (lesson.challenges || []).map((c, idx) => ({ ...c, _cid: idx })));
  const [doneCount, setDoneCount] = useState(0);
  const [totalNeeded] = useState(() => (lesson.challenges || []).length);

  const [picked, setPicked] = useState(null);
  const [builtTokens, setBuiltTokens] = useState([]);
  const [bankTokens, setBankTokens] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const [matchedPairs, setMatchedPairs] = useState([]);
  const [pickL, setPickL] = useState(null);
  const [pickR, setPickR] = useState(null);
  const [wrongFlash, setWrongFlash] = useState(null);
  const [pairMisses, setPairMisses] = useState(0);

  const [reviewBridge, setReviewBridge] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [firstTryOk, setFirstTryOk] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [xpRoll, setXpRoll] = useState(0);

  const headerRef = useRef(null);
  const trayRef = useRef(null);
  useGlassSpecular(headerRef);

  const cur = queue[0] || null;
  const currentCard = scratchCards[teachIdx] || null;
  const outOfHearts = !hearts.unlimited && hearts.count <= 0 && stage === "quiz" && !feedback;
  const earnedXp = lesson.xp || 25;
  const castChar = CHARACTERS[((unit?.unitNum || 0) + (cur?._cid || teachIdx || 0)) % CHARACTERS.length];

  const teachCount = !isBoss ? scratchCards.length : 0;
  const watchCount = !isBoss && lesson.vizId ? 1 : 0;
  const unifiedTotal = Math.max(1, teachCount + watchCount + totalNeeded);
  const unifiedProgress =
    stage === "teach"
      ? teachIdx + 0.5
      : stage === "watch"
      ? teachCount + 0.5
      : teachCount + watchCount + Math.max(0.5, doneCount);

  useEffect(() => {
    setQuickPicked(null);
    setActiveCodeRow(0);
  }, [lesson.id, teachIdx]);

  const pairCols = useMemo(() => {
    if (!cur || cur.type !== "matchpairs") return { left: [], right: [] };
    const items = (cur.pairs || []).map(([left, right], pIdx) => ({ left, right, pIdx }));
    return {
      left: shuffleArr(items.map((x) => ({ id: `L${x.pIdx}`, label: x.left, pIdx: x.pIdx }))),
      right: shuffleArr(items.map((x) => ({ id: `R${x.pIdx}`, label: x.right, pIdx: x.pIdx }))),
    };
  }, [cur?._cid, cur?._retryCount]);

  useEffect(() => {
    setPicked(null);
    setFeedback(null);
    setShowHint(false);
    setMatchedPairs([]);
    setPickL(null);
    setPickR(null);
    setWrongFlash(null);
    setPairMisses(0);

    if (cur && cur.type === "codeblocks") {
      setBuiltTokens([]);
      setBankTokens(shuffleArr(cur.tokens.map((text, idx) => ({ id: `${cur._cid}-${idx}`, text }))));
    }
  }, [cur?._cid, cur?._retryCount, queue.length]);

  useEffect(() => {
    if (stage !== "done") return;
    let raf = 0;
    const start = performance.now();
    const dur = 480;
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      setXpRoll(Math.round(earnedXp * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stage, earnedXp]);

  function requestExit() {
    if (stage === "quiz" && (doneCount > 0 || attempts > 0) && !outOfHearts) {
      setShowExitConfirm(true);
    } else {
      onExit();
    }
  }

  const keyHandlerRef = useRef(null);
  keyHandlerRef.current = (e) => {
    if (e.target?.closest?.("[data-mentor-surface], [data-mentor-entry]")) return;
    const mentorPanel = document.querySelector("[data-testid='mentor-companion-panel']");
    if (mentorPanel && (e.key === "Escape" || mentorPanel.getAttribute("aria-modal") === "true")) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    if (e.key === "Escape") {
      e.stopImmediatePropagation();
      requestExit();
      return;
    }
    if (stage === "quiz" && cur && !outOfHearts && !reviewBridge && !showExitConfirm) {
      if (!feedback && (cur.type === "mcq" || cur.type === "predict" || cur.type === "fillblank" || cur.type === "glance")) {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= (cur.options || []).length) {
          e.preventDefault();
          playSfx && playSfx("tap");
          setPicked(cur.options[n - 1]);
        }
      } else if (!feedback && cur.type === "truefalse") {
        if (e.key === "1") { e.preventDefault(); playSfx && playSfx("tap"); setPicked(true); }
        if (e.key === "2") { e.preventDefault(); playSfx && playSfx("tap"); setPicked(false); }
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (feedback) handleContinue();
        else if (canCheck()) handleCheck();
      }
    }
  };

  useEffect(() => {
    const onKey = (e) => keyHandlerRef.current && keyHandlerRef.current(e);
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  const canCheck = () => {
    if (!cur || feedback || outOfHearts || reviewBridge) return false;
    if (cur.type === "codeblocks") return builtTokens.length === cur.answerTokens.length;
    if (cur.type === "spotbug") return typeof picked === "number";
    if (cur.type === "truefalse") return typeof picked === "boolean";
    if (cur.type === "matchpairs") return matchedPairs.length === (cur.pairs || []).length;
    return picked !== null;
  };

  function evaluatePairMatch(leftTile, rightTile) {
    if (leftTile.pIdx === rightTile.pIdx) {
      const nextMatched = [...matchedPairs, leftTile.pIdx];
      setMatchedPairs(nextMatched);
      setPickL(null);
      setPickR(null);
      playSfx && playSfx("match");

      if (nextMatched.length === (cur.pairs || []).length) {
        const nextCombo = combo + 1;
        setAttempts((a) => a + 1);
        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        if (!cur._retried && pairMisses === 0) setFirstTryOk((f) => f + 1);
        playSfx && playSfx(nextCombo >= 2 ? "combo" : "correct", { combo: nextCombo });
        setFeedback({
          ok: true,
          title: PRAISE[(attempts + doneCount) % PRAISE.length],
          correctAnswer: "All pairs matched",
          explain: cur.explain,
        });
      }
    } else {
      setWrongFlash({ lId: leftTile.id, rId: rightTile.id });
      setPickL(null);
      setPickR(null);
      const nextMisses = pairMisses + 1;
      setPairMisses(nextMisses);
      playSfx && playSfx("wrong");
      if (nextMisses === 2) {
        setCombo(0);
        playSfx && setTimeout(() => playSfx("heartLost"), 140);
        onLoseHeart && onLoseHeart();
      }
      setTimeout(() => setWrongFlash(null), 460);
    }
  }

  function handlePairSelect(side, tile) {
    if (feedback || matchedPairs.includes(tile.pIdx) || wrongFlash) return;
    playSfx && playSfx("tap");
    const nextL = side === "L" ? tile : pickL;
    const nextR = side === "R" ? tile : pickR;
    if (side === "L") setPickL(tile.id === pickL?.id ? null : tile);
    else setPickR(tile.id === pickR?.id ? null : tile);

    if (nextL && nextR && (side === "L" ? pickL?.id !== tile.id : pickR?.id !== tile.id)) {
      evaluatePairMatch(nextL, nextR);
    }
  }

  function handleCheck() {
    if (!cur || feedback) return;
    let ok = false;
    let correctStr = "";
    if (cur.type === "codeblocks") {
      const userArr = builtTokens.map((t) => t.text);
      ok = JSON.stringify(userArr) === JSON.stringify(cur.answerTokens);
      correctStr = cur.answerTokens.join("  →  ");
    } else if (cur.type === "spotbug") {
      ok = picked === cur.bugLine;
      correctStr = `Line ${cur.bugLine + 1}: ${cur.lines[cur.bugLine]}`;
    } else if (cur.type === "truefalse") {
      const expected = cur.answer === true || cur.answer === "True";
      ok = picked === expected;
      correctStr = expected ? "True" : "False";
    } else {
      ok = picked === cur.answer;
      correctStr = cur.answer;
    }

    setAttempts((a) => a + 1);
    if (ok) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      if (!cur._retried) setFirstTryOk((f) => f + 1);
      playSfx && playSfx(nextCombo >= 2 ? "combo" : "correct", { combo: nextCombo });
      setFeedback({
        ok: true,
        title: nextCombo >= 3 ? `${nextCombo} in a row` : PRAISE[(attempts + doneCount) % PRAISE.length],
        correctAnswer: correctStr,
        explain: cur.explain,
      });
    } else {
      setCombo(0);
      playSfx && playSfx("wrong");
      playSfx && setTimeout(() => playSfx("heartLost"), 140);
      onLoseHeart && onLoseHeart();
      setFeedback({
        ok: false,
        title: EMPATHY[attempts % EMPATHY.length],
        correctAnswer: correctStr,
        explain: cur.explain,
      });
    }
  }

  function handleContinue() {
    if (!feedback) return;
    const currentIsFresh = !queue[0]?._retried;

    if (feedback.ok) {
      setDoneCount((d) => d + 1);
      const rest = queue.slice(1);
      if (rest.length === 0) {
        playSfx && playSfx("lessonComplete");
        setStage("done");
      } else {
        playSfx && playSfx("step");
        if (currentIsFresh && rest[0]?._retried) {
          setReviewBridge(rest.length);
        }
        setQueue(rest);
      }
    } else {
      playSfx && playSfx("step");
      const missed = { ...queue[0], _retried: true, _retryCount: (queue[0]._retryCount || 0) + 1 };
      const nextQueue = [...queue.slice(1), missed];
      if (currentIsFresh && nextQueue[0]?._retried) {
        setReviewBridge(nextQueue.length);
      }
      setQueue(nextQueue);
    }
    setFeedback(null);
  }

  // Story-step navigation shared by the swipe gesture and the pinned action bar.
  function goTeachNext() {
    if (teachIdx < scratchCards.length - 1) {
      playSfx && playSfx("step");
      setTeachIdx((i) => i + 1);
    } else {
      playSfx && playSfx("whoosh");
      setStage(lesson.vizId ? "watch" : "quiz");
    }
  }

  function goTeachBack() {
    if (teachIdx === 0) return;
    playSfx && playSfx("step");
    setTeachIdx((i) => Math.max(0, i - 1));
  }

  const mascotMood = useMemo(() => {
    if (feedback) return feedback.ok ? "cheer" : "oops";
    if (combo >= 2) return "happy";
    return "think";
  }, [feedback, combo]);

  // ── Session Complete Summary ──
  if (stage === "done") {
    const accuracy = attempts > 0 ? Math.min(100, Math.round((firstTryOk / Math.max(totalNeeded, 1)) * 100)) : 100;
    const updatedDailyXp = dailyXp + earnedXp;
    const goalMet = updatedDailyXp >= dailyGoalXp;
    const displayStreak = Math.max(1, streakCount);

    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
          className="w-full max-w-md studio-card p-6 text-center space-y-6"
        >
          <div className="flex justify-center gap-3 items-end">
            <AlgoMascot character="nova" mood="happy" size={52} />
            <AlgoMascot character="byte" mood="cheer" size={76} />
            <AlgoMascot character="rex" mood="happy" size={52} />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono text-[var(--accent-primary-ink)]">
              {accuracy === 100 ? "Perfect run" : "Lesson complete"}
            </div>
            <h2 className="font-studio text-2xl font-medium text-[var(--text-main)]">{lesson.title}</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Progress recorded to your mastery path
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs text-[var(--text-muted)]">XP earned</div>
              <div className="text-xl font-mono font-medium text-[var(--accent-primary-ink)] mt-1 tabular-nums">+{xpRoll}</div>
            </div>
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs text-[var(--text-muted)]">Accuracy</div>
              <div className="text-xl font-mono font-medium text-[var(--sem-positive)] mt-1 tabular-nums">{accuracy}%</div>
            </div>
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3">
              <div className="text-xs text-[var(--text-muted)]">Best run</div>
              <div className="text-xl font-mono font-medium text-[var(--text-main)] mt-1 tabular-nums">{bestCombo}x</div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-2 text-left">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-[var(--accent-primary-ink)]">
                <Flame size={16} strokeWidth={1.5} /> {displayStreak}-day streak
              </span>
              <span className="font-mono text-[var(--text-secondary)] tabular-nums">
                {updatedDailyXp}/{dailyGoalXp} XP {goalMet ? "· Goal met" : ""}
              </span>
            </div>
            <DuoProgressBar value={updatedDailyXp} max={dailyGoalXp} color={goalMet ? "positive" : "green"} height="h-2" />
          </div>

          <DuoBtn variant="primary" size="lg" full onClick={() => onComplete(lesson, earnedXp, accuracy)}>
            Continue
          </DuoBtn>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-app bg-[var(--bg-canvas)] text-[var(--text-main)] flex flex-col">
      {/* Exit Confirmation Modal */}
      <AppleSheetModal
        isOpen={showExitConfirm}
        onClose={() => setShowExitConfirm(false)}
        maxWidth="max-w-sm"
        ariaLabel="Confirm leaving lesson"
      >
        <div className="p-6 text-center space-y-4">
          <div className="flex justify-center">
            <AlgoMascot character={castChar} mood="oops" size={64} />
          </div>
          <div className="space-y-1">
            <h3 className="font-studio text-xl font-medium text-[var(--text-main)]">Leave this lesson</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Your current quiz progress will reset if you stop before finishing.
            </p>
          </div>
          <div className="space-y-2 pt-1">
            <DuoBtn variant="primary" full onClick={() => setShowExitConfirm(false)}>
              Keep learning
            </DuoBtn>
            <DuoBtn variant="ghost" full onClick={onExit} className="text-[var(--sem-negative)]">
              End session
            </DuoBtn>
          </div>
        </div>
      </AppleSheetModal>

      {/* Top Studio Progress Header (Safe-Area Aware for iOS Dynamic Island) */}
      <header ref={headerRef} data-mentor-protected className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-soft)] pt-safe">
        <div className="mx-auto w-full max-w-3xl h-14 px-3 sm:px-4 flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={requestExit}
            aria-label="Exit lesson"
            className="w-9 h-9 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] shrink-0 transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>

          <DuoProgressBar
            value={unifiedProgress}
            max={unifiedTotal}
            color={combo >= 3 ? "gold" : "green"}
            className="flex-1"
          />

          <span className="studio-keycap h-7 px-2 text-xs font-medium shrink-0">
            {stage === "teach"
              ? `Story ${teachIdx + 1}/${scratchCards.length}`
              : stage === "watch"
              ? "Visual lab"
              : `Check ${Math.min(doneCount + 1, totalNeeded)}/${totalNeeded}`}
          </span>
          <div data-mentor-launcher-slot className="shrink-0 empty:hidden lg:hidden" />
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-3xl px-3.5 sm:px-4 py-4 sm:py-6 pb-36">
        {stage === "teach" && currentCard ? (
          <motion.div
            key={`teach-${teachIdx}`}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            dragDirectionLock
            dragSnapToOrigin
            onDragEnd={(_, info) => {
              if (info.offset.x < -90 || info.velocity.x < -360) goTeachNext();
              else if (info.offset.x > 90 || info.velocity.x > 360) goTeachBack();
            }}
            variants={VIEW_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-4 max-w-2xl mx-auto"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-primary-ink)]">
                <BookOpen size={16} strokeWidth={1.5} /> {currentCard.badge}
              </div>
              <button
                type="button"
                onClick={() => {
                  playSfx && playSfx("whoosh");
                  setStage(lesson.vizId ? "watch" : "quiz");
                }}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
              >
                {lesson.vizId ? "Skip to lab" : "Skip to quiz"}
              </button>
            </div>

            <div className="studio-card p-4 sm:p-6 space-y-4 sm:space-y-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <AlgoMascot character={currentCard.character || "byte"} mood="happy" size={48} className="shrink-0" />
                <h1 className="font-studio text-xl sm:text-3xl font-medium text-[var(--text-main)] leading-tight">
                  <RichText text={currentCard.title || currentCard.heading} />
                </h1>
              </div>

              {currentCard.kind === "story" && (
                <div className="space-y-4">
                  <div className="space-y-2 max-w-[62ch]">
                    {(currentCard.body || (currentCard.plain ? [currentCard.plain] : [])).map((sentence, idx) => (
                      <p key={idx} className="text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                        <RichText text={sentence} />
                      </p>
                    ))}
                  </div>
                  {hasStoryIllustration(currentCard.sceneKey || lesson.id, lesson.vizId, true) ? (
                    <StoryIllustration
                      lessonId={currentCard.sceneKey || lesson.id}
                      vizId={lesson.vizId}
                    />
                  ) : (
                    <ScratchVisual visual={currentCard.visual} />
                  )}
                </div>
              )}

              {currentCard.kind === "steps" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    {(currentCard.steps || []).map((stepText, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-4 py-3"
                      >
                        <span className="studio-keycap studio-keycap-accent w-6 h-6 text-xs font-medium shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="text-sm text-[var(--text-main)] leading-relaxed max-w-[62ch]">
                          <RichText text={stepText} />
                        </span>
                      </div>
                    ))}
                  </div>

                  {currentCard.quickCheck && (
                    <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-3">
                      <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-primary-ink)]">
                        <CheckCircle2 size={16} strokeWidth={1.5} /> Quick check (no hearts lost)
                      </div>
                      <div className="text-sm font-medium text-[var(--text-main)] leading-snug">
                        <RichText text={currentCard.quickCheck.prompt} />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {(currentCard.quickCheck.options || []).map((opt) => {
                          const pickedThis = quickPicked === opt;
                          const isAns = opt === currentCard.quickCheck.answer;
                          let btnCls =
                            "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)] hover:border-[var(--border-strong)]";
                          if (quickPicked !== null) {
                            if (isAns) {
                              btnCls = "bg-[var(--sem-positive-soft)] border-[var(--sem-positive-border)] text-[var(--sem-positive)]";
                            } else if (pickedThis) {
                              btnCls = "bg-[var(--sem-warn-soft)] border-[var(--sem-warn-border)] text-[var(--sem-warn)]";
                            }
                          }
                          return (
                            <motion.button
                              key={opt}
                              type="button"
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                playSfx && playSfx(isAns ? "correct" : "tap");
                                setQuickPicked(opt);
                              }}
                              className={`rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors ${btnCls}`}
                            >
                              <RichText text={opt} />
                            </motion.button>
                          );
                        })}
                      </div>
                      {quickPicked !== null && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
                          className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-soft)] px-3 py-2 text-xs text-[var(--text-secondary)]"
                        >
                          <span className="font-medium text-[var(--text-main)]">
                            {quickPicked === currentCard.quickCheck.answer ? "Exact: " : "Note: "}
                          </span>
                          <RichText text={currentCard.quickCheck.explain} />
                        </motion.div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {currentCard.kind === "code" && (
                <div className="space-y-3">
                  <div className="text-xs text-[var(--text-muted)]">
                    Tap any line to highlight its plain-English translation
                  </div>
                  <div className="rounded-xl bg-[#141415] border border-white/[0.1] p-4 space-y-2 overflow-x-auto">
                    {(currentCard.lines || []).map(([cppLine, steExplain], idx) => {
                      const active = activeCodeRow === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            playSfx && playSfx("step");
                            setActiveCodeRow(idx);
                          }}
                          className={`w-full text-left rounded-lg border px-3 py-2.5 transition-colors space-y-1 ${
                            active
                              ? "border-[#f06438] bg-[#f06438]/12"
                              : "border-white/[0.08] bg-white/[0.02] hover:border-white/[0.2]"
                          }`}
                        >
                          <div className="flex items-start gap-2 font-mono text-xs">
                            <span className="text-[11px] text-[#85858b] w-4 shrink-0 tabular-nums">{idx + 1}</span>
                            <CppLine code={cppLine} className="whitespace-pre-wrap break-words leading-snug" />
                          </div>
                          <div className="pl-6 text-xs font-sans text-[#a1a1a6] leading-snug">
                            {steExplain}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

          </motion.div>
        ) : stage === "watch" ? (
          <motion.div
            key="stage-watch"
            variants={VIEW_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-primary-ink)]">
                    <Layers size={16} strokeWidth={1.5} /> {scratchCards.length > 0 ? "Step 2 · Visual lab" : "Step 1 · Visual lab"}
                  </div>
                  {scratchCards.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playSfx && playSfx("whoosh");
                        setTeachIdx(scratchCards.length - 1);
                        setStage("teach");
                      }}
                      className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
                    >
                      Back to concept
                    </button>
                  )}
                </div>
                <h1 className="font-studio text-2xl sm:text-3xl font-medium text-[var(--text-main)] mt-1">{lesson.title}</h1>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{unit?.title}</p>
              </div>
              <AlgoMascot character={castChar} mood="think" size={52} className="hidden sm:block" />
            </div>

            <RenderVisualizer vizId={lesson.vizId} preset={lesson.vizPreset} compactGuide />

            {lesson.keyIdea && (
              <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] overflow-hidden">
                <button
                  type="button"
                  aria-expanded={showCheatSheet}
                  onClick={() => {
                    playSfx && playSfx("tap");
                    setShowCheatSheet((o) => !o);
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-[var(--accent-primary-ink)]">Quick cheat sheet</div>
                    {!showCheatSheet && (
                      <div className="text-xs text-[var(--text-muted)] truncate mt-0.5"><RichText text={lesson.keyIdea.summary} /></div>
                    )}
                  </div>
                  <ChevronDown
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className={`shrink-0 text-[var(--text-muted)] transition-transform ${showCheatSheet ? "rotate-180" : ""}`}
                  />
                </button>
                {showCheatSheet && (
                  <div className="px-4 pb-4 pt-3 border-t border-[var(--border-soft)] space-y-3">
                    <p className="text-sm text-[var(--text-main)] leading-relaxed max-w-[65ch]">
                      <RichText text={lesson.keyIdea.summary} />
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-3 py-1.5 text-[var(--text-main)]">
                        <span className="font-medium">Golden rule: </span>
                        <span className="text-[var(--text-secondary)]"><RichText text={lesson.keyIdea.invariant} /></span>
                      </span>
                      <span className="rounded-lg bg-[var(--accent-primary-soft)] px-3 py-1.5 font-mono text-[var(--accent-primary-ink)]">
                        Speed: {lesson.keyIdea.time}
                      </span>
                      <span className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-soft)] px-3 py-1.5 font-mono text-[var(--text-main)]">
                        Extra memory: {lesson.keyIdea.space}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

          </motion.div>
        ) : outOfHearts ? (
          <motion.div
            key="stage-out-of-hearts"
            variants={VIEW_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="studio-card p-6 text-center space-y-4 max-w-md mx-auto mt-8"
          >
            <div className="flex justify-center">
              <AlgoMascot character={castChar} mood="oops" size={72} />
            </div>
            <div className="space-y-1">
              <h2 className="font-studio text-2xl font-medium text-[var(--text-main)]">Out of hearts</h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Switch on Exam Mode for unlimited tries or take a free refill to keep going.
              </p>
            </div>
            <div className="space-y-2 pt-2">
              <DuoBtn variant="primary" full onClick={onEnableUnlimited}>
                <InfinityIcon size={16} strokeWidth={1.5} /> Enable unlimited hearts (Exam mode)
              </DuoBtn>
              <DuoBtn variant="ghost" full onClick={onRefillFree}>
                <Heart size={16} strokeWidth={1.5} /> Free refill (+5 hearts)
              </DuoBtn>
              <DuoBtn variant="gold" full disabled={coins < 50} onClick={onRefillCoins}>
                Refill for 50 gems ({coins} available)
              </DuoBtn>
            </div>
          </motion.div>
        ) : reviewBridge > 0 ? (
          <motion.div
            key="stage-review-bridge"
            variants={VIEW_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="studio-card p-6 text-center space-y-4 max-w-md mx-auto mt-8"
          >
            <div className="flex justify-center">
              <AlgoMascot character="byte" mood="think" size={72} />
            </div>
            <div className="text-xs font-mono text-[var(--sem-warn)]">
              Mistake review round
            </div>
            <h2 className="font-studio text-2xl font-medium text-[var(--text-main)]">
              Review the {reviewBridge} missed {reviewBridge === 1 ? "item" : "items"}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Correcting a slip right away is the fastest way to lock the rule in memory.
            </p>
            <DuoBtn
              variant="primary"
              size="lg"
              full
              onClick={() => {
                playSfx && playSfx("tap");
                setReviewBridge(0);
              }}
            >
              Start review <ArrowRight size={16} strokeWidth={1.5} />
            </DuoBtn>
          </motion.div>
        ) : cur ? (
          <motion.div
            key={`${cur._cid}-${cur._retryCount || 0}`}
            data-mentor-protected
            variants={VIEW_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-4 max-w-xl mx-auto"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-primary-ink)]">
                  {cur.type === "spotbug" && <Bug size={16} strokeWidth={1.5} />}
                  {cur.type === "matchpairs" && <Link2 size={16} strokeWidth={1.5} />}
                  {cur.type === "glance" && <Eye size={16} strokeWidth={1.5} />}
                  {cur._retried ? "Retry" : CHALLENGE_TAG[cur.type] || "Checkpoint"}
                </span>
                {combo >= 2 && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[var(--sem-warn-soft)] border border-[var(--sem-warn-border)] px-2 py-0.5 text-xs font-mono text-[var(--sem-warn)] tabular-nums">
                    <Flame size={14} strokeWidth={1.5} /> {combo} streak
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!feedback && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!showHint) playSfx && playSfx("hint");
                      setShowHint((h) => !h);
                    }}
                    className="text-xs font-medium text-[var(--sem-warn)] hover:underline inline-flex items-center gap-1.5"
                  >
                    <Lightbulb size={16} strokeWidth={1.5} /> Gentle hint
                  </button>
                )}
                {!feedback && onAskAI && (
                  <button
                    type="button"
                    data-mentor-entry
                    onClick={(event) => {
                      event.currentTarget.focus({ preventScroll: true });
                      onAskAI(
                        `Help me think through this lesson question without spoiling the final answer right away:\nLesson: "${lesson.title}"\nQuestion: "${cur.prompt}"${cur.stateBox ? `\nCode/State:\n${cur.stateBox}` : ""}`
                      );
                    }}
                    className="text-xs font-medium text-[var(--accent-primary-ink)] hover:underline inline-flex items-center gap-1.5"
                  >
                    <MessageCircle size={15} strokeWidth={1.5} /> Ask AI Mentor
                  </button>
                )}
                {!hearts.unlimited && onEnableUnlimited && (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx && playSfx("tap");
                      onEnableUnlimited();
                    }}
                    className="text-xs font-medium text-[var(--sem-positive)] hover:underline inline-flex items-center gap-1"
                    title="Turn off heart deductions while learning"
                  >
                    <InfinityIcon size={14} strokeWidth={1.6} /> Practice mode
                  </button>
                )}
                {scratchCards.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx && playSfx("whoosh");
                      setStage("teach");
                    }}
                    className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <BookOpen size={16} strokeWidth={1.5} /> Concept
                  </button>
                )}
                {lesson.vizId && (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx && playSfx("whoosh");
                      setStage("watch");
                    }}
                    className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw size={16} strokeWidth={1.5} /> Re-watch
                  </button>
                )}
              </div>
            </div>

            <AnimatePresence>
              {showHint && !feedback && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0, transition: APPLE_SPRING_SNAPPY }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                  className="rounded-xl border border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] px-4 py-3 text-xs text-[var(--sem-warn)] space-y-1"
                >
                  <div className="font-medium">Mentor clue (no heart penalty):</div>
                  <div><RichText text={cur.hint || lesson?.keyIdea?.summary || "Take it one tiny step at a time — trace what happens to the very first item first."} /></div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Prompt Card */}
            <div className="flex items-center gap-4">
              <AlgoMascot character={castChar} mood={mascotMood} size={52} className="shrink-0" />
              <div className="studio-card flex-1 px-4 py-3">
                <h2 className="font-studio text-lg sm:text-xl font-medium text-[var(--text-main)] leading-snug"><RichText text={cur.prompt} /></h2>
              </div>
            </div>

            {cur.stateBox && (
              <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-4 py-3 font-mono text-xs sm:text-sm font-medium text-[var(--text-main)] whitespace-pre-wrap">
                {cur.stateBox}
              </div>
            )}

            {/* Mechanic: 5-second glance */}
            {cur.type === "glance" && (
              <div className="space-y-3">
                <CppBlock lines={cur.lines || []} />
                <div className="grid gap-2">
                  {(cur.options || []).map((opt, idx) => {
                    const selected = picked === opt;
                    let cls =
                      "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)] hover:border-[var(--border-strong)]";
                    if (feedback) {
                      if (opt === cur.answer) cls = "bg-[var(--sem-positive-soft)] border-[var(--sem-positive-border)] text-[var(--sem-positive)]";
                      else if (selected) cls = "bg-[var(--sem-negative-soft)] border-[var(--sem-negative-border)] text-[var(--sem-negative)]";
                      else cls = "bg-[var(--bg-surface)] border-[var(--border-soft)] opacity-50";
                    } else if (selected) {
                      cls = "bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary-ink)]";
                    }
                    return (
                      <motion.button
                        key={idx}
                        type="button"
                        whileTap={feedback ? undefined : { scale: 0.99 }}
                        disabled={!!feedback}
                        onClick={() => {
                          playSfx && playSfx("tap");
                          setPicked(opt);
                        }}
                        className={`w-full text-left rounded-xl border px-4 py-3 text-sm font-medium flex items-center gap-3 transition-colors ${cls}`}
                      >
                        <span className={`studio-keycap w-7 h-7 text-xs shrink-0 ${selected && !feedback ? "studio-keycap-accent" : ""}`}>
                          {idx + 1}
                        </span>
                        <span className="flex-1 leading-snug"><RichText text={opt} /></span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mechanic: True / False */}
            {cur.type === "truefalse" && (
              <div className="space-y-3">
                {cur.code && <CppBlock code={cur.code} showLineNumbers={false} />}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  {[
                    { val: true, label: "True", keyNum: "1", Icon: ThumbsUp },
                    { val: false, label: "False", keyNum: "2", Icon: ThumbsDown },
                  ].map(({ val, label, keyNum, Icon }) => {
                    const expected = cur.answer === true || cur.answer === "True";
                    const selected = picked === val;
                    let cls =
                      "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)] hover:border-[var(--border-strong)]";
                    if (feedback) {
                      if (val === expected) cls = "bg-[var(--sem-positive-soft)] border-[var(--sem-positive-border)] text-[var(--sem-positive)]";
                      else if (selected) cls = "bg-[var(--sem-negative-soft)] border-[var(--sem-negative-border)] text-[var(--sem-negative)]";
                      else cls = "bg-[var(--bg-surface)] border-[var(--border-soft)] opacity-50";
                    } else if (selected) {
                      cls = "bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary-ink)]";
                    }
                    return (
                      <motion.button
                        key={label}
                        type="button"
                        whileTap={feedback ? undefined : { scale: 0.99 }}
                        disabled={!!feedback}
                        onClick={() => {
                          playSfx && playSfx("tap");
                          setPicked(val);
                        }}
                        className={`rounded-xl border px-4 py-5 flex flex-col items-center justify-center gap-2 font-medium text-sm transition-colors ${cls}`}
                      >
                        <Icon size={20} strokeWidth={1.5} />
                        <span className="inline-flex items-center gap-2">
                          <span className="studio-keycap w-5 h-5 text-[10px]">{keyNum}</span>
                          {label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mechanic: MCQ / Predict */}
            {(cur.type === "mcq" || cur.type === "predict") && (
              <div className="grid gap-2">
                {cur.options.map((opt, idx) => {
                  const selected = picked === opt;
                  let cls =
                    "bg-[var(--bg-surface)] border-[var(--border-soft)] text-[var(--text-main)] hover:border-[var(--border-strong)]";
                  if (feedback) {
                    if (opt === cur.answer) cls = "bg-[var(--sem-positive-soft)] border-[var(--sem-positive-border)] text-[var(--sem-positive)]";
                    else if (selected) cls = "bg-[var(--sem-negative-soft)] border-[var(--sem-negative-border)] text-[var(--sem-negative)]";
                    else cls = "bg-[var(--bg-surface)] border-[var(--border-soft)] opacity-50";
                  } else if (selected) {
                    cls = "bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary-ink)]";
                  }

                  return (
                    <motion.button
                      key={idx}
                      type="button"
                      whileTap={feedback ? undefined : { scale: 0.99 }}
                      disabled={!!feedback}
                      onClick={() => {
                        playSfx && playSfx("tap");
                        setPicked(opt);
                      }}
                      className={`w-full text-left rounded-xl border px-4 py-3 text-sm font-medium flex items-center gap-3 transition-colors ${cls}`}
                    >
                      <span className={`studio-keycap w-7 h-7 text-xs shrink-0 ${selected && !feedback ? "studio-keycap-accent" : ""}`}>
                        {idx + 1}
                      </span>
                      <span className="flex-1 leading-snug"><RichText text={opt} /></span>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* Mechanic: Fill-in-the-blank */}
            {cur.type === "fillblank" && (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#141415] border border-white/[0.1] p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#ededed] overflow-x-auto">
                  <pre className="whitespace-pre-wrap break-words font-mono">
                    <CppLine code={cur.codeBefore || ""} />
                    <button
                      type="button"
                      disabled={!!feedback || picked === null}
                      onClick={() => setPicked(null)}
                      aria-label="Blank slot"
                      className={`inline-flex items-center justify-center min-w-[72px] mx-1 px-2 py-0.5 rounded-md border font-mono font-medium transition-colors ${
                        feedback
                          ? picked === cur.answer
                            ? "border-[#4cc38a] bg-[#4cc38a]/20 text-[#4cc38a]"
                            : "border-[#e5484d] bg-[#e5484d]/20 text-[#fca5a5]"
                          : picked
                          ? "border-[#f06438] bg-[#f06438]/20 text-[#ededed] cursor-pointer"
                          : "border-dashed border-[#85858b] bg-white/5 text-[#a1a1a6]"
                      }`}
                    >
                      {picked || "____"}
                    </button>
                    <CppLine code={cur.codeAfter || ""} />
                  </pre>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {cur.options.map((opt, idx) => {
                    const selected = picked === opt;
                    return (
                      <motion.button
                        key={idx}
                        type="button"
                        whileTap={feedback ? undefined : { scale: 0.98 }}
                        disabled={!!feedback}
                        onClick={() => {
                          playSfx && playSfx("tap");
                          setPicked(opt);
                        }}
                        className={`rounded-xl border px-3 py-3 font-mono text-xs sm:text-sm font-medium transition-colors ${
                          selected
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                            : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <RichText text={opt} />
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mechanic: Match pairs */}
            {cur.type === "matchpairs" && (
              <div className="space-y-3">
                <div className="text-xs text-[var(--text-muted)]">
                  Tap pairs or drag a left tile onto its match on the right
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    {pairCols.left.map((item) => {
                      const isMatched = matchedPairs.includes(item.pIdx);
                      const isSel = pickL?.id === item.id;
                      const isBad = wrongFlash?.lId === item.id;
                      return (
                        <motion.div
                          key={item.id}
                          drag={!isMatched && !feedback}
                          dragSnapToOrigin
                          dragElastic={0.35}
                          dragTransition={APPLE_DRAG_SPRING}
                          whileDrag={{ scale: 1.02, zIndex: 40 }}
                          onDragEnd={(e, info) => {
                            if (isMatched || feedback) return;
                            const pt = pointerClientXY(e, info);
                            const targets = document.querySelectorAll("[data-match-right]");
                            for (const el of targets) {
                              const r = el.getBoundingClientRect();
                              const pad = 10;
                              if (
                                pt.x >= r.left - pad &&
                                pt.x <= r.right + pad &&
                                pt.y >= r.top - pad &&
                                pt.y <= r.bottom + pad
                              ) {
                                const rpIdx = parseInt(el.getAttribute("data-match-right") || "", 10);
                                const rightTile = pairCols.right.find((x) => x.pIdx === rpIdx);
                                if (rightTile && !matchedPairs.includes(rightTile.pIdx)) {
                                  evaluatePairMatch(item, rightTile);
                                }
                                break;
                              }
                            }
                          }}
                        >
                          <button
                            type="button"
                            disabled={isMatched || !!feedback}
                            onClick={() => handlePairSelect("L", item)}
                            className={`w-full min-h-[56px] rounded-xl border px-3 py-3 text-left font-mono text-xs font-medium transition-colors ${
                              isMatched
                                ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)] opacity-60"
                                : isBad
                                ? "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]"
                                : isSel
                                ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                                : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--border-strong)] cursor-grab active:cursor-grabbing"
                            }`}
                          >
                            <RichText text={item.label} />
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                  <div className="space-y-2">
                    {pairCols.right.map((item) => {
                      const isMatched = matchedPairs.includes(item.pIdx);
                      const isSel = pickR?.id === item.id;
                      const isBad = wrongFlash?.rId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-match-right={item.pIdx}
                          disabled={isMatched || !!feedback}
                          onClick={() => handlePairSelect("R", item)}
                          className={`w-full min-h-[56px] rounded-xl border px-3 py-3 text-left text-xs font-medium transition-colors ${
                            isMatched
                              ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)] opacity-60"
                              : isBad
                              ? "border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]"
                              : isSel
                              ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]"
                              : "border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          <RichText text={item.label} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Mechanic: Spot the bug */}
            {cur.type === "spotbug" && (
              <div className="rounded-xl bg-[#141415] border border-white/[0.1] p-4 space-y-1 font-mono text-xs overflow-x-auto">
                {(cur.lines || []).map((ln, idx) => {
                  const selected = picked === idx;
                  const isBug = idx === cur.bugLine;
                  let rowCls = "border-transparent hover:bg-white/[0.05]";
                  if (feedback) {
                    if (isBug) rowCls = "border-[#4cc38a] bg-[#4cc38a]/15";
                    else if (selected) rowCls = "border-[#e5484d] bg-[#e5484d]/15";
                  } else if (selected) {
                    rowCls = "border-[#f06438] bg-[#f06438]/15";
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!!feedback}
                      onClick={() => {
                        playSfx && playSfx("tap");
                        setPicked(idx);
                      }}
                      className={`w-full text-left flex items-start gap-3 rounded-lg border px-3 py-2 transition-colors ${rowCls}`}
                    >
                      <span className="text-[11px] text-[#85858b] w-5 shrink-0 tabular-nums">L{idx + 1}</span>
                      <CppLine code={ln} className="whitespace-pre-wrap break-words leading-snug" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Mechanic: Code blocks */}
            {cur.type === "codeblocks" && (
              <div className="space-y-4">
                <div
                  ref={trayRef}
                  data-codeblocks-tray=""
                  className="min-h-[80px] rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 flex flex-wrap gap-2 items-center"
                >
                  {builtTokens.length === 0 ? (
                    <span className="text-xs text-[var(--text-muted)]">
                      Drag or tap blocks in order to assemble the logic
                    </span>
                  ) : (
                    <Reorder.Group
                      axis="x"
                      values={builtTokens}
                      onReorder={setBuiltTokens}
                      className="flex flex-wrap gap-2 items-center list-none p-0 m-0"
                    >
                      {builtTokens.map((tok, idx) => (
                        <ReorderCodeToken
                          key={tok.id}
                          tok={tok}
                          idx={idx}
                          disabled={!!feedback}
                          onRemove={(t) => {
                            playSfx && playSfx("tap");
                            setBuiltTokens((b) => b.filter((x) => x.id !== t.id));
                            setBankTokens((bk) => [...bk, t]);
                          }}
                        />
                      ))}
                    </Reorder.Group>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 justify-center">
                  {bankTokens.map((tok) => (
                    <DraggableBankToken
                      key={tok.id}
                      tok={tok}
                      disabled={!!feedback}
                      trayRef={trayRef}
                      onDropInTray={(t) => {
                        playSfx && playSfx("step");
                        setBankTokens((bk) => bk.filter((x) => x.id !== t.id));
                        setBuiltTokens((b) => (b.some((x) => x.id === t.id) ? b : [...b, t]));
                      }}
                      onTapAdd={(t) => {
                        playSfx && playSfx("tap");
                        setBankTokens((bk) => bk.filter((x) => x.id !== t.id));
                        setBuiltTokens((b) => [...b, t]);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : null}
      </main>

      {/* Pinned next-step bar for the story and visual-lab stages (the quiz has its own drawer below) */}
      {stage === "teach" && currentCard && (
        <LessonActionBar maxWidth="max-w-2xl">
          {teachIdx > 0 && (
            <DuoBtn variant="ghost" size="lg" onClick={goTeachBack} aria-label="Previous story step">
              <ArrowLeft size={16} strokeWidth={1.5} /> <span className="hidden min-[380px]:inline">Back</span>
            </DuoBtn>
          )}
          <DuoBtn variant="primary" size="lg" full onClick={goTeachNext}>
            {teachIdx < scratchCards.length - 1
              ? "Next step"
              : lesson.vizId
              ? "Open visual lab"
              : "Start practice"}
            <ArrowRight size={16} strokeWidth={1.5} />
          </DuoBtn>
        </LessonActionBar>
      )}
      {stage === "watch" && (
        <LessonActionBar>
          <DuoBtn
            variant="primary"
            size="lg"
            full
            onClick={() => {
              playSfx && playSfx("whoosh");
              setStage("quiz");
            }}
          >
            Continue to quiz <ArrowRight size={16} strokeWidth={1.5} />
          </DuoBtn>
        </LessonActionBar>
      )}

      {/* Bottom Action & Feedback Drawer */}
      <AnimatePresence>
        {stage === "quiz" && !outOfHearts && !reviewBridge && cur && (
          <motion.footer
            data-mentor-protected
            key={feedback ? `fb-${feedback.ok}-${doneCount}` : "action"}
            initial={{ y: 12, opacity: 0.96 }}
            animate={{ y: 0, opacity: 1, transition: APPLE_SPRING_SNAPPY }}
            style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom, 0px))" }}
            className={`fixed bottom-0 left-0 right-0 z-30 border-t transition-colors ${
              feedback
                ? feedback.ok
                  ? "bg-[var(--bg-surface)] border-[var(--sem-positive-border)]"
                  : "bg-[var(--bg-surface)] border-[var(--sem-negative-border)]"
                : "bg-[var(--bg-surface)] border-[var(--border-soft)]"
            }`}
          >
            <div className={`mx-auto max-w-3xl px-3.5 sm:px-4 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 ${feedback && !feedback.ok ? "animate-micro-shake" : ""}`}>
              {feedback ? (
                <>
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 animate-micro-pop ${
                        feedback.ok
                          ? "bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                          : "bg-[var(--sem-negative-soft)] text-[var(--sem-negative)]"
                      }`}
                    >
                      {feedback.ok ? <Check size={18} strokeWidth={1.8} className="animate-micro-icon-in" /> : <X size={18} strokeWidth={1.8} className="animate-micro-icon-in" />}
                    </div>
                    <div className="text-sm space-y-1">
                      <div className={`font-medium text-base ${feedback.ok ? "text-[var(--sem-positive)]" : "text-[var(--sem-negative)]"}`}>
                        {feedback.title}
                      </div>
                      {!feedback.ok && (
                        <div className="text-xs font-mono text-[var(--text-main)]">
                          Answer: <RichText text={feedback.correctAnswer} />
                        </div>
                      )}
                      {feedback.explain && (
                        <div className="text-xs text-[var(--text-secondary)]">
                          <RichText text={feedback.explain} />
                        </div>
                      )}
                      {onAskAI && (
                        <button
                          type="button"
                          data-mentor-entry
                          onClick={(event) => {
                            event.currentTarget.focus({ preventScroll: true });
                            onAskAI(`Explain simply: "${cur.prompt}" (Answer: ${feedback.correctAnswer})`, { send: true });
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary-ink)] hover:underline pt-0.5"
                        >
                          <MessageCircle size={14} strokeWidth={1.5} /> Ask AI Mentor why
                        </button>
                      )}
                    </div>
                  </div>
                  <DuoBtn variant={feedback.ok ? "primary" : "red"} size="md" onClick={handleContinue} className="sm:w-44 shrink-0">
                    {feedback.ok ? "Continue" : "Got it"}
                  </DuoBtn>
                </>
              ) : cur.type === "matchpairs" ? (
                <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                  Matched {matchedPairs.length}/{(cur.pairs || []).length} pairs · drag or tap left to right
                </div>
              ) : (
                <>
                  <div className="text-xs text-[var(--text-muted)] hidden sm:inline-flex items-center gap-2">
                    <span className="studio-keycap h-5 px-1.5 text-[10px]">Enter</span>
                    <span>
                      {cur.type === "codeblocks"
                        ? "Order blocks, then check"
                        : cur.type === "spotbug"
                        ? "Select the buggy line, then check"
                        : cur.type === "fillblank"
                        ? "Select the missing token, then check"
                        : "Select an option to check"}
                    </span>
                  </div>
                  <DuoBtn variant="primary" size="md" disabled={!canCheck()} onClick={handleCheck} className="w-full sm:w-44 ml-auto">
                    Check
                  </DuoBtn>
                </>
              )}
            </div>
          </motion.footer>
        )}
      </AnimatePresence>
    </div>
  );
}
