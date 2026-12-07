import { HARNESSES_LC } from "./harnessesLC.js";
import { HARNESSES_HR } from "./harnessesHR.js";

export const CODE100_HARNESSES = {
  ...HARNESSES_HR,
  ...HARNESSES_LC,
};

export function getCode100Harness(problemId) {
  return CODE100_HARNESSES[problemId] || null;
}
