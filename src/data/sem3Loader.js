export const SEM3_SUBJECT_IDS = new Set(["ai", "sepm", "ml", "placepredict"]);

export function isSem3Subject(subject) {
  return SEM3_SUBJECT_IDS.has(subject);
}

let cachedBundle = null;
let loadPromise = null;

export function getSem3Sync() {
  return cachedBundle;
}

export function loadSem3Data() {
  if (cachedBundle) return Promise.resolve(cachedBundle);
  if (!loadPromise) {
    loadPromise = Promise.all([
      import("./sem3Curriculum.js"),
      import("./placePredictCurriculum.js"),
    ]).then(([sem3, pp]) => {
      cachedBundle = {
        SEM3_CURRICULUM: sem3.SEM3_CURRICULUM,
        AI_QUIZ: sem3.AI_QUIZ,
        SEPM_QUIZ: sem3.SEPM_QUIZ,
        ML_QUIZ: sem3.ML_QUIZ,
        AI_MODULE_CARDS: sem3.AI_MODULE_CARDS,
        SEPM_MODULE_CARDS: sem3.SEPM_MODULE_CARDS,
        ML_MODULE_CARDS: sem3.ML_MODULE_CARDS,
        buildSem3MixedBlitz: sem3.buildSem3MixedBlitz,
        PLACEPREDICT_QUIZ: pp.PLACEPREDICT_QUIZ,
        PLACEPREDICT_MODULE_CARDS: pp.PLACEPREDICT_MODULE_CARDS,
      };
      return cachedBundle;
    });
  }
  return loadPromise;
}
