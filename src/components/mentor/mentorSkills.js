import {
  CalendarClock, Camera, ClipboardCheck, Compass, FileCode2, FolderOpen, GraduationCap,
  ListChecks, Mic, Table2, Zap,
} from "lucide-react";

/**
 * What Mentor can do, in plain words. Shown as a list in the empty chat and as a "/" menu in the composer.
 * kind "send"   : tap sends the prompt now
 *      "fill"   : tap puts the prompt in the box so the learner can finish it
 *      "image"  : tap opens the photo picker and puts the prompt in the box
 *      "file"   : tap opens the file picker and puts the prompt in the box
 * `subjects` limits where it is highlighted first; everything stays available everywhere.
 */
export const MENTOR_SKILLS = [
  {
    id: "viva", slash: "viva", icon: GraduationCap, title: "Mock viva",
    hint: "One viva question at a time, with feedback on your answer.",
    kind: "send", prompt: "Start a mock viva for my current course.",
    subjects: ["s2_sepm", "s2_ml", "s2_ai", "s2_dsa2", "dsa", "lru", "placepredict"],
  },
  {
    id: "plan", slash: "plan", icon: CalendarClock, title: "Study plan",
    hint: "A time-boxed plan until your exam.",
    kind: "fill", prompt: "Make a study plan. My exam is in 5 hours.",
  },
  {
    id: "trace", slash: "trace", icon: Table2, title: "Edit distance table",
    hint: "The DP table and one traceback for two strings and costs.",
    kind: "fill", prompt: "Trace edit distance from \"cat\" to \"cut\" with insert 1, delete 1, substitute 5.",
    subjects: ["s2_dsa2", "dsa"],
  },
  {
    id: "prep", slash: "prep", icon: ClipboardCheck, title: "Final submission prep",
    hint: "Run steps, code tour, numbers, viva answers, traps.",
    kind: "send", prompt: "Open the final submission prep notes.",
    subjects: ["s2_sepm", "s2_ml", "s2_ai", "s2_dsa2"],
  },
  {
    id: "workspace", slash: "workspace", icon: FolderOpen, title: "Case #148 workspace",
    hint: "Open the DSA II project workspace.",
    kind: "send", prompt: "Open the Case #148 project workspace.",
    subjects: ["s2_dsa2"],
  },
  {
    id: "quiz", slash: "quiz", icon: ListChecks, title: "Quiz me",
    hint: "A quick quiz on this course or a topic.",
    kind: "send", prompt: "Give me a quick 5-question quiz.",
  },
  {
    id: "screenshot", slash: "explain", icon: Camera, title: "Explain a screenshot",
    hint: "Attach a screenshot or photo and I walk through it.",
    kind: "image", prompt: "Explain this step by step and tell me the one thing to do next.",
  },
  {
    id: "review", slash: "review", icon: FileCode2, title: "Review my code",
    hint: "Attach a .cpp, .py or .js file or a PDF.",
    kind: "file", prompt: "Review this file. Point out bugs and one improvement, in short.",
  },
  {
    id: "next", slash: "next", icon: Compass, title: "My next step",
    hint: "What to study next, from your progress.",
    kind: "send", prompt: "What should I study next?",
  },
  {
    id: "dictate", slash: "speak", icon: Mic, title: "Speak your question",
    hint: "Tap the microphone and talk. Pick a language first if needed.",
    kind: "dictate", prompt: "",
  },
  {
    id: "fast", slash: "quick", icon: Zap, title: "Open a lab or lesson",
    hint: "Say what to open: a visual lab, lesson, sandbox or problem.",
    kind: "fill", prompt: "Open the Two Pointers visual lab.",
    subjects: ["dsa"],
  },
];

export function skillsFor(subject) {
  const rank = (skill) => (skill.subjects?.includes(subject) ? 0 : skill.subjects ? 2 : 1);
  return MENTOR_SKILLS.map((skill, index) => ({ skill, index }))
    .sort((a, b) => rank(a.skill) - rank(b.skill) || a.index - b.index)
    .map(({ skill }) => skill);
}

export function matchSkills(query, subject) {
  const needle = String(query || "").replace(/^\//, "").trim().toLowerCase();
  const list = skillsFor(subject);
  if (!needle) return list;
  return list.filter((skill) => skill.slash.startsWith(needle) || skill.title.toLowerCase().includes(needle));
}
