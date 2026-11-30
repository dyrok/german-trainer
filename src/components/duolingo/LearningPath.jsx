import React, { useState, useRef, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen, Check, Crown, Gift, Play, Trophy,
  Lock, ArrowRight, Terminal, ChevronDown, ChevronUp, ExternalLink, Loader2, Layers, RotateCcw,
} from "lucide-react";
import { DSA_SECTIONS, CPP_BASICS_SECTION, SUBJECT_PATHS } from "../../data/dsaCurriculum.js";
import { DuoBtn, DuoProgressBar } from "./Mascot.jsx";
import { AppleSegmentedControl, useLongPressMenu } from "./ApplePrimitives.jsx";
import { StoryIllustration, hasStoryIllustration } from "./StoryIllustrations.jsx";
import { STUDIO_EASE, VIEW_VARIANTS } from "../../utils/appleMotion.js";

const SUBJECT_TITLES = {
  dsa: { eyebrow: "Zero jargon · Real-life stories first", title: "Data Structures & Algorithms" },
  german: { eyebrow: "Everyday Goethe A1", title: "German A1 Course" },
  react: { eyebrow: "Interactive web interfaces", title: "React & Modern Hooks" },
  aptitude: { eyebrow: "Everyday math & logic", title: "Aptitude & Reasoning" },
};

const LESSON_STORY_HOOKS = {
  "u0-l1": "Computer memory works just like numbered gym lockers — except computers insist on numbering the first one zero.",
  "u0-l2": "Why photocopy a 400-page novel to fix one typo when you can just share the live Google Doc link instead?",
  "u0-l3": "You do not read every word on a restaurant menu to find pizza. Scan code in three quick jumps instead.",
  "u1-l1": "Opening one locker takes a second. Shaking hands with every guest at a 500-person wedding ruins your weekend.",
  "u1-l2": "When a task pauses to ask a smaller copy of itself for help, sticky notes pile up on your desk fast.",
  "u2-l1": "Nobody hunts for 'Zebra' starting on page 1. Rip the phonebook in half until the answer surrenders.",
  "u3-l1": "Bubble sort awkwardly swaps neighbors all night. Merge sort splits the deck and zips neat piles back together.",
  "u4-l1": "Cafeteria plates come off the top; coffee lines serve from the front. Mix those up and everyone gets angry.",
  "u4-l2": "Forget neatly numbered lockers. A linked list is a scavenger hunt where each clue hides the next address.",
  "u5-l1": "Think of a family tree with one strict seating rule: smaller numbers sit left, bigger numbers sit right.",
  "u6-l1": "Two friends start at opposite ends of a sorted bookshelf and walk inward until their books hit the exact price.",
  "u6-l2": "Slide a picture frame along a fence: add the new slat entering on the right, drop the one leaving on the left.",
  "u6-l3": "Your car odometer already tracks total miles — one quick subtraction tells you how far any leg of the trip was.",
  "u6-l4": "If a bad streak drags your score below zero, drop the baggage and start fresh at the very next stop.",
  "u7-l1": "Merging two tidy lines of kids by always picking the shorter kid up front — zero extra chairs required.",
  "u7-l2": "Reversing a conga line without losing half the party: grab the next person's hand before you turn around.",
  "u7-l3": "Put a jogger and a sprinter on a circular track. If there is a loop, the sprinter eventually laps the jogger.",
  "u7-l4": "Give one friend a three-step head start; when they hit the finish line, you stand right behind the target.",
  "u8-l1": "Walk around a tree and decide whether to say hello before meeting the kids, between them, or after.",
  "u8-l2": "Replacing a departing manager without causing office chaos: promote the closest qualified person from the right team.",
  "u8-l3": "A hanging baby mobile that swings heavy branches back up whenever one side starts tilting too far.",
  "u8-l4": "An ER triage board where the biggest emergency always stays at the top without sorting the whole waiting room.",
  "u9-l1": "Coat-check hooks numbered by remainder math — and what happens when ticket 14 hits busy hook #2 and probes to #3.",
  "u9-l2": "A giant spreadsheet of every city pair on Earth versus a tidy address book listing only actual roads.",
  "u10-l1": "Spilled coffee spreads in neat rings; a maze explorer picks one hallway and commits until hitting a dead end.",
  "u10-l2": "GPS routing with toll roads — plus why one shady road that pays you to drive on it breaks normal maps.",
  "u10-l3": "Wiring Wi-Fi across five neighborhoods using the cheapest cables possible without building useless loops.",
  "pp-u1-l1": "Estimating placement odds from 215 real seniors using 12 pre-interview facts — never claiming destiny.",
  "pp-u1-l2": "All 67 blank salaries belong to Not Placed students. Drop salary and sl_no so the model cannot cheat.",
  "pp-u2-l1": "148 Placed (68.8%) vs 67 Not Placed (31.2%), a +14.2-point 10th-marks gap, and Mkt&Fin 79.2% vs Mkt&HR 55.8%.",
  "pp-u2-l2": "Lock away 43 test students first, then fit StandardScaler and OneHotEncoder inside one Pipeline on 172 train rows.",
  "pp-u3-l1": "Head-to-head on the exact same 172 rows: Random Forest (91.8% F1) beats Logistic (89.3%) and Decision Tree (79.2%).",
  "pp-u3-l2": "38 right out of 43 test students, then 5-Fold Stratified Cross-Validation holding steady at 91.2% ± 2.2% F1.",
  "pp-u4-l1": "10th (25.2%), Degree (18.7%), and 12th (15.4%) marks drive 59.3% of Random Forest splits — importance is not causation.",
  "pp-u4-l2": "Dropping gender keeps Recall locked at 93.3% (F1 88.9%) — exploratory check only, never for real hiring.",
  "pp-u5-l1": "Saving preprocessing + 100 trees inside one placepredict_model.pkl so placepredicter.streamlit.app has zero skew.",
  "pp-u5-l2": "Live Strong (80/80/75/Yes/85) vs Weak (45/45/50/No/50) demo plus crisp answers to Sir Karan's 4 toughest questions.",
  "lru-u1-l1": "Your desk fits 8 books, the library is a 50-second walk. Welcome to caching: hits, misses and evictions.",
  "lru-u1-l2": "A fridge that fits 2 boxes: LRU tosses the Biryani nobody touched, FIFO tosses the Pizza you just ate from.",
  "lru-u2-l1": "A bouncer's clipboard plus a party conga line: how LRU finds anyone instantly and knows who's oldest.",
  "lru-u2-l2": "A 2-seat sofa, 9 moves, 2 people kicked off: the exact story ./cache_eval --trace prints.",
  "lru-u3-l1": "A canteen tray rack that ignores who just used a tray, and a waiter who never writes anything down.",
  "lru-u3-l2": "Regulars, tourists, a group too big for the counter, and someone reading the whole menu.",
  "lru-u4-l1": "Same track for every runner, ignore the warm-up lap, keep the middle of 5 timed laps.",
  "lru-u4-l2": "LRU wins with regulars, ties with tourists, and nobody wins a loop bigger than the cache.",
  "lru-u5-l1": "Three commands turn the recipe into a program, print the trace, and write the results CSV.",
  "lru-u5-l2": "Seven crash tests, one invariant checker, and the viva answers that matter.",
};

