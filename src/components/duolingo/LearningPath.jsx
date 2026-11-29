import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  BookOpen, Check, Crown, Gift, Play, Trophy,
  Lock, ArrowRight, Terminal, ChevronDown,
} from "lucide-react";
import { DSA_SECTIONS, CPP_BASICS_SECTION, SUBJECT_PATHS } from "../../data/dsaCurriculum.js";
import { SEM3_CURRICULUM } from "../../data/sem3Curriculum.js";
import { DuoBtn, DuoProgressBar } from "./Mascot.jsx";
import { AppleSegmentedControl } from "./ApplePrimitives.jsx";
import { VIEW_VARIANTS } from "../../utils/appleMotion.js";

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
  "u9-l1": "Coat-check hooks numbered by math — and what the attendant does when two jackets want hook #4.",
  "u9-l2": "A giant spreadsheet of every city pair on Earth versus a tidy address book listing only actual roads.",
  "u10-l1": "Spilled coffee spreads in neat rings; a maze explorer picks one hallway and commits until hitting a dead end.",
  "u10-l2": "GPS routing with toll roads — plus why one shady road that pays you to drive on it breaks normal maps.",
  "u10-l3": "Wiring Wi-Fi across five neighborhoods using the cheapest cables possible without building useless loops.",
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
};

/**
 * Friendly visual focal moment inside the "Up Next" Studio Stage card.
 * Renders a real, domain-specific mini preview matching the lesson's vizId.
 */
