import { HR_PROBLEMS_1 } from "./problemsHR1.js";
import { HR_PROBLEMS_2 } from "./problemsHR2.js";
import { LC_PROBLEMS_1 } from "./problemsLC1.js";
import { LC_PROBLEMS_2 } from "./problemsLC2.js";

export const CODING_PROBLEMS = [
  ...HR_PROBLEMS_1,
  ...HR_PROBLEMS_2,
  ...LC_PROBLEMS_1,
  ...LC_PROBLEMS_2,
];

export const PROBLEM_CATEGORIES = [
  "All",
  ...Array.from(new Set(CODING_PROBLEMS.map((p) => p.category))).sort(),
];

export const PROBLEM_STATS = {
  total: CODING_PROBLEMS.length,
  hackerrank: CODING_PROBLEMS.filter((p) => p.platform === "hackerrank").length,
  leetcode: CODING_PROBLEMS.filter((p) => p.platform === "leetcode").length,
};
