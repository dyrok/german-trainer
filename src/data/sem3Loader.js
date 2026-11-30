export const SEM3_SUBJECT_IDS = new Set(["ai", "sepm", "ml", "placepredict", "lru"]);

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
      import("./lruCurriculum.js"),
    ]).then(([sem3, pp, lru]) => {
      cachedBundle = {
        SEM3_CURRICULUM: { ...sem3.SEM3_CURRICULUM, lru: lru.LRU_COURSE },
        AI_QUIZ: sem3.AI_QUIZ,
        SEPM_QUIZ: sem3.SEPM_QUIZ,
        ML_QUIZ: sem3.ML_QUIZ,
        AI_MODULE_CARDS: sem3.AI_MODULE_CARDS,
        SEPM_MODULE_CARDS: sem3.SEPM_MODULE_CARDS,
        ML_MODULE_CARDS: sem3.ML_MODULE_CARDS,
        buildSem3MixedBlitz: (subjectId) =>
          subjectId === "lru" ? lru.LRU_MIXED_BLITZ : sem3.buildSem3MixedBlitz(subjectId),
        PLACEPREDICT_QUIZ: pp.PLACEPREDICT_QUIZ,
        PLACEPREDICT_MODULE_CARDS: pp.PLACEPREDICT_MODULE_CARDS,
        LRU_QUIZ: lru.LRU_QUIZ,
        LRU_MODULE_CARDS: lru.LRU_MODULE_CARDS,
      };
      return cachedBundle;
    });
  }
  return loadPromise;
}