function LessonStagePreview({ vizId, title = "" }) {
  const id = vizId || "complexity";

  const frameCls =
    "rounded-xl bg-[#141415] border border-white/[0.1] p-4 flex flex-col justify-between min-h-[144px] relative overflow-hidden";
  const gridBg = {
    backgroundImage: "radial-gradient(rgba(237,237,237,0.08) 1px, transparent 1px)",
    backgroundSize: "16px 16px",
  };

  if (id === "search" || id === "twopointer" || id === "slidingwindow" || id === "prefixsuffix" || id === "kadane") {
    const nums = id === "search" ? [2, 5, 9, 14, 21, 33] : [4, 7, 2, 9, 5, 1];
    const activeSet = id === "search" ? [3] : id === "slidingwindow" ? [1, 2, 3] : [1, 4];
    const caption =
      id === "search"
        ? "Check the middle first · toss the wrong half"
        : id === "slidingwindow"
        ? "Slide the 3-slot frame · add right, drop left"
        : "Two fingers closing in · one fast pass";
    return (
      <div className={frameCls} style={gridBg} aria-hidden="true">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#a1a1a6]">
          <span>Visual preview</span>
          <span className="text-[#60a5fa]">{id === "search" ? "Cut in half" : "Single sweep"}</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 my-3">
          {nums.map((n, i) => {
            const hl = activeSet.includes(i);
            const ptr = i === activeSet[0] ? (id === "search" ? "mid" : "L") : i === activeSet[activeSet.length - 1] && activeSet.length > 1 ? "R" : null;
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className={`text-[10px] font-mono h-3.5 ${ptr ? "text-[#f06438]" : "text-transparent"}`}>
                  {ptr || "."}
                </span>
                <div
                  className={`w-9 h-9 rounded-lg border font-mono text-xs font-medium flex items-center justify-center tabular-nums ${
                    hl
                      ? "bg-[#f06438]/20 border-[#f06438] text-[#ededed]"
                      : "bg-[#1e1e21] border-white/[0.1] text-[#a1a1a6]"
                  }`}
                >
                  {n}
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-[11px] font-mono text-[#85858b]">{caption}</div>
      </div>
    );
  }

  if (id === "linkedlist" || id === "advll" || id === "stackqueue") {
    const nodes = id === "stackqueue" ? ["Plate 1", "Plate 2", "Top: 3"] : ["Clue 1", "Clue 2", "Clue 3", "End"];
    return (
      <div className={frameCls} style={gridBg} aria-hidden="true">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#a1a1a6]">
          <span>{id === "stackqueue" ? "Plate stack preview" : "Scavenger-hunt chain"}</span>
          <span className="text-[#4cc38a]">Instant step</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 my-3">
          {nodes.map((val, i) => (
            <React.Fragment key={val}>
              <div
                className={`px-2.5 h-9 rounded-lg border font-mono text-xs font-medium flex items-center justify-center ${
                  i === 1
                    ? "bg-[#f06438]/20 border-[#f06438] text-[#ededed]"
                    : val === "End"
                    ? "bg-[#19191b] border-white/[0.08] text-[#85858b]"
                    : "bg-[#1e1e21] border-[#60a5fa]/40 text-[#ededed]"
                }`}
              >
                {val}
              </div>
              {i < nodes.length - 1 && <span className="font-mono text-xs text-[#60a5fa]">→</span>}
            </React.Fragment>
          ))}
        </div>
        <div className="text-[11px] font-mono text-[#85858b]">
          {id === "stackqueue" ? "Last plate stacked is the first plate grabbed" : "Each clue points straight to the next stop"}
        </div>
      </div>
    );
  }

  if (id === "treebst" || id === "balanced" || id === "heap" || id === "graphalgo" || id === "graphrep") {
    return (
      <div className={frameCls} style={gridBg} aria-hidden="true">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#a1a1a6]">
          <span>{id.includes("graph") ? "Route map preview" : "Branching preview"}</span>
          <span className="text-[#e5a93b]">Fast lookup</span>
        </div>
        <svg viewBox="0 0 220 76" className="w-full h-16 my-1">
          <line x1="110" y1="18" x2="62" y2="54" stroke="#f06438" strokeWidth="2" />
          <line x1="110" y1="18" x2="158" y2="54" stroke="rgba(237,237,237,0.22)" strokeWidth="1.5" />
          <line x1="62" y1="54" x2="158" y2="54" stroke="rgba(96,165,250,0.35)" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="110" cy="18" r="13" fill="#f06438" />
          <text x="110" y="22" textAnchor="middle" fill="#141415" fontSize="10" fontFamily="JetBrains Mono" fontWeight="600">20</text>
          <circle cx="62" cy="54" r="13" fill="#1e1e21" stroke="#4cc38a" strokeWidth="1.8" />
          <text x="62" y="58" textAnchor="middle" fill="#ededed" fontSize="10" fontFamily="JetBrains Mono">12</text>
          <circle cx="158" cy="54" r="13" fill="#1e1e21" stroke="#60a5fa" strokeWidth="1.8" />
          <text x="158" y="58" textAnchor="middle" fill="#ededed" fontSize="10" fontFamily="JetBrains Mono">34</text>
        </svg>
        <div className="text-[11px] font-mono text-[#85858b]">
          {id.includes("graph") ? "Find the quickest path between connected stops" : "Smaller left, bigger right — zero guessing"}
        </div>
      </div>
    );
  }

  if (id === "cppglance" || id === "promptlab" || id === "sepmlab" || id === "mllab") {
    const stages =
      id === "promptlab"
        ? ["Clear role", "Format", "Safety check"]
        : id === "sepmlab"
        ? ["Plan", "Bottleneck", "Launch"]
        : id === "mllab"
        ? ["Clean data", "Learn", "Test"]
        : ["Lockers", "Nickname", "Arrow"];
    return (
      <div className={frameCls} style={gridBg} aria-hidden="true">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#a1a1a6]">
          <span>Story to code</span>
          <span className="text-[#4cc38a]">3 simple steps</span>
        </div>
        <div className="flex items-center justify-center gap-2 my-3">
          {stages.map((st, i) => (
            <React.Fragment key={st}>
              <div
                className={`px-2.5 h-9 rounded-lg border font-mono text-[11px] font-medium flex items-center justify-center ${
                  i === 1
                    ? "bg-[#f06438]/20 border-[#f06438] text-[#ededed]"
                    : i === 2
                    ? "bg-[#4cc38a]/15 border-[#4cc38a]/50 text-[#4cc38a]"
                    : "bg-[#1e1e21] border-white/[0.12] text-[#ededed]"
                }`}
              >
                {st}
              </div>
              {i < stages.length - 1 && <span className="font-mono text-xs text-[#85858b]">→</span>}
            </React.Fragment>
          ))}
        </div>
        <div className="text-[11px] font-mono text-[#85858b] truncate">{title || "Real-life mental model first"}</div>
      </div>
    );
  }

  // Default & Big-O Complexity / Sorting growth comparison bars
  const bars = [
    { label: "1 step", pct: 18, color: "#4cc38a" },
    { label: "Halving", pct: 34, color: "#60a5fa" },
    { label: "1-by-1", pct: 58, color: "#e5a93b" },
    { label: "All pairs", pct: 94, color: "#f06438" },
  ];
  return (
    <div className={frameCls} style={gridBg} aria-hidden="true">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#a1a1a6]">
        <span>Effort comparison</span>
        <span className="text-[#f06438] tabular-nums">500 guests</span>
      </div>
      <div className="grid grid-cols-4 gap-2 items-end h-16 my-2 pt-2">
        {bars.map((b) => (
          <div key={b.label} className="flex flex-col items-center gap-1 h-full justify-end">
            <div
              className="w-full rounded-t-md"
              style={{ height: `${b.pct}%`, backgroundColor: b.color }}
            />
            <span className="text-[10px] font-mono text-[#a1a1a6] tabular-nums">{b.label}</span>
          </div>
        ))}
      </div>
      <div className="text-[11px] font-mono text-[#85858b]">1 locker check vs 500 wedding handshakes</div>
    </div>
  );
}

export function LearningPath({
  subject,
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

  const sem3Course = SEM3_CURRICULUM[subject] || null;

  // Quick-target subjects (German A1, React, Aptitude)
  if (subject !== "dsa" && !sem3Course) {
    const units = SUBJECT_PATHS[subject] || [];
    const meta = SUBJECT_TITLES[subject] || { eyebrow: "Study track", title: subject };
    return (
      <div className="space-y-8 pb-12">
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
                    className={`rounded-xl border transition-colors bg-[var(--bg-surface)] ${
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
  const allDsaSections = [CPP_BASICS_SECTION, ...DSA_SECTIONS];
  const statsForSec = (sec) => {
    const all = sec.units.flatMap((u) => u.lessons);
    const done = all.filter((l) => !!completedLessons[l.id]).length;
    return { done, total: all.length };
  };

  const sec0 = CPP_BASICS_SECTION;
  const sec1 = DSA_SECTIONS[0];
  const sec2 = DSA_SECTIONS[1];
  const s0Stats = statsForSec(sec0);
  const s1Stats = statsForSec(sec1);
  const s2Stats = statsForSec(sec2);

  const activeSecObj = dsaSection === "basics" ? sec0 : dsaSection === "dsa2" ? sec2 : sec1;
  const totalAllDone = s0Stats.done + s1Stats.done + s2Stats.done;
  const totalAllLessons = s0Stats.total + s1Stats.total + s2Stats.total;

  const trackValue = showAllDsa ? "all" : dsaSection;
  const sem3Stats = sem3Course ? statsForSec(sem3Course) : null;
  const sem3LabId = subject === "ai" ? "promptlab" : subject === "sepm" ? "sepmlab" : "mllab";

  const visibleSections = sem3Course
    ? [
        {
          id: sem3Course.id,
          title: sem3Course.title,
          badge: `${sem3Course.badge} · ${sem3Course.credits}`,
          langTag: sem3Course.langTag,
          units: sem3Course.units,
        },
      ]
    : showAllDsa
    ? allDsaSections
    : allDsaSections.filter((s) => s.id === activeSecObj.id);

  let firstNextLesson = null;
  let firstNextUnit = null;
  for (const sec of visibleSections) {
    for (const u of sec.units) {
      for (const l of u.lessons) {
        if (!completedLessons[l.id] && !firstNextLesson) {
          firstNextLesson = l;
          firstNextUnit = u;
        }
      }
    }
  }
  const firstNextLessonId = firstNextLesson?.id || null;

  const courseDoneCount = sem3Course ? sem3Stats.done : totalAllDone;
  const courseTotalCount = sem3Course ? sem3Stats.total : totalAllLessons;
  const activeUnitId = firstNextUnit?.id || visibleSections[0]?.units?.[0]?.id || null;
  const nextStoryHook = firstNextLesson
    ? LESSON_STORY_HOOKS[firstNextLesson.id] || VIZ_STORY_HOOKS[firstNextLesson.vizId] || firstNextLesson.subtitle
    : "";

  return (
    <div className="space-y-8 pb-12">
      {/* Quiet Studio Course Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="text-xs font-mono text-[var(--text-muted)]">
              {sem3Course ? `${sem3Course.credits} · Real-life examples first` : "Zero jargon · Stories before code"}
            </div>
            <h1 className="font-studio text-3xl font-medium text-[var(--text-main)] leading-tight">
              {sem3Course ? sem3Course.title : "Data Structures & Algorithms"}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] max-w-[60ch]">
              {sem3Course
                ? sem3Course.subtitle
                : "One short story, one moving picture, and one quick check at a time — zero textbook overload."}
            </p>
          </div>

          {sem3Course && (
            <div className="flex items-center gap-2 shrink-0">
              <DuoBtn
                variant="ghost"
                size="sm"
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
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {!sem3Course ? (
            <AppleSegmentedControl
              layoutId="dsa-track-seg"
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
                { id: "basics", label: "Start here", badge: `${s0Stats.done}/${s0Stats.total}` },
                { id: "dsa1", label: "Part 1", badge: `${s1Stats.done}/${s1Stats.total}` },
                { id: "dsa2", label: "Part 2", badge: `${s2Stats.done}/${s2Stats.total}` },
                { id: "all", label: "All", badge: `${totalAllDone}/${totalAllLessons}` },
              ]}
            />
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3 min-w-[160px] flex-1 sm:flex-initial sm:w-52">
            <DuoProgressBar value={courseDoneCount} max={courseTotalCount} color="green" height="h-1.5" className="flex-1" />
            <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums shrink-0">
              {courseDoneCount}/{courseTotalCount}
            </span>
          </div>
        </div>
      </header>

      {/* MOMENT 1: Up Next Interactive Studio Stage */}
      {firstNextLesson && firstNextUnit && (
        <section aria-label="Up next lesson" className="studio-card p-5 sm:p-6">
          <div className="grid gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-6 space-y-4">
              <div className="flex items-center gap-2">
                <span className="studio-keycap studio-keycap-accent h-6 px-2 text-[11px] font-medium">
                  Up next
                </span>
                <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                  Unit {String(firstNextUnit.unitNum).padStart(2, "0")} · +{firstNextLesson.xp} XP
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-studio text-2xl font-medium text-[var(--text-main)] leading-snug">
                  {firstNextLesson.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {nextStoryHook}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <DuoBtn
                  variant="primary"
                  size="md"
                  onClick={() => {
                    playSfx && playSfx("whoosh");
                    onStartLesson(firstNextLesson, firstNextUnit);
                  }}
                >
                  Start story <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </DuoBtn>
                <button
                  type="button"
                  onClick={() => {
                    playSfx && playSfx("tap");
                    onOpenGuidebook(firstNextUnit);
                  }}
                  className="inline-flex items-center gap-2 h-10 px-3 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  <BookOpen size={16} strokeWidth={1.5} aria-hidden="true" /> Unit notes
                </button>
              </div>
            </div>

            <div className="md:col-span-6">
              <LessonStagePreview vizId={firstNextLesson.vizId} title={firstNextLesson.title} />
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
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3.5 flex items-center justify-between gap-3">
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
                        className={`shrink-0 text-[var(--text-muted)] transition-transform ${isUnitOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playSfx && playSfx("tap");
                        onOpenGuidebook(unit);
                      }}
                      aria-label={`Open guidebook for ${unit.title}`}
                      className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] h-8 px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:border-[var(--border-strong)] transition-colors shrink-0"
                    >
                      <BookOpen size={14} strokeWidth={1.5} aria-hidden="true" /> Notes
                    </button>
                  </div>

                  {/* Stepped Vertical Lesson Rail (Shown when unit is expanded) */}
                  {isUnitOpen && (
                  <div className="border-l border-[var(--border-soft)] ml-4 pl-4 space-y-2">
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
                            className={`rounded-xl border transition-colors bg-[var(--bg-surface)] ${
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
                                    <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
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
                  )}
                </section>
              );
            })}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
