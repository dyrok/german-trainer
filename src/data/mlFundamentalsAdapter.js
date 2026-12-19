import { review } from "./mlReview.js";
import { papers } from "./mlPapers.js";
import { moduleQuizzes } from "./mlModuleQuizzes.js";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

function formatClock(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function rotateOptions(options, shift) {
  const len = options.length;
  if (!len) return [];
  const s = ((shift % len) + len) % len;
  return [...options.slice(s), ...options.slice(0, s)];
}

const allPaperQuestions = papers.flat();

export const ML_COURSE = {
  id: "ml",
  title: "Machine Learning Fundamentals",
  subtitle: "9 modules · 13 videos · 60 practice questions",
  badge: "ML",
  credits: "Semester 3 · 3 hr 15 min plan",
  color: "teal",
  langTag: "Python · Sklearn",
  units: review.map((m, idx) => {
    const modNum = idx + 1;
    const modRoman = ROMAN[idx] || String(modNum);
    const modQuestions = moduleQuizzes[idx] || [];
    return {
      id: `ml_mod_${modNum}`,
      unitNum: modNum,
      co: `Mod ${modRoman}`,
      color: "teal",
      title: m.title,
      subtitle: `Sessions ${m.hours} · ${m.mins} min`,
      quip: m.check[0],
      guidebook: {
        overview: m.notes[0],
        keyPoints: [...m.notes, `Recall check: ${m.check[0]} — ${m.check[1]}`],
        ...(m.code
          ? {
              blueprintLabel: `Python example · Mod ${modRoman}`,
              blueprintCode: m.code,
            }
          : {}),
        references: m.videos.map(([vid, creator, label, len]) => ({
          label: `${label} (${creator} · ${formatClock(len)})`,
          url: `https://www.youtube.com/watch?v=${vid}`,
        })),
      },
      lessons: [
        {
          id: `ml-mod-${modNum}`,
          title: m.title,
          subtitle: `Module ${modRoman} · ${m.mins} min`,
          kind: "lesson",
          xp: 20,
          keyIdea: {
            summary: m.notes.join(" "),
            invariant: `${m.check[0]} → ${m.check[1]}`,
            time: `${m.mins} min`,
            space: `Sessions ${m.hours}`,
          },
          challenges: modQuestions.map((q, qIdx) => ({
            type: "mcq",
            prompt: q.question,
            options: rotateOptions(q.options, qIdx + 1),
            answer: q.options[0],
            explain: q.why,
          })),
        },
      ],
    };
  }),
};

// All 60 MCQs from Easy, Medium, and Hard mock papers with worked explanations.
export const ML_QUIZ = allPaperQuestions.map((q) => ({
  q: q.question,
  o: q.options,
  c: "A",
  explain: q.why,
}));

const DECK_BY_MODULE = [
  "ML · Mod I–III Foundations & Scaling",
  "ML · Mod I–III Foundations & Scaling",
  "ML · Mod I–III Foundations & Scaling",
  "ML · Mod IV–VI Models & Metrics",
  "ML · Mod IV–VI Models & Metrics",
  "ML · Mod IV–VI Models & Metrics",
  "ML · Mod VII–IX Unsupervised & Neural Nets",
  "ML · Mod VII–IX Unsupervised & Neural Nets",
  "ML · Mod VII–IX Unsupervised & Neural Nets",
];

// Two core concept/formula cards per module derived strictly from mlReview.js notes/code,
// paired with each module's active-recall check question/answer (27 total cards across 3 decks).
const MODULE_CORE_PAIRS = [
  [
    ["How machines learn · X, y & learning types", "X holds features, y holds the target. Regression predicts numbers, classification predicts categories, clustering finds unlabelled groups, and RL learns from rewards."],
    ["ML workflow & leakage guard", "Define what/when to predict → collect & split data → explore training rows → fit preprocessing & model → validate → test once → deploy & monitor."],
  ],
  [
    ["Python environment & pandas inspection", "Isolate packages with python -m venv .venv + pip. Use df.shape, df.info(), and df.isna().sum() before fitting models."],
    ["Scikit-Learn estimator API", "fit learns parameters, transform changes features, predict returns outputs, and predict_proba returns class probabilities when supported."],
  ],
  [
    ["Imputation & category encoding", "Use training median for skewed numeric data (mean if symmetric) and 'unknown' or mode for categories. One-hot encode unordered categories; ordinal encode true orders."],
    ["Min–max scaling vs standardisation", "Min–max: (x − min)/(max − min). Standardisation: (x − mean)/SD. Fit imputer, encoder, and scaler on training rows only; scale before KNN/K-means/PCA."],
  ],
  [
    ["Linear regression & error metrics", "Predict ŷ = b + wx by minimising squared residuals (y − ŷ). RMSE restores original units; R² compares error against predicting the mean (negative if worse)."],
    ["Underfitting vs overfitting", "High train and validation errors point to underfitting; tiny train error with high validation error points to overfitting. Pick polynomial degree on validation data."],
  ],
  [
    ["Logistic regression sigmoid & threshold", "Maps linear score z to probability p = 1/(1 + e⁻ᶻ), with p = 0.5 at z = 0. Raising the threshold flips borderline predictions to negative without retraining."],
    ["KNN & Decision Tree splitting", "Unweighted KNN votes K nearest labelled neighbours (K = 1 memorises noise). Decision trees reduce weighted Gini = 1 − Σpᵢ² or Entropy = −Σpᵢ log₂ pᵢ; cap depth to curb overfitting."],
  ],
  [
    ["K-fold cross-validation & group/time splits", "Hold out each of K folds once inside training to compare mean and spread. Stratify to keep class ratios; split by group or time when rows are linked."],
    ["Confusion matrix metrics", "Precision = TP/(TP + FP); Recall = TP/(TP + FN); Specificity = TN/(TN + FP); F1 = 2TP/(2TP + FP + FN). Accuracy misleads on imbalanced classes."],
  ],
  [
    ["K-means clustering & Elbow inertia", "Assign each point to its nearest centroid, recompute cluster means, and repeat until stable. Inertia decreases as K grows; pick the bend where gains flatten."],
    ["Agglomerative clustering & linkage", "Start with one point per group and merge upward: single linkage uses the nearest pair, complete linkage the farthest. Cut the dendrogram at a chosen height."],
  ],
  [
    ["PCA directions & variance projection", "Scale first, then project centred data onto perpendicular directions of maximum remaining variance. PCA is unsupervised and does not guarantee class separation."],
    ["Bagging, Random Forests & Boosting", "Bagging averages independent bootstrap models to cut variance; random forests also subsample features per split. Boosting fits models sequentially to fix earlier mistakes."],
  ],
  [
    ["Perceptron vs MLP", "A threshold perceptron applies w·x + b and draws one straight boundary (fails XOR). An MLP adds nonlinear hidden layers like MLPClassifier(hidden_layer_sizes=(8, 4))."],
    ["Model persistence with joblib", "Save and load the full fitted pipeline with joblib.dump / joblib.load from a trusted file, validate input column order and units, and monitor new data for drift."],
  ],
];

export const ML_MODULE_CARDS = review.flatMap((m, idx) => {
  const deck = DECK_BY_MODULE[idx];
  const [c1, c2] = MODULE_CORE_PAIRS[idx];
  return [
    [deck, m.check[0], m.check[1]],
    [deck, c1[0], c1[1]],
    [deck, c2[0], c2[1]],
  ];
});

export const ML_MIXED_BLITZ = {
  id: "ml-mixed-blitz",
  title: "ML Fundamentals Mixed Drill",
  subtitle: "Recall checks & scenarios across Modules I–IX",
  vizId: "mllab",
  keyIdea: {
    summary: "Quick-fire check across the 9 ML Fundamentals modules: leakage prevention, scaling, classification thresholds, confusion matrix tradeoffs, K-means, PCA, ensembles, and joblib serving.",
    invariant: "Split first · fit transformers on train only · compare validation metrics · persist full pipelines.",
    time: "3 min drill",
    space: "Mod I–IX mix",
  },
  challenges: [
    {
      type: "truefalse",
      prompt: "A bank predicting call subscription BEFORE dialling can safely include `call duration` if rows were randomly split.",
      answer: false,
      explain: review[0].check[1],
    },
    {
      type: "mcq",
      prompt: review[1].check[0],
      options: [
        "X is (500, 2) and y is (500,)",
        "X is (500,) and y is (500, 2)",
        "Both X and y have shape (500, 1)",
        "X is (2, 500) and y is (500, 1)",
      ],
      answer: "X is (500, 2) and y is (500,)",
      explain: review[1].check[1],
    },
    {
      type: "mcq",
      prompt: "For x = 70 with training range 20–120, mean 60 and SD 5, what are min–max and z-score?",
      options: ["0.5 and 2", "2 and 0.5", "0.7 and 1.4", "0.5 and -2"],
      answer: "0.5 and 2",
      explain: "(70 − 20)/(120 − 20) = 50/100 = 0.5, and (70 − 60)/5 = 2.",
    },
    {
      type: "fillblank",
      prompt: "Complete the scikit-learn linear regression fit on training arrays:",
      codeBefore: "from sklearn.linear_model import LinearRegression\nmodel = LinearRegression().",
      codeAfter: "(X_train, y_train)",
      options: ["fit", "transform", "predict_proba", "inertia_"],
      answer: "fit",
      explain: "fit() learns intercept b and weights w on X_train and y_train before predict(X_test).",
    },
    {
      type: "mcq",
      prompt: review[4].check[0],
      options: [
        "The prediction flips from pass to fail; probability stays 0.65",
        "The fitted model outputs probability 0.70 instead of 0.65",
        "Both predicted label and fitted probability stay pass at 0.65",
        "The threshold change automatically retrains logistic weights",
      ],
      answer: "The prediction flips from pass to fail; probability stays 0.65",
      explain: review[4].check[1],
    },
    {
      type: "matchpairs",
      prompt: "Match each ML concept from Modules V–IX to its exact definition:",
      pairs: [
        ["Precision", "TP / (TP + FP)"],
        ["Recall", "TP / (TP + FN)"],
        ["Single-link cluster distance", "Nearest pair across two clusters"],
        ["Gini / Entropy at pure leaf", "0"],
      ],
      explain: "Precision focuses on flagged alerts; recall tracks caught actual positives; pure leaves have zero impurity.",
    },
    {
      type: "truefalse",
      prompt: "Keeping the first 3 PCs explaining 60% + 22% + 12% = 94% of total variance guarantees at least 90% classification accuracy.",
      answer: false,
      explain: review[7].check[1],
    },
    {
      type: "fillblank",
      prompt: "Complete loading the saved full scikit-learn pipeline from disk:",
      codeBefore: "import joblib\npipe = joblib.",
      codeAfter: "('model.joblib')",
      options: ["load", "dump", "predict", "fit"],
      answer: "load",
      explain: review[8].check[1],
    },
  ],
};