const VIZ_STORY_HOOKS = {
  cppglance: "Translate strange coding symbols into lockers, nicknames, and street signs in ten calm minutes.",
  complexity: "Opening one locker takes a second. Shaking hands with every wedding guest ruins your evening.",
  search: "Nobody flips a dictionary page by page for 'Zebra'. Cut the book in half and finish in seconds.",
  sorting: "How to tidy a messy stack of receipts without losing your afternoon.",
  stackqueue: "Cafeteria plate stacks versus morning coffee lines — order changes everything.",
  linkedlist: "A paper-clue scavenger hunt where each note points straight to the next hiding spot.",
  twopointer: "Two friends walking inward from opposite ends of a sorted shelf so nobody checks the same pair twice.",
  slidingwindow: "Look through a moving cardboard frame instead of recounting the whole row every step.",
  prefixsuffix: "Use a car-odometer trick so any slice total takes one instant subtraction.",
  kadane: "Know the exact moment to walk away from a losing streak and start fresh.",
  advll: "Flipping chains, catching infinite roundabouts, and rewiring links without dropping the tail.",
  treebst: "How branching charts sort data automatically so searching feels like playing 20 Questions.",
  balanced: "Self-leveling trees that refuse to lean into a slow, wobbly tower.",
  heap: "Keep the top priority on deck in instant time inside one plain numbered row.",
  hashing: "Magic coat-check math that jumps straight to your jacket without checking every hanger.",
  graphrep: "How computers draw road maps, social networks, and flight routes behind the scenes.",
  graphalgo: "Water ripples, cave tunnels, and GPS shortcuts explained visually step by step.",
  promptlab: "Give AI a clear recipe and a safety checklist so it stops improvising wild answers.",
  sepmlab: "Why chopping onions faster will not serve dinner sooner if the roast still needs an hour.",
  mllab: "Teaching a computer to spot real patterns instead of memorizing last year's practice test.",
  placepredictlab: "90-minute walkthrough of Group 09's campus placement ML project — from salary leakage to live Streamlit app.",
  lrulab: "60-minute walkthrough of the LRU Cache Policy Evaluator: LRU vs FIFO vs No Cache, benchmarks, and how to run and test it.",
};

