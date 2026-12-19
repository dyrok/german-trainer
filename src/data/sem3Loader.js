export const SPRINT2_SUBJECT_IDS = new Set(["s2_sepm", "s2_ml", "s2_ai", "s2_dsa2"]);

export const SEM3_SUBJECT_IDS = new Set(["ai", "sepm", "ml", "placepredict", "lru", ...SPRINT2_SUBJECT_IDS]);

export function isSem3Subject(subject) {
  return SEM3_SUBJECT_IDS.has(subject);
}

// Sprint 2 data uses `code` and **bold** markup. Lesson bodies render it via RichText,
// but titles, quiz banks and flashcards are shown by generic components as plain text.
const stripMd = (t) =>
  typeof t === "string"
    ? t
        .replace(/\*\*/g, "")
        .replace(/`/g, "")
        .replace(/(^|[^*\w])\*([^*\s](?:[^*]*[^*\s])?)\*(?![*\w])/g, "$1$2")
    : t;

function cleanS2Course(course) {
  return {
    ...course,
    title: stripMd(course.title),
    subtitle: stripMd(course.subtitle),
    units: course.units.map((u) => ({
      ...u,
      title: stripMd(u.title),
      subtitle: stripMd(u.subtitle),
      lessons: u.lessons.map((l) => ({ ...l, title: stripMd(l.title), subtitle: stripMd(l.subtitle) })),
    })),
  };
}

const cleanS2Quiz = (bank) => (bank || []).map((item) => ({ ...item, q: stripMd(item.q), o: (item.o || []).map(stripMd) }));

const cleanS2Cards = (cards) => (cards || []).map(([deck, q, a]) => [deck, stripMd(q), stripMd(a)]);

const cleanS2Blitz = (blitz) => (blitz ? { ...blitz, title: stripMd(blitz.title), subtitle: stripMd(blitz.subtitle) } : blitz);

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
      import("./mlFundamentalsAdapter.js"),
      import("./placePredictCurriculum.js"),
      import("./lruCurriculum.js"),
      import("./sprint2/sepmPetPalCurriculum.js"),
      import("./sprint2/mlCampaignCurriculum.js"),
      import("./sprint2/aiRefundCurriculum.js"),
      import("./sprint2/dsa2StringTransformCurriculum.js"),
    ]).then(([sem3, mlFund, pp, lru, s2se, s2ml, s2ai, s2dp]) => {
      const s2Blitz = {
        s2_sepm: cleanS2Blitz(s2se.S2_SEPM_MIXED_BLITZ),
        s2_ml: cleanS2Blitz(s2ml.S2_ML_MIXED_BLITZ),
        s2_ai: cleanS2Blitz(s2ai.S2_AI_MIXED_BLITZ),
        s2_dsa2: cleanS2Blitz(s2dp.S2_DSA2_MIXED_BLITZ),
      };
      cachedBundle = {
        SEM3_CURRICULUM: {
          ...sem3.SEM3_CURRICULUM,
          ml: mlFund.ML_COURSE,
          lru: lru.LRU_COURSE,
          s2_sepm: cleanS2Course(s2se.S2_SEPM_COURSE),
          s2_ml: cleanS2Course(s2ml.S2_ML_COURSE),
          s2_ai: cleanS2Course(s2ai.S2_AI_COURSE),
          s2_dsa2: cleanS2Course(s2dp.S2_DSA2_COURSE),
        },
        AI_QUIZ: sem3.AI_QUIZ,
        SEPM_QUIZ: sem3.SEPM_QUIZ,
        ML_QUIZ: mlFund.ML_QUIZ,
        AI_MODULE_CARDS: sem3.AI_MODULE_CARDS,
        SEPM_MODULE_CARDS: sem3.SEPM_MODULE_CARDS,
        ML_MODULE_CARDS: mlFund.ML_MODULE_CARDS,
        buildSem3MixedBlitz: (subjectId) =>
          subjectId === "ml"
            ? mlFund.ML_MIXED_BLITZ
            : subjectId === "lru"
            ? lru.LRU_MIXED_BLITZ
            : s2Blitz[subjectId] || sem3.buildSem3MixedBlitz(subjectId),
        PLACEPREDICT_QUIZ: pp.PLACEPREDICT_QUIZ,
        PLACEPREDICT_MODULE_CARDS: pp.PLACEPREDICT_MODULE_CARDS,
        LRU_QUIZ: lru.LRU_QUIZ,
        LRU_MODULE_CARDS: lru.LRU_MODULE_CARDS,
        S2_SEPM_QUIZ: cleanS2Quiz(s2se.S2_SEPM_QUIZ),
        S2_ML_QUIZ: cleanS2Quiz(s2ml.S2_ML_QUIZ),
        S2_AI_QUIZ: cleanS2Quiz(s2ai.S2_AI_QUIZ),
        S2_DSA2_QUIZ: cleanS2Quiz(s2dp.S2_DSA2_QUIZ),
        S2_SEPM_MODULE_CARDS: cleanS2Cards(s2se.S2_SEPM_MODULE_CARDS),
        S2_ML_MODULE_CARDS: cleanS2Cards(s2ml.S2_ML_MODULE_CARDS),
        S2_AI_MODULE_CARDS: cleanS2Cards(s2ai.S2_AI_MODULE_CARDS),
        S2_DSA2_MODULE_CARDS: cleanS2Cards(s2dp.S2_DSA2_MODULE_CARDS),
      };
      return cachedBundle;
    });
  }
  return loadPromise;
}