const ALL_DSA_SECTIONS = [CPP_BASICS_SECTION, ...DSA_SECTIONS];

export const LearningPath = React.memo(function LearningPath({
  subject,
  sem3Course = null,
  sem3Loading = false,
  dsaSection = "dsa1",
  onChangeDsaSection,
  completedLessons = {},
  openedChests = {},
  onStartLesson,
  onOpenGuidebook,
  onClaimChest,
  onOpenTarget,
  onOpenCode100,
  onOpenLabs,
  playSfx,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [showAllDsa, setShowAllDsa] = useState(false);
  const [expandedUnits, setExpandedUnits] = useState({});
  const [lockedChestNotice, setLockedChestNotice] = useState(null);
  const currentRef = useRef(null);

  const dsaStats = useMemo(() => {
    const countSec = (sec) => {
      let total = 0;
      let done = 0;
      for (const u of sec.units) {
        for (const l of u.lessons) {
          total++;
          if (completedLessons[l.id]) done++;
        }
      }
      return { done, total };
    };
    const s0 = countSec(CPP_BASICS_SECTION);
    const s1 = countSec(DSA_SECTIONS[0]);
    const s2 = countSec(DSA_SECTIONS[1]);
    return {
      s0,
      s1,
      s2,
      totalDone: s0.done + s1.done + s2.done,
      totalLessons: s0.total + s1.total + s2.total,
    };
  }, [completedLessons]);

  const sem3Stats = useMemo(() => {
    if (!sem3Course) return null;
    let total = 0;
    let done = 0;
    for (const u of sem3Course.units) {
      for (const l of u.lessons) {
        total++;
        if (completedLessons[l.id]) done++;
      }
    }
    return { done, total };
  }, [sem3Course, completedLessons]);

  const visibleSections = useMemo(() => {
    if (sem3Course) {
      return [
        {
          id: sem3Course.id,
          title: sem3Course.title,
          badge: `${sem3Course.badge} · ${sem3Course.credits}`,
          langTag: sem3Course.langTag,
          units: sem3Course.units,
        },
      ];
    }
    if (showAllDsa) return ALL_DSA_SECTIONS;
    const activeSecObj = dsaSection === "basics" ? CPP_BASICS_SECTION : dsaSection === "dsa2" ? DSA_SECTIONS[1] : DSA_SECTIONS[0];
    return [activeSecObj];
  }, [sem3Course, showAllDsa, dsaSection]);

  const { firstNextLesson, firstNextUnit } = useMemo(() => {
    for (const sec of visibleSections) {
      for (const u of sec.units) {
        for (const l of u.lessons) {
          if (!completedLessons[l.id]) {
            return { firstNextLesson: l, firstNextUnit: u };
          }
        }
      }
    }
    return { firstNextLesson: null, firstNextUnit: null };
  }, [visibleSections, completedLessons]);

  // Long-press (touch) / right-click (mouse) quick actions for lessons, units and path nodes.
  const { bindMenu, menuNode } = useLongPressMenu();
  const pad2 = (n) => String(n).padStart(2, "0");
  const sfx = (name) => playSfx && playSfx(name);

  const lessonMenu = (lesson, unit, isDone) => ({
    title: lesson.title,
    subtitle: `Unit ${pad2(unit.unitNum)} · ${isDone ? "Completed" : `+${lesson.xp} XP`}`,
    items: [
      {
        id: "start",
        label: isDone ? "Review lesson" : "Start lesson",
        icon: isDone ? RotateCcw : Play,
        tone: "accent",
        onSelect: () => {
          sfx("whoosh");
          setSelectedId(null);
          onStartLesson(lesson, unit);
        },
      },
      lesson.vizId &&
        onOpenTarget && {
          id: "lab",
          label: "Open visual lab",
          icon: Layers,
          onSelect: () => {
            sfx("tap");
            onOpenTarget("viz:" + lesson.vizId);
          },
        },
      {
        id: "notes",
        label: "Unit notes",
        icon: BookOpen,
        onSelect: () => {
          sfx("tap");
          onOpenGuidebook(unit);
        },
      },
    ],
  });

  const unitMenu = (unit, isUnitOpen, unitDone) => {
    const next = unit.lessons.find((l) => !completedLessons[l.id]);
    return {
      title: unit.title,
      subtitle: `Unit ${pad2(unit.unitNum)} · ${unitDone}/${unit.lessons.length} done`,
      items: [
        next && {
          id: "next",
          label: unitDone === 0 ? "Start unit" : "Continue unit",
          icon: Play,
          tone: "accent",
          onSelect: () => {
            sfx("whoosh");
            onStartLesson(next, unit);
          },
        },
        {
          id: "toggle",
          label: isUnitOpen ? "Hide lessons" : "Show lessons",
          icon: isUnitOpen ? ChevronUp : ChevronDown,
          onSelect: () => setExpandedUnits((prev) => ({ ...prev, [unit.id]: !isUnitOpen })),
        },
        {
          id: "notes",
          label: "Unit notes",
          icon: BookOpen,
          onSelect: () => {
            sfx("tap");
            onOpenGuidebook(unit);
          },
        },
      ],
    };
  };

  const nodeMenu = (node, unit) => ({
    title: node.title,
    subtitle: `Unit ${pad2(unit.unitNum)} · +${node.xp} XP`,
    items: [
      {
        id: "start",
        label: node.kind === "boss" ? "Start boss check" : "Start",
        icon: node.kind === "boss" ? Trophy : Play,
        tone: "accent",
        onSelect: () => {
          sfx("whoosh");
          onOpenTarget(node.target);
        },
      },
      unit.guidebook && {
        id: "guide",
        label: "Guidebook",
        icon: BookOpen,
        onSelect: () => {
          sfx("tap");
          onOpenGuidebook(unit);
        },
      },
    ],
  });

  if (sem3Loading) {
    return (
      <div className="studio-card p-8 flex items-center justify-center gap-3 text-sm text-[var(--text-muted)]">
        <Loader2 size={18} strokeWidth={1.5} className="animate-spin text-[var(--accent-primary)]" />
        <span>Loading course curriculum…</span>
      </div>
    );
  }

  // Quick-target subjects (German A1, React, Aptitude)
  if (subject !== "dsa" && !sem3Course) {
    const units = SUBJECT_PATHS[subject] || [];
    const meta = SUBJECT_TITLES[subject] || { eyebrow: "Study track", title: subject };
    return (
      <div className="space-y-8 pb-12">
        {menuNode}
        <header className="space-y-2 border-b border-[var(--border-soft)] pb-6">
          <div className="text-xs font-mono text-[var(--text-muted)]">{meta.eyebrow}</div>
          <h1 className="font-studio text-3xl font-medium text-[var(--text-main)] leading-tight">
            {meta.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-[60ch]">
            Work sequentially through each module, review the unit reference before quizzes, and test recall directly.
          </p>
        </header>

        {units.map((unit) => (
          <section key={unit.id} className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                  Unit {String(unit.unitNum).padStart(2, "0")}
                </div>
                <h2 className="font-studio text-xl font-medium text-[var(--text-main)] mt-1 leading-snug">
                  {unit.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-0.5">{unit.subtitle}</p>
              </div>
              {unit.guidebook && (
                <button
                  type="button"
                  onClick={() => {
                    playSfx && playSfx("tap");
                    onOpenGuidebook(unit);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] h-9 px-3 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-subtle)] transition-colors shrink-0"
                >
                  <BookOpen size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--text-muted)]" /> Guidebook
                </button>
              )}
            </div>

            <div className="border-l border-[var(--border-soft)] ml-4 pl-4 space-y-2">
              {unit.nodes.map((node, idx) => {
                const isSelected = selectedId === node.id;
                const isBoss = node.kind === "boss";
                return (
                  <div
                    key={node.id}
                    {...bindMenu(() => nodeMenu(node, unit))}
                    className={`no-callout rounded-xl border transition-colors bg-[var(--bg-surface)] ${
                      isSelected
                        ? "border-[var(--accent-primary)]"
                        : "border-[var(--border-soft)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          playSfx && playSfx("tap");
                          setSelectedId(isSelected ? null : node.id);
                        }}
                        className="flex-1 min-w-0 flex items-center gap-3 text-left"
                      >
                        <span
                          className={`studio-keycap w-8 h-8 text-xs font-medium shrink-0 ${
                            isBoss ? "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]" : ""
                          }`}
                        >
                          {isBoss ? <Trophy size={16} strokeWidth={1.5} aria-hidden="true" /> : String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-[var(--text-main)] truncate">
                            {node.title}
                          </span>
                          <span className="block text-xs text-[var(--text-muted)] truncate mt-0.5">
                            {node.subtitle}
                          </span>
                        </span>
                      </button>

                      <DuoBtn
                        variant={isBoss ? "gold" : "primary"}
                        size="sm"
                        onClick={() => {
                          playSfx && playSfx("whoosh");
                          onOpenTarget(node.target);
                        }}
                      >
                        {isBoss ? "Boss check" : `Start · +${node.xp} XP`}
                      </DuoBtn>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    );
  }

  // Unified stepped course data (Sem 3 or C++ DSA 1 & 2)
  const { s0: s0Stats, s1: s1Stats, s2: s2Stats, totalDone: totalAllDone, totalLessons: totalAllLessons } = dsaStats;

  const trackValue = showAllDsa ? "all" : dsaSection;
  const sem3LabId =
    subject === "ai"
      ? "promptlab"
      : subject === "sepm"
      ? "sepmlab"
      : subject === "placepredict"
      ? "placepredictlab"
      : subject === "lru"
      ? "lrulab"
      : "mllab";

  const firstNextLessonId = firstNextLesson?.id || null;

  const courseDoneCount = sem3Course ? sem3Stats.done : totalAllDone;
  const courseTotalCount = sem3Course ? sem3Stats.total : totalAllLessons;
  const activeUnitId = firstNextUnit?.id || visibleSections[0]?.units?.[0]?.id || null;
  const nextStoryHook = firstNextLesson
    ? LESSON_STORY_HOOKS[firstNextLesson.id] || VIZ_STORY_HOOKS[firstNextLesson.vizId] || firstNextLesson.subtitle
    : "";

  return (
    <div className="space-y-5 sm:space-y-8 pb-8 sm:pb-12">
      {menuNode}
      {/* Quiet Studio Course Header */}
      <header className="space-y-3 sm:space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div className="min-w-0 space-y-1">
            <div className="text-[11px] sm:text-xs font-mono text-[var(--text-muted)]">
              {sem3Course ? `${sem3Course.credits} · Real-life examples first` : "Zero jargon · Stories before code"}
            </div>
            <h1 className="font-studio text-2xl sm:text-3xl font-medium text-[var(--text-main)] leading-tight">
              {sem3Course ? sem3Course.title : "Data Structures & Algorithms"}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-[60ch] leading-relaxed">
              {sem3Course
                ? sem3Course.subtitle
                : "One short story, one moving picture, and one quick check at a time — zero textbook overload."}
            </p>
          </div>

          {sem3Course && (
            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              {sem3Course.liveUrl && (
                <a
                  href={sem3Course.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="duo-btn flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] h-9 px-3 text-xs font-medium text-[var(--accent-primary-ink)]"
                >
                  Live app <ExternalLink size={14} strokeWidth={1.5} aria-hidden="true" />
                </a>
              )}
              <DuoBtn
                variant="ghost"
                size="sm"
                className="flex-1 sm:flex-initial"
                onClick={() => {
                  playSfx && playSfx("tap");
                  onOpenTarget && onOpenTarget("viz:" + sem3LabId);
                }}
              >
                <Terminal size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--text-muted)]" /> Visual lab
              </DuoBtn>
            </div>
          )}
        </div>

        {/* Track Switcher + Progress */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 pt-0.5">
          {!sem3Course ? (
            <AppleSegmentedControl
              layoutId="dsa-track-seg"
              fullWidthMobile
              value={trackValue}
              onChange={(val) => {
                playSfx && playSfx("whoosh");
                if (val === "all") {
                  setShowAllDsa(true);
                } else {
                  setShowAllDsa(false);
                  onChangeDsaSection(val);
                }
              }}
              items={[
                { id: "basics", label: "Start here", shortLabel: "Start", badge: `${s0Stats.done}/${s0Stats.total}` },
                { id: "dsa1", label: "Part 1", badge: `${s1Stats.done}/${s1Stats.total}` },
                { id: "dsa2", label: "Part 2", badge: `${s2Stats.done}/${s2Stats.total}` },
                { id: "all", label: "All", badge: `${totalAllDone}/${totalAllLessons}` },
              ]}
            />
          ) : (
            <div className="hidden sm:block" />
          )}

          <div className="flex items-center gap-2.5 w-full sm:w-52">
            <DuoProgressBar value={courseDoneCount} max={courseTotalCount} color="green" height="h-1.5" className="flex-1" />
            <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums shrink-0">
              {courseDoneCount}/{courseTotalCount}
            </span>
          </div>
        </div>
      </header>

      {/* MOMENT 1: Up Next Interactive Studio Stage */}
      {firstNextLesson && firstNextUnit && (
        <section aria-label="Up next lesson" className="studio-card p-4 sm:p-6">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-6 space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2">
                <span className="studio-keycap studio-keycap-accent h-6 px-2 text-[11px] font-medium">
                  Up next
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                  Unit {String(firstNextUnit.unitNum).padStart(2, "0")} · +{firstNextLesson.xp} XP
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-studio text-xl sm:text-2xl font-medium text-[var(--text-main)] leading-snug">
                  {firstNextLesson.title}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {nextStoryHook}
                </p>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 pt-0.5">
                <DuoBtn
                  variant="primary"
                  size="md"
                  className="flex-1 sm:flex-initial"
                  onClick={() => {
                    playSfx && playSfx("whoosh");
                    onStartLesson(firstNextLesson, firstNextUnit);
                  }}
                >
                  Start story <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" className="micro-arrow" />
                </DuoBtn>
                <button
                  type="button"
                  onClick={() => {
                    playSfx && playSfx("tap");
                    onOpenGuidebook(firstNextUnit);
                  }}
                  className="duo-btn inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-subtle)] shrink-0"
                >
                  <BookOpen size={16} strokeWidth={1.5} aria-hidden="true" /> Notes
                </button>
              </div>
            </div>

            <div className="md:col-span-6">
              {hasStoryIllustration(firstNextLesson.id, firstNextLesson.vizId, true) ? (
                <StoryIllustration lessonId={firstNextLesson.id} vizId={firstNextLesson.vizId} compact />
              ) : (
                <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 space-y-2.5 min-h-[144px] flex flex-col justify-between">
                  <div className="text-[11px] font-mono text-[var(--accent-primary-ink)]">
                    {firstNextUnit.co ? `${firstNextUnit.co} · Interactive lesson` : "Interactive lesson"}
                  </div>
                  <div className="text-sm font-medium text-[var(--text-main)] leading-snug">
                    {firstNextLesson.keyIdea?.summary || firstNextLesson.subtitle}
                  </div>
                  <div className="text-xs font-mono text-[var(--text-muted)]">
                    Story · Live visual · Active check
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Stepped Curriculum Units (Current unit open; upcoming units collapsed to avoid overload) */}
      <motion.div
        key={sem3Course ? `sem3-${subject}` : trackValue}
        variants={VIEW_VARIANTS}
        initial="initial"
        animate="animate"
        className="space-y-4"
      >
        {visibleSections.map((sec) => (
          <div key={sec.id} className="space-y-4">
            {showAllDsa && (
              <div className="pt-2 border-t border-[var(--border-soft)]">
                <div className="text-xs font-mono font-medium text-[var(--accent-primary-ink)]">
                  {sec.title}
                </div>
              </div>
            )}

            {sec.units.map((unit) => {
              const unitDone = unit.lessons.filter((l) => !!completedLessons[l.id]).length;
              const regularLessons = unit.lessons.filter((l) => l.kind !== "boss");
              const regularDone = regularLessons.filter((l) => !!completedLessons[l.id]).length;
              const chestUnlocked = regularLessons.length > 0 && regularDone >= regularLessons.length;
              const chestId = `chest-${unit.id}`;
              const chestOpened = !!openedChests[chestId];
              const isUnitOpen =
                expandedUnits[unit.id] !== undefined
                  ? expandedUnits[unit.id]
                  : unit.id === activeUnitId;

              return (
                <section key={unit.id} className="space-y-3">
                  <div
                    {...bindMenu(() => unitMenu(unit, isUnitOpen, unitDone))}
                    className="no-callout rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      aria-expanded={isUnitOpen}
                      onClick={() => {
                        playSfx && playSfx("tap");
                        setExpandedUnits((prev) => ({ ...prev, [unit.id]: !isUnitOpen }));
                      }}
                      className="flex-1 min-w-0 flex items-center gap-3 text-left group"
                    >
                      <span className={`studio-keycap w-8 h-8 text-xs font-medium shrink-0 ${unit.id === activeUnitId ? "studio-keycap-accent" : ""}`}>
                        {String(unit.unitNum).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-studio text-base sm:text-lg font-medium text-[var(--text-main)] leading-snug group-hover:text-[var(--accent-primary-ink)] transition-colors">
                            {unit.title}
                          </h2>
                          <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                            {unitDone}/{unit.lessons.length}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                          {unit.subtitle}
                        </p>
                      </div>
                      <ChevronDown
                        size={16}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className={`shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${isUnitOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playSfx && playSfx("tap");
                        onOpenGuidebook(unit);
                      }}
                      aria-label={`Open guidebook for ${unit.title}`}
                      className="duo-btn hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] h-8 px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:border-[var(--border-strong)] shrink-0"
                    >
                      <BookOpen size={14} strokeWidth={1.5} aria-hidden="true" /> Notes
                    </button>
                  </div>

                  {/* Stepped Vertical Lesson Rail (Animated accordion expand/collapse) */}
                  <AnimatePresence initial={false}>
                  {isUnitOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1, transition: { duration: 0.24, ease: STUDIO_EASE } }}
                    exit={{ height: 0, opacity: 0, transition: { duration: 0.16, ease: STUDIO_EASE } }}
                    className="overflow-hidden"
                  >
                  <div className="border-l border-[var(--border-soft)] ml-3 sm:ml-4 pl-3 sm:pl-4 space-y-2 py-0.5">
                    {unit.lessons.map((lesson, idx) => {
                      const isDone = !!completedLessons[lesson.id];
                      const isCurrent = lesson.id === firstNextLessonId;
                      const isBoss = lesson.kind === "boss";
                      const isSelected = selectedId === lesson.id;
                      const showChestHere = isBoss && unit.lessons.length >= 3;
                      const expanded = isSelected;

                      return (
                        <React.Fragment key={lesson.id}>
                          {showChestHere && (
                            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`studio-keycap w-8 h-8 shrink-0 ${
                                    chestUnlocked && !chestOpened
                                      ? "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]"
                                      : ""
                                  }`}
                                >
                                  {chestOpened || chestUnlocked ? (
                                    <Gift size={16} strokeWidth={1.5} aria-hidden="true" />
                                  ) : (
                                    <Lock size={16} strokeWidth={1.5} aria-hidden="true" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <div className="text-sm font-medium text-[var(--text-main)]">
                                    Unit milestone reward (+25 gems)
                                  </div>
                                  <div className="text-xs text-[var(--text-muted)]">
                                    {chestOpened
                                      ? "Claimed for this unit"
                                      : chestUnlocked
                                      ? "All lessons complete · ready to claim"
                                      : `Finish ${regularLessons.length - regularDone} more lesson(s) to unlock`}
                                  </div>
                                </div>
                              </div>

                              {!chestOpened && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!chestUnlocked) {
                                      playSfx && playSfx("locked");
                                      setLockedChestNotice({ chestId, done: regularDone, total: regularLessons.length });
                                      return;
                                    }
                                    setLockedChestNotice(null);
                                    onClaimChest(chestId, unit);
                                  }}
                                  aria-label={
                                    chestUnlocked
                                      ? "Claim unit milestone +25 gems"
                                      : `Unit milestone locked: finish ${regularLessons.length} lessons first`
                                  }
                                  className={`rounded-lg h-9 px-3 text-xs font-medium font-mono tabular-nums transition-colors ${
                                    chestUnlocked
                                      ? "bg-[var(--sem-warn)] text-white hover:opacity-90"
                                      : "border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-muted)]"
                                  }`}
                                >
                                  {chestUnlocked ? "Claim +25 gems" : `${regularDone}/${regularLessons.length}`}
                                </button>
                              )}

                              {lockedChestNotice?.chestId === chestId && !chestUnlocked && (
                                <div className="w-full text-xs font-medium text-[var(--sem-warn)] pl-11">
                                  Finish {lockedChestNotice.total - lockedChestNotice.done} more lesson(s) to unlock +25 gems
                                </div>
                              )}
                            </div>
                          )}

                          <div
                            ref={isCurrent ? currentRef : undefined}
                            {...bindMenu(() => lessonMenu(lesson, unit, isDone))}
                            className={`no-callout studio-interactive rounded-xl border bg-[var(--bg-surface)] ${
                              isCurrent
                                ? "border-[var(--accent-primary-border)]"
                                : isSelected
                                ? "border-[var(--border-strong)]"
                                : "border-[var(--border-soft)] hover:border-[var(--border-strong)]"
                            }`}
                          >
                            <div
                              className={`flex px-4 py-3 ${
                                expanded
                                  ? "flex-col sm:flex-row sm:items-center gap-3"
                                  : "items-center gap-3"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  playSfx && playSfx("tap");
                                  setSelectedId(isSelected ? null : lesson.id);
                                }}
                                aria-label={`${lesson.title}${isDone ? " (completed)" : ""}`}
                                className="flex-1 min-w-0 flex items-center gap-3 text-left"
                              >
                                <span
                                  className={`studio-keycap w-8 h-8 text-xs font-medium shrink-0 ${
                                    isDone
                                      ? "border-[var(--sem-positive-border)] bg-[var(--sem-positive-soft)] text-[var(--sem-positive)]"
                                      : isCurrent
                                      ? "studio-keycap-accent"
                                      : isBoss
                                      ? "border-[var(--sem-warn-border)] bg-[var(--sem-warn-soft)] text-[var(--sem-warn)]"
                                      : ""
                                  }`}
                                >
                                  {isDone ? (
                                    isBoss ? (
                                      <Crown size={16} strokeWidth={1.5} aria-hidden="true" />
                                    ) : (
                                      <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                                    )
                                  ) : isBoss ? (
                                    <Trophy size={16} strokeWidth={1.5} aria-hidden="true" />
                                  ) : isCurrent ? (
                                    <Play size={14} strokeWidth={1.5} className="ml-0.5" aria-hidden="true" />
                                  ) : (
                                    String(idx + 1).padStart(2, "0")
                                  )}
                                </span>

                                <span className="min-w-0 flex-1">
                                  <span className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-medium text-[var(--text-main)] leading-snug">
                                      {lesson.title}
                                    </span>
                                    {isCurrent && (
                                      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--accent-primary-ink)]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
                                        Up next
                                      </span>
                                    )}
                                    {isBoss && (
                                      <span className="rounded-md bg-[var(--sem-warn-soft)] px-2 py-0.5 text-[11px] font-mono text-[var(--sem-warn)]">
                                        Boss review
                                      </span>
                                    )}
                                  </span>
                                  <span className="block text-xs text-[var(--text-muted)] mt-0.5 line-clamp-1">
                                    {lesson.subtitle}
                                  </span>
                                </span>
                              </button>

                              <div
                                className={`flex items-center gap-2 shrink-0 ${
                                  expanded ? "w-full sm:w-auto justify-end pl-11 sm:pl-0" : ""
                                }`}
                              >
                                {expanded ? (
                                  <DuoBtn
                                    variant={isBoss ? "gold" : "primary"}
                                    size="sm"
                                    onClick={() => {
                                      playSfx && playSfx("whoosh");
                                      setSelectedId(null);
                                      onStartLesson(lesson, unit);
                                    }}
                                  >
                                    {isDone ? "Review · +10 XP" : `Start · +${lesson.xp} XP`}
                                    <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" className="micro-arrow" />
                                  </DuoBtn>
                                ) : (
                                  <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                                    +{lesson.xp} XP
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                  </motion.div>
                  )}
                  </AnimatePresence>
                </section>
              );
            })}
          </div>
        ))}
      </motion.div>
    </div>
  );
});
