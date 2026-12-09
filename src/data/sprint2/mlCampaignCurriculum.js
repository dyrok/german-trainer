/**
 * Sem 3 Sprint 2 — ML Fundamentals & Campaign Response Predictor (Case Study #32)
 * Ground-Zero ML Foundations -> Real UCI bank.csv (4,521 rows), Leakage Guard, LogReg vs KNN/DT,
 * Odds Ratios, 88.51% Accuracy Trap, 10-Decile Gains & +₹17,400 Profit, Streamlit app.py & Viva.
 * Source: /Users/ns/code/final-sem3-sprint2/ml-campaign-response/
 */

const mkStory = (title, character, body, visual) => ({
  kind: "story",
  badge: "Step 1 · Plain-English Intuition",
  title,
  character,
  body,
  visual,
});

const mkSteps = (title, character, steps, quickCheck) => ({
  kind: "steps",
  badge: "Step 2 · Terms & Pipeline Decoded",
  title,
  character,
  steps,
  quickCheck,
});

const mkCode = (title, character, lines) => ({
  kind: "code",
  badge: "Step 3 · Real train_model.py / app.py Code",
  title,
  character,
  lines,
});

export const S2_ML_COURSE = {
  id: "s2_ml",
  title: "S2 · ML (Campaign #32)",
  subtitle: "Ground-zero ML -> Real UCI bank.csv (4,521 rows), Logistic Regression, 88.5% trap, ₹17.4k profit & Streamlit",
  badge: "S2ML",
  credits: "Sprint 2 Case #32 · UCI + Streamlit App",
  langTag: "Python · Sklearn · Streamlit",
  units: [
    /* ───────────────── UNIT 1: ML FROM GROUND ZERO ───────────────── */
    {
      id: "s2ml_u1",
      unitNum: 1,
      co: "Unit 1 · Ground Zero",
      title: "Unit 1 · Machine Learning From Ground Zero",
      subtitle: "Supervised/Unsupervised/RL, Features vs Target, Imputers, One-Hot vs Ordinal & CV",
      guidebook: {
        overview:
          "Machine Learning teaches computers to spot patterns from historical examples instead of hardcoding brittle `if/else` rules. Every model starts with clean preprocessing (filling missing values, encoding text into numbers, and scaling numeric columns strictly after splitting train from test).",
        keyPoints: [
          "3 Paradigms: Supervised (labeled flashcards: Regression = continuous numbers, Classification = Yes/No categories), Unsupervised (no labels: K-Means clustering, PCA dimensionality reduction), Reinforcement Learning (trial + reward).",
          "Preprocessing Rules: Use Median for skewed numeric columns (balances/incomes), Mode/'Unknown' for categories; One-Hot Encoding (0/1 columns) for unordered labels (`job`, `contact`), NEVER Ordinal numbers that invent false order!",
          "Scaling: `StandardScaler` centers data to mean 0, std 1 (ideal for Logistic Regression & KNN); `MinMaxScaler` squashes to [0,1]. Fit scalers strictly on `X_train` via `Pipeline` so test info never leaks!",
          "Model Fit & Evaluation: Overfitting = memorizing training noise (high train score, poor test score); Underfitting = too simple. Check 5-Fold Stratified Cross-Validation instead of one lucky split.",
        ],
        blueprintLabel: "Zero-Leakage Sklearn Pipeline Blueprint",
        blueprintCode: `numeric_pipe = Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())])
cat_pipe     = Pipeline([("imputer", SimpleImputer(strategy="most_frequent")), ("encoder", OneHotEncoder(handle_unknown="ignore"))])

preprocessor = ColumnTransformer([("num", numeric_pipe, num_cols), ("cat", cat_pipe, cat_cols)])
pipe = Pipeline([("preprocessor", preprocessor), ("classifier", LogisticRegression(max_iter=1000, random_state=42))])`,
        comparisonTable: {
          headers: ["Concept", "Beginner Mistake", "Correct Professional Rule"],
          rows: [
            ["Encoding Unordered Jobs", "admin=1, blue-collar=2, retired=3 (implies retired > admin)", "Use OneHotEncoder (`0/1` dummy flags)"],
            ["When to Fit Scaler", "Call `scaler.fit(X)` on full dataset BEFORE split", "Wrap inside `Pipeline` and fit strictly on `X_train`"],
            ["Skewed Missing Salary", "Fill missing values with Mean (pulled up by outliers)", "Use Median for skewed numbers"],
            ["Single Lucky Split", "Trust 1 random 80/20 accuracy number", "Verify stability with 5-Fold Stratified Cross-Validation"],
          ],
        },
        labProblems: [
          "Explain why encoding `contact=['cellular','telephone','unknown']` as `[0, 1, 2]` ruins linear models.",
          "Explain why Accuracy fails on imbalanced datasets like 11.5% campaign responses or 1% fraud.",
        ],
      },
      lessons: [
        {
          id: "s2ml-u1-l1",
          title: "Supervised vs Unsupervised, Classification vs Regression",
          subtitle: "What features, labels, predictions & overfitting mean before opening a single dataset",
          xp: 25,
          vizId: "mllab",
          vizPreset: "paradigms",
          fromScratch: {
            conceptTitle: "Teaching by Examples Instead of Writing 500 Rules",
            zeroPrereqTag: "Ground Zero",
            cards: [
              mkStory(
                "Flashcards with Answers vs Sorting Socks by Color",
                "byte",
                [
                  "**Supervised Learning** is studying flashcards that HAVE the answer written on the back (`age=36, poutcome=success -> Yes, bought term deposit`). If the answer is a number (`₹` rent), that is **Regression**. If the answer is a category (`Yes / No`), that is **Classification**.",
                  "**Unsupervised Learning** has ZERO answers on the cards: **K-Means** groups similar shoppers into clusters, and **PCA** squashes 20 overlapping columns down to 2 clean summary axes.",
                  "**Reinforcement Learning** learns by trial, reward, and penalty—like training a dog or game agent.",
                ],
                {
                  type: "compare",
                  left: { label: "Regression", value: "Continuous ₹", sub: "House price, temperature, expected spend" },
                  right: { label: "Classification", value: "Yes / No + P%", sub: "Buy term deposit? Spam? Fraud?" },
                  caption: "Campaign Response Predictor (#32) is Supervised Binary Classification outputting probability 0%–100%.",
                }
              ),
              mkSteps(
                "Features (X), Target (y) & Why Models Overfit",
                "nova",
                [
                  "Features (`X`): Clue columns known BEFORE calling a customer (`age`, `job`, `balance`, `poutcome`).",
                  "Target (`y`): The outcome we want to predict (`1 = subscribed`, `0 = declined`).",
                  "Overfitting ('Exam Cramming'): Memorizing weird quirks of training rows (99% train score, 52% real-world test score). Fix with simpler models (`max_depth` limit) + Cross-Validation.",
                  "Underfitting ('Barely Studied'): Model too rigid to capture real patterns (bad on both train and test).",
                  "Bias-Variance Tradeoff: High Bias = underfitting; High Variance = overly sensitive overfitting. Bagging (Random Forest) cuts variance; Boosting cuts bias.",
                ],
                {
                  prompt: "A decision tree scores `99.8%` on `X_train` and collapses to `54%` on unseen `X_test`. What happened?",
                  options: [
                    "Overfitting — it memorized noise in training rows instead of general patterns",
                    "Underfitting — the tree wasn't deep enough",
                  ],
                  answer: "Overfitting — it memorized noise in training rows instead of general patterns",
                  explain: "Large gap between high training score and weak test score is the textbook signature of overfitting.",
                }
              ),
              mkCode("Core ML terms in train_model.py", "rex", [
                ["X = df[numeric_features + categorical_features]", "// Input clue matrix (4,521 customer rows x 14 clean features)"],
                ["y = df['y'].map({'yes': 1, 'no': 0}).astype(int)", "// Binary classification target (521 ones = 11.52%)"],
                ["train_test_split(X, y, test_size=0.20, stratify=y)", "// Reserves 20% (905 rows) unseen test with exact 11.5% ratio"],
                ["DecisionTreeClassifier(max_depth=5)", "// Caps depth at 5 to stop memorizing noisy individual leaves"],
              ]),
            ],
          },
          keyIdea: {
            summary: "Supervised Classification learns patterns from labeled `(X, y)` flashcards, separating genuine signal from noise verified on an unseen `test` split.",
            invariant: "Features X must exist BEFORE prediction time; always judge models on unseen X_test.",
            time: "5 min read",
            space: "ML Mod I–II",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each ML learning type to its concrete example:",
              pairs: [
                ["Binary Classification", "Predict Yes/No term deposit subscription + probability"],
                ["Regression", "Predict exact house sale price in Rupees"],
                ["K-Means (Unsupervised)", "Group unlabeled bank customers into 4 segments"],
                ["PCA (Unsupervised)", "Compress 20 correlated features into 2 orthogonal axes"],
              ],
              explain: "Supervised = labeled target; Unsupervised = structure without labels.",
            },
            {
              type: "truefalse",
              prompt: "`stratify=y` inside `train_test_split` ensures both the 3,616 training rows and 905 test rows keep the same `~11.5%` positive buyer rate.",
              answer: true,
              explain: "Without stratification on imbalanced datasets, the test split might accidentally receive far fewer (or more) positive cases.",
            },
            {
              type: "mcq",
              prompt: "Why do Bagging ensembles (Random Forest) and Boosting ensembles differ fundamentally?",
              options: [
                "Bagging trains independent trees in parallel to reduce variance; Boosting trains trees sequentially so each corrects prior mistakes (cuts bias)",
                "Bagging only runs on images; Boosting only runs on audio",
                "Boosting removes the need for test sets",
                "Bagging always trains 1 single stump",
              ],
              answer: "Bagging trains independent trees in parallel to reduce variance; Boosting trains trees sequentially so each corrects prior mistakes (cuts bias)",
              explain: "Classic Module V ensemble contrast: Parallel variance-reduction vs Sequential error-correction.",
            },
            {
              type: "predict",
              prompt: "Which model output helps a marketing budget team rank callers from best `86.2%` likelihood down to `1.1%`?",
              options: [
                "Predicted probabilities (`predict_proba` between 0% and 100%)",
                "Hard True/False class strings only",
              ],
              answer: "Predicted probabilities (`predict_proba` between 0% and 100%)",
              explain: "Probabilities unlock Decile Ranking and Gains/Profit optimization instead of fixed 50% cutoffs!",
            },
          ],
        },
        {
          id: "s2ml-u1-l2",
          title: "Clean Data Prep: Imputers, Encoding & Scaling Inside Pipelines",
          subtitle: "Why Mean breaks on billionaire salaries, why Ordinal tricks trees, and preventing Data Leakage",
          xp: 25,
          vizId: "mllab",
          vizPreset: "prep",
          fromScratch: {
            conceptTitle: "Washing and Choppings Vegetables Before Cooking",
            zeroPrereqTag: "Preprocessing",
            cards: [
              mkStory(
                "One Billionaire Walks into a Coffee Shop",
                "byte",
                [
                  "Ten students in a café earn ₹0–₹20k/month. Then one billionaire walks in—now the **Mean** income is ₹10 Crore, even though 10 of 11 people are broke! The **Median** (middle person) stays truthful.",
                  "Meanwhile, if you convert `job = ['admin', 'blue-collar', 'retired']` into `0, 1, 2`, Logistic Regression thinks `retired = 2 x blue-collar`! Use **One-Hot Encoding** (`0/1` switches) for unordered categories.",
                  "Finally, if `balance` is `-14..100,000` and `campaign` is `1..10`, huge balance numbers bully gradients—so **StandardScaler** puts numeric features on equal footing `(mean=0, std=1)`.",
                ],
                {
                  type: "compare",
                  left: { label: "Mean & Ordinal Trap", value: "Skewed Bias", sub: "Outliers warp Mean; 0/1/2 fakes math order" },
                  right: { label: "Median + One-Hot", value: "Honest Input", sub: "Immune to extremes; zero fake ranking" },
                  caption: "Wrap Imputer -> Scaler/Encoder inside Sklearn `ColumnTransformer` + `Pipeline` so test info never leaks.",
                }
              ),
              mkSteps(
                "Golden Rules for Data Prep (Zero Leakage)",
                "nova",
                [
                  "Numeric Missing Values: Use `SimpleImputer(strategy='median')` on financial/skewed columns like income or bank balance.",
                  "Categorical Missing Values: Use `SimpleImputer(strategy='most_frequent')` (Mode) or explicit `'unknown'` tag (real UCI `bank.csv` preserves `'unknown'` categories).",
                  "Encoding: `OneHotEncoder(handle_unknown='ignore')` creates safe `0/1` indicator columns without crashing if an unseen job category shows up at inference time!",
                  "Scaling: `StandardScaler` centers `(x - mean) / std`—always fit ONLY on `X_train` (`pipeline.fit(X_train, y_train)`), NEVER before `train_test_split`!",
                ],
                {
                  prompt: "Why does `train_model.py` pass `handle_unknown='ignore'` into `OneHotEncoder`?",
                  options: [
                    "So if a future live Streamlit user picks a rare category unseen during training, the encoder produces all 0s instead of crashing",
                    "So scikit-learn deletes unknown columns automatically",
                  ],
                  answer: "So if a future live Streamlit user picks a rare category unseen during training, the encoder produces all 0s instead of crashing",
                  explain: "Safe deployment requires graceful handling of rare/unseen categorical levels.",
                }
              ),
              mkCode("Preprocessing Pipeline in train_model.py", "rex", [
                ["SimpleImputer(strategy='median')", "// Immune to skewed extreme bank balances"],
                ["StandardScaler()", "// Mean=0, Std=1 inside train fold ONLY (no leakage!)"],
                ["OneHotEncoder(handle_unknown='ignore')", "// Clean 0/1 flags for unordered job/month/poutcome"],
                ["ColumnTransformer([('num', ...), ('cat', ...)])", "// Keeps numeric & text pipelines separated cleanly"],
              ]),
            ],
          },
          keyIdea: {
            summary: "Always wrap Median Imputer + StandardScaler and Mode Imputer + OneHotEncoder inside one `Pipeline` fit strictly after `train_test_split`.",
            invariant: "Split FIRST -> fit preprocessing inside Pipeline on X_train ONLY.",
            time: "5 min read",
            space: "ML Mod III",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the line in this beginner ML script that causes classic Preprocessing Data Leakage into the test set:",
              lines: [
                "X = df[numeric_cols].copy()",
                "scaler = StandardScaler()",
                "X_scaled = scaler.fit_transform(X)  # uses train + test rows together!",
                "X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2)",
              ],
              bugLine: 2,
              explain: "Fitting `StandardScaler` BEFORE splitting leaks the test set's mean & variance into training! Split first, or wrap inside `Pipeline`.",
            },
            {
              type: "truefalse",
              prompt: "You should use Ordinal Encoding (`0, 1, 2, 3, 4`) for `month` or `job` before feeding them into Logistic Regression because text strings must become a single integer.",
              answer: false,
              explain: "Unordered categories need `OneHotEncoder` (`0/1` switches); arbitrary numbers (`may=5, mar=3`) trick linear weights into assuming May > March!",
            },
            {
              type: "mcq",
              prompt: "What is the key advantage of saving an entire `Pipeline([('preprocessor', ...), ('classifier', ...)])` in `campaign_model.pkl` instead of just the trained model?",
              options: [
                "Raw form rows in Streamlit automatically get the exact same imputer medians, scaler mean/std, and one-hot columns (zero train/serve skew)",
                "It compresses CSV files into MP3 audio",
                "It skips validation metrics",
                "It trains 100 models on every button click",
              ],
              answer: "Raw form rows in Streamlit automatically get the exact same imputer medians, scaler mean/std, and one-hot columns (zero train/serve skew)",
              explain: "Bundling preprocessing + estimator guarantees training and production transform data identically.",
            },
            {
              type: "codeblocks",
              prompt: "Order the leak-free ML workflow from raw CSV to saved artifact:",
              tokens: [
                "3. Wrap imputer, scaler & one-hot inside Pipeline",
                "1. Drop leakage/sentinel columns cleanly",
                "4. Fit Pipeline on X_train & evaluate on unseen X_test",
                "2. Run stratified 80:20 train_test_split(stratify=y)",
              ],
              answerTokens: [
                "1. Drop leakage/sentinel columns cleanly",
                "2. Run stratified 80:20 train_test_split(stratify=y)",
                "3. Wrap imputer, scaler & one-hot inside Pipeline",
                "4. Fit Pipeline on X_train & evaluate on unseen X_test",
              ],
              explain: "Dropping leakage first and splitting BEFORE fitting any transformer prevents optimistic cheating.",
            },
          ],
        },
        {
          id: "s2ml-u1-l3",
          title: "Confusion Matrix, Precision vs Recall, F1 & 5-Fold CV",
          subtitle: "Stop trusting Accuracy alone on imbalanced datasets—know which metric guards false alarms vs missed buyers",
          xp: 25,
          vizId: "mllab",
          vizPreset: "metrics",
          fromScratch: {
            conceptTitle: "Why '99% Accurate' Cancer & Spam Models Can Be Completely Useless",
            zeroPrereqTag: "Metrics & CV",
            cards: [
              mkStory(
                "The Lazy Doctor Who Always Says 'Healthy!'",
                "byte",
                [
                  "Imagine 100 patients walk into a clinic and 2 have cancer. A lazy bot blindly yells 'Healthy!' to ALL 100 patients. Its score? **98% Accuracy**—and 2 people die unnoticed!",
                  "Exact same trap hits marketing (`88.5%` say No) and fraud (`99.5%` valid). So we split predictions into a **Confusion Matrix** (`TP, FP, TN, FN`) and track **Precision**, **Recall**, and **F1**.",
                  "Then we run **5-Fold Stratified Cross-Validation** so our score isn't just one lucky random coin-flip split.",
                ],
                {
                  type: "compare",
                  left: { label: "Precision (TP / (TP+FP))", value: "Don't Cry Wolf", sub: "Crucial when false alarms hurt (Spam filter, limited calls)" },
                  right: { label: "Recall (TP / (TP+FN))", value: "Catch Every Hit", sub: "Crucial when missing positives is fatal (Cancer, Fraud)" },
                  caption: "F1 Score is the harmonic mean of Precision & Recall: it drops sharply if EITHER collapses to 0.",
                }
              ),
              mkSteps(
                "Confusion Matrix, ROC AUC & Cross-Validation Decoded",
                "nova",
                [
                  "Confusion Matrix Quadrants: `TP` (correctly caught Yes), `TN` (correctly skipped No), `FP` (False Alarm—called a non-buyer), `FN` (Missed Buyer—skipped someone who would've subscribed!).",
                  "F1 Formula: `2 * P * R / (P + R)` — notice why 'Always Predict No' gets `88.51%` Accuracy yet **`0.0000` F1**!",
                  "ROC AUC (`0.50` = random guess, `1.00` = perfect ranker): Measures ranking quality across ALL possible probability cutoffs (`0%` to `100%`).",
                  "5-Fold Stratified CV: Splits `X_train` into 5 balanced slices, trains on 4 & scores the 5th five times, reporting `mean +- std` stability.",
                ],
                {
                  prompt: "A bank wants to catch as many real fraudulent transactions as possible without missing one, even if a few valid purchases get an SMS check. Prioritize:",
                  options: [
                    "Recall — TP / (TP + FN) minimizes missed fraud (`FN`)",
                    "Always-Zero Baseline Accuracy",
                  ],
                  answer: "Recall — TP / (TP + FN) minimizes missed fraud (`FN`)",
                  explain: "High Recall ensures real positives aren't silently missed as False Negatives.",
                }
              ),
              mkCode("Metrics math & confusion counts in Case #32", "rex", [
                ["Always-No Baseline (N=905)", "TN=801, FP=0, FN=104, TP=0 -> Acc 88.51%, F1 = 0.0000, Profit = ₹0!"],
                ["LogReg @ 0.50 default cutoff", "TN=787, FP=14, FN=88, TP=16 -> Prec 53.33%, Rec 15.38%, F1 = 0.2388"],
                ["LogReg @ Top-30% (>= 12.24% cutoff)", "TN=591, FP=210, FN=42, TP=62 -> Gain 59.62%, Net Profit +₹17,400!"],
                ["5-Fold Stratified CV F1 (LogReg)", "0.2397 +- 0.0694 across 5 balanced training folds (beats KNN & Tree)"],
              ]),
            ],
          },
          keyIdea: {
            summary: "On imbalanced data, judge models by Precision, Recall, F1, ROC AUC, and 5-Fold Stratified CV—never raw Accuracy.",
            invariant: "Recall = catch positives (low FN); Precision = avoid false alarms (low FP).",
            time: "5 min read",
            space: "ML Mod VI",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each ML evaluation concept to its real formula or role:",
              pairs: [
                ["Precision", "TP / (TP + FP) — fraction of predicted positives that were right"],
                ["Recall", "TP / (TP + FN) — fraction of actual buyers successfully caught"],
                ["ROC AUC", "Ranking separation across ALL probability thresholds (0.50 = random)"],
                ["5-Fold Stratified CV", "Averages 5 balanced folds so score isn't from 1 lucky split"],
              ],
              explain: "Memorizing these 4 formulas covers virtually every evaluation question in ML.",
            },
            {
              type: "truefalse",
              prompt: "A model scoring `88.51%` accuracy on an `11.5%` buyer dataset MUST be much more profitable than a model scoring `72.15%` accuracy.",
              answer: false,
              explain: "Exact backwards trap! Saying 'No' to everyone gets 88.51% accuracy and ₹0 profit, while Top-30% gets 72.15% accuracy and +₹17,400 net profit!",
            },
            {
              type: "mcq",
              prompt: "What does `ROC AUC = 0.7367` for Logistic Regression mean compared to `Decision Tree = 0.6832`?",
              options: [
                "If you pick one random buyer and one non-buyer, Logistic Regression scores the real buyer higher 73.7% of the time",
                "Logistic Regression predicts exact rupee income",
                "Decision Tree runs 73% faster",
                "Accuracy is locked at 73.67%",
              ],
              answer: "If you pick one random buyer and one non-buyer, Logistic Regression scores the real buyer higher 73.7% of the time",
              explain: "ROC AUC literally measures pairwise probability ranking power—essential for top-decile campaign sorting.",
            },
            {
              type: "fillblank",
              prompt: "On `N = 905` test rows with `104` real buyers and `801` non-buyers, `Always Predict No` yields `FP = 0`, `TP = 0`, and what F1 score?",
              codeBefore: "const ALWAYS_NO_F1 = ",
              codeAfter: "; // 0 Recall drags Harmonic Mean F1 to zero!",
              options: ["0.0", "0.885", "0.50", "1.0"],
              answer: "0.0",
              explain: "Harmonic mean of `Recall = 0` is `0.0`—F1 catches fake-high accuracy baselines instantly.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 2: REAL UCI DATA & train_model.py ───────────────── */
    {
      id: "s2ml_u2",
      unitNum: 2,
      co: "Unit 2 · UCI & Leakage",
      title: "Unit 2 · UCI bank.csv (4,521 Rows) & train_model.py",
      subtitle: "Stripping duration leakage & day, binarizing pdays=-1 (81.95%), and debugging real Sklearn pipelines",
      guidebook: {
        overview:
          "Case Study #32 runs on the genuine UCI Bank Marketing dataset (`streamlit-app/data/bank.csv`, Moro, Cortez & Rita 2014): 4,521 customers, 17 raw columns, 521 subscribed (`11.52%` yes), split cleanly into `3,616` train and `905` unseen test rows (`11.49%` yes) after stripping post-call target leakage.",
        keyPoints: [
          "Exact Leakage & Sentinel Cleanup: Drop `duration` (`0–3,025s` post-call leakage—exists only AFTER dialing!), drop `day` (non-actionable historical day `1–31`), and convert `pdays = -1` (`3,705` rows = `81.95%` never contacted) into binary `was_previously_contacted` (`1` if `!= -1`, `0` otherwise).",
          "14 Clean Pre-Campaign Features: 5 numeric (`age`, `balance`, `campaign`, `previous`, `was_previously_contacted`) + 9 categorical (`job`, `marital`, `education`, `default`, `housing`, `loan`, `contact`, `month`, `poutcome`). Zero duplicates, zero NaNs (explicit `'unknown'` category kept!).",
          "Unit Economics: Contact Cost = `₹50`/call; Conversion Value = `₹500`/buyer -> **`10.0%` Break-Even Hurdle (`₹50 / ₹500`)**. Fixed Top-30% (`D1–D3`) = `272` calls (`₹13,600` budget).",
        ],
        blueprintLabel: "Exact Cleanup & Feature Build (train_model.py)",
        blueprintCode: `df = pd.read_csv(DATA_PATH, sep=";") // 4,521 rows, 521 yes (11.52%), 0 NaNs
df["was_previously_contacted"] = (df["pdays"] != -1).astype(int) // Replaces sentinel -1 (81.95%)

# Drop duration (POST-CALL TARGET LEAKAGE!), day (calendar noise), raw pdays
# Keep 5 numeric + 9 categorical -> stratified 80:20 (3,616 train / 905 test)
BREAK_EVEN_RATE = 50 / 500  # 10.0% minimum conversion rate to cover call cost`,
        comparisonTable: {
          headers: ["Raw UCI Column", "Action in train_model.py", "Reason Examiners Love Hearing"],
          rows: [
            ["`duration` (0–3,025 sec)", "DROPPED completely", "Exists only AFTER call ends -> textbook target leakage!"],
            ["`pdays` (-1 on 81.95% rows)", "Converted -> `was_previously_contacted (0/1)`", "Sentinel -1 distorts numeric distance & scaling if left raw"],
            ["`day` (1..31)", "DROPPED", "Historical day-of-month adds spurious noise, not customer propensity"],
            ["`'unknown'` in `contact` / `poutcome`", "KEPT as valid level (not NaN)", "`contact_unknown` carries real signal (4.6% vs 14.4% cellular)!"],
          ],
        },
        labProblems: [
          "Explain what happens to accuracy & real-world ROI if someone leaves `duration` in `X_train`.",
          "Explain why converting `pdays == -1` to binary `was_previously_contacted` beats scaling raw `-1..871` directly.",
        ],
      },
      lessons: [
        {
          id: "s2ml-u2-l1",
          title: "Real UCI bank.csv (4,521 Rows) & The Target Leakage Trap",
          subtitle: "Why duration=3,025s is cheating, fixing pdays=-1 (81.95%), and keeping honest pre-call clues",
          xp: 25,
          vizId: "mllab",
          vizPreset: "leakage",
          fromScratch: {
            conceptTitle: "Never Peek at Tomorrow's Newspaper to Predict Today's Call",
            zeroPrereqTag: "Case #32 Data",
            cards: [
              mkStory(
                "How leaving ONE cheating column gives fake 90% scores that crash on Monday",
                "byte",
                [
                  "Suppose an eager intern leaves `duration` (call length in seconds) in UCI `bank.csv`. When someone buys a term deposit, the paperwork call lasts `15–40 minutes` (`900–3,025s`); hang-ups take `10 seconds`!",
                  "The model celebrates massive F1 scores—until Monday morning when the dialer asks: *'Should I call Rajesh?'* Wait... how long was the call before you dialed? **Zero! You don't know duration yet!** That is **Target Leakage**.",
                  "Meanwhile, `3,705` of `4,521` rows (`81.95%`) store `pdays = -1` as a fake code meaning *'never contacted before'*. Mixing `-1` with `365 days` warps `StandardScaler`, so `train_model.py` converts it cleanly into binary `was_previously_contacted (0/1)`.",
                ],
                {
                  type: "compare",
                  left: { label: "Dropped Columns", value: "duration · day · pdays", sub: "Post-call leakage, calendar noise, -1 sentinel" },
                  right: { label: "14 Pre-Call Clues", value: "5 Num + 9 Cat", sub: "100% known BEFORE agent dials (`N=4,521`, 11.52% yes)" },
                  caption: "Honest pre-campaign model: 3,616 train / 905 stratified test; zero post-call peeking.",
                }
              ),
              mkSteps(
                "Exact UCI bank.csv Stats & 10.0% Economic Hurdle",
                "nova",
                [
                  "Dataset Provenance: Official UCI Bank Marketing dataset (`data/bank.csv`, `sep=';'`, 4,521 rows, 17 raw cols, 0 duplicates, 0 true NaNs).",
                  "Target Balance: `521` subscribers (`11.52%`) vs `4,000` declined (`88.48%`).",
                  "Stratified 80:20 Split (`random_state=42`): `3,616` training (`417` yes) / `905` unseen test (`104` yes = `11.49%`).",
                  "Keep `'unknown'` Strings: `bank.csv` contains valid `'unknown'` strings (`contact: 1,324`, `poutcome: 3,705`, `education: 187`, `job: 38`). Keeping `'unknown'` preserves true missingness signal (`contact_unknown = 4.6%` conversion!).",
                  "Break-Even Economics: Calling costs `₹50`, conversion earns `₹500` net value -> **`10.0%` Break-Even Rate** (`50 / 500`).",
                ],
                {
                  prompt: "Why does `train_model.py` convert `pdays = -1` (present on 81.95% of rows) to binary `was_previously_contacted` instead of leaving `-1` in a numeric scaler?",
                  options: [
                    "`-1` is a categorical sentinel meaning 'never contacted', NOT one day less than 0; scaling -1 alongside +871 distorts linear coefficients",
                    "Because scikit-learn throws an error on negative integers",
                  ],
                  answer: "`-1` is a categorical sentinel meaning 'never contacted', NOT one day less than 0; scaling -1 alongside +871 distorts linear coefficients",
                  explain: "`-1` vs `1..871` has non-linear sentinel meaning; binarizing it captures first-time vs repeat contact honestly.",
                }
              ),
              mkCode("Feature Prep & Economics in train_model.py", "rex", [
                ["df = pd.read_csv(DATA_PATH, sep=';')", "// semicolon separator in UCI bank.csv! (4,521 x 17)"],
                ["df['was_previously_contacted'] = (df['pdays'] != -1).astype(int)", "// 81.95% rows had sentinel -1"],
                ["dropped = ['duration', 'day', 'pdays']", "// No target leakage, calendar noise, or raw -1 sentinel"],
                ["BREAK_EVEN = 50.0 / 500.0  # 0.10 = 10.0%", "// Every decile above 10% generates positive net profit"],
              ]),
            ],
          },
          keyIdea: {
            summary: "Case #32 strips `duration` (post-call leakage), `day`, and raw `pdays = -1` (replaced by binary `was_previously_contacted`), yielding 14 honest pre-call features across 4,521 UCI rows.",
            invariant: "Drop duration before fitting; replace -1 sentinel with binary flag.",
            time: "5 min read",
            space: "Case #32 Data",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the line in `train_model.py` that sneaks illegal post-call target leakage into pre-campaign scoring:",
              lines: [
                "numeric_features = [",
                "  'age', 'balance', 'campaign', 'previous',",
                "  'duration',  # seconds spent talking AFTER answering phone!",
                "  'was_previously_contacted'",
                "]",
              ],
              bugLine: 2,
              explain: "`duration` (`0–3,025s`) is known only after the phone call happens—never available before dialing!",
            },
            {
              type: "mcq",
              prompt: "If contacting 1 customer costs `₹50` and a subscription nets `₹500`, what minimum conversion rate (`Break-Even`) pays for the call?",
              options: ["10.0% (`₹50 / ₹500`)", "50.0%", "1.0%", "88.5%"],
              answer: "10.0% (`₹50 / ₹500`)",
              explain: "If 1 in 10 calls converts, 10 calls cost `₹500` and earn `₹500` -> `₹0` break-even. Anything `> 10%` earns net profit!",
            },
            {
              type: "truefalse",
              prompt: "In `bank.csv`, replacing string `'unknown'` inside `contact` with median or deleting those 1,324 rows improves honesty.",
              answer: false,
              explain: "`'unknown'` in `contact` is real pre-call behavior (conversion drops to `4.6%` vs `14.4%` cellular)—deleting 1,324 rows would destroy signal and shrink the dataset by 29%!",
            },
            {
              type: "predict",
              prompt: "When loading `streamlit-app/data/bank.csv` with Pandas, why must `pd.read_csv(DATA_PATH, sep=';')` specify `sep=';'`?",
              options: [
                "UCI `bank.csv` uses semicolons as delimiters; default `','` collapses all 17 columns into 1 broken string",
                "Because Python 3 banned comma CSV files",
              ],
              answer: "UCI `bank.csv` uses semicolons as delimiters; default `','` collapses all 17 columns into 1 broken string",
              explain: "Spotting `sep=';'` is a classic real-code debugging detail when running UCI Bank Marketing.",
            },
          ],
        },
        {
          id: "s2ml-u2-l2",
          title: "Decoding train_model.py: Multi-Model Comparison Pipeline",
          subtitle: "Walk line by line through how Logistic Regression, KNN (k=11), and Decision Tree (max_depth=5) are trained fairly",
          xp: 25,
          vizId: "mllab",
          fromScratch: {
            conceptTitle: "One Fair Track for All Three Runners + Always-No Baseline",
            zeroPrereqTag: "Code & Debug",
            cards: [
              mkStory(
                "Fair Olympics: Same Split, Same Preprocessing, Same Metric Rules",
                "byte",
                [
                  "Comparing Logistic Regression on Scaled data against KNN on Unscaled data would cheat! `train_model.py` loops `for model_name, estimator in candidate_models:` wrapping EVERY classifier inside the exact same `ColumnTransformer` + `Pipeline`.",
                  "It tests **4 competitors** on the exact same `3,616 / 905` stratified split and 5-Fold Stratified CV: `Always Predict No` + `LogisticRegression` + `KNeighborsClassifier(11)` + `DecisionTreeClassifier(max_depth=5)`.",
                  "Notice also why we evaluate `y_prob_test = model_pipeline.predict_proba(X_test)[:, 1]` — extracting column `1` (`P(yes)`) so we can rank deciles smoothly!",
                ],
                {
                  type: "boxes",
                  items: ["Always-No (0.00 F1)", "LogReg (0.2388 F1 · 0.7367 AUC)", "KNN k=11 (0.1681 F1 · 0.6840 AUC)", "Tree d=5 (0.1714 F1 · 0.6832 AUC)"],
                  highlight: [1],
                  caption: "Logistic Regression wins F1, 5-Fold CV F1 (0.2397 +- 0.0694), and ROC AUC across N=905.",
                }
              ),
              mkSteps(
                "Reading the Critical Pipeline Lines in `train_model.py`",
                "nova",
                [
                  "`Pipeline([('preprocessor', preprocessor), ('classifier', estimator)])`: Automatically calls `fit_transform` inside each CV fold on train folds ONLY, then `.transform` on the held-out fold!",
                  "`cross_val_score(model_pipeline, X_train, y_train, cv=cv_splitter, scoring='f1')`: Scores F1 stability across 5 folds BEFORE touching `X_test`.",
                  "`predict_proba(X_test)[:, 1]`: Column 0 is `P(no)`, Column 1 is `P(yes)`. Passing column 1 into `roc_auc_score` and Decile ranking gives exact sorting scores.",
                  "`confusion_matrix(y_test, y_pred_test).ravel()`: Unpacks `tn, fp, fn, tp` cleanly so every report table prints exact counts (`787, 14, 88, 16`).",
                ],
                {
                  prompt: "Inside `y_prob_test = model_pipeline.predict_proba(X_test)[:, 1]`, why slice `[:, 1]` instead of `[:, 0]`?",
                  options: [
                    "Column index `1` holds probability of positive class `1` (`yes`), whereas column `0` holds `P(no)`",
                    "Column `0` is always row ID",
                  ],
                  answer: "Column index `1` holds probability of positive class `1` (`yes`), whereas column `0` holds `P(no)`",
                  explain: "Passing `[:, 0]` into ROC AUC or Decile sorting would accidentally sort non-buyers to the top!",
                }
              ),
              mkCode("Real Lines from train_model.py (Lines 234–305)", "rex", [
                ["cv_splitter = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)", "Reproducible 5-fold stratified CV on training set only."],
                ["cross_val_score(model_pipeline, X_train, y_train, cv=cv_splitter, scoring='f1')", "F1 avoids accuracy bias inside each fold."],
                ["y_prob_test = model_pipeline.predict_proba(X_test)[:, 1]", "Grabs continuous P(yes) for AUC & Gains ranking."],
                ["tn, fp, fn, tp = confusion_matrix(y_test, y_pred_test).ravel()", "Exact counts: LogReg gets (787 TN, 14 FP, 88 FN, 16 TP) at 0.50 cutoff."],
              ]),
            ],
          },
          keyIdea: {
            summary: "`train_model.py` compares all 3 classifiers inside an identical `ColumnTransformer -> Pipeline` loop using 5-Fold Stratified CV and unseen `N=905` test probabilities.",
            invariant: "predict_proba(X)[:, 1] extracts P(yes); fit CV inside Pipeline.",
            time: "5 min read",
            space: "train_model.py",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the buggy line in this evaluation snippet that would flip ROC AUC upside down (`~0.26` instead of `0.7367`) and rank worst leads at `Decile 1`:",
              lines: [
                "model_pipeline.fit(X_train, y_train)",
                "y_pred_test = model_pipeline.predict(X_test)",
                "y_prob_test = model_pipeline.predict_proba(X_test)[:, 0]",
                "auc = roc_auc_score(y_test, y_prob_test)",
              ],
              bugLine: 2,
              explain: "Column `[:, 0]` is `P(no)`! Use `[:, 1]` for positive class `1` (`yes`).",
            },
            {
              type: "fillblank",
              prompt: "Complete the Sklearn `cross_val_score` scoring metric chosen in `train_model.py` to avoid the 88.5% Accuracy Trap:",
              codeBefore: "cv_f1 = cross_val_score(model_pipeline, X_train, y_train, cv=cv_splitter, scoring='",
              codeAfter: "')",
              options: ["f1", "accuracy", "r2", "neg_mean_squared_error"],
              answer: "f1",
              explain: "`scoring='f1'` balances Precision and Recall across imbalanced folds.",
            },
            {
              type: "truefalse",
              prompt: "Passing `model_pipeline` (containing `preprocessor` + `estimator`) directly into `cross_val_score` prevents fold-to-fold scaling leakage automatically.",
              answer: true,
              explain: "Sklearn clones and fits `preprocessor` freshly on every 4-fold training split inside `cross_val_score`.",
            },
            {
              type: "mcq",
              prompt: "Why did `KNN (k=11)` underperform Logistic Regression (`0.6840` vs `0.7367` AUC) on high-dimensional one-hot UCI data?",
              options: [
                "Distance metrics blur across dozens of sparse one-hot columns (curse of dimensionality) and give no readable odds ratios",
                "KNN cannot predict binary targets",
                "KNN only works on audio waveforms",
                "KNN crashed on negative `balance` values",
              ],
              answer: "Distance metrics blur across dozens of sparse one-hot columns (curse of dimensionality) and give no readable odds ratios",
              explain: "Sparse one-hot features weaken Euclidean distances, whereas Logistic Regression gives clean log-odds & smooth probability calibration.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 3: LOGISTIC REGRESSION, ODDS & 10-DECILE GAINS ───────────────── */
    {
      id: "s2ml_u3",
      unitNum: 3,
      co: "Unit 3 · LogReg & ROI",
      title: "Unit 3 · LogReg Odds, Accuracy Trap & +₹17,400 Gains",
      subtitle: "4.06x poutcome_success, 0.73x housing, 0.46x contact_unknown, Top-30% Gains & D5–D10 losses",
      guidebook: {
        overview:
          "Logistic Regression turns weighted customer clues (`z = b0 + sum w_i x_i`) through the Sigmoid curve `1 / (1 + e^-z)` into smooth probabilities—and gives exact plain-English Odds Ratios (`e^w`) marketing directors can trust immediately.",
        keyPoints: [
          "Real UCI Model Comparison (`N = 905` test): LogReg wins with **`0.2388` F1**, **`0.7367` ROC AUC**, and **`0.2397 +- 0.0694` CV F1** vs KNN `k=11` (`0.1681` F1 / `0.6840` AUC) & Decision Tree `max_depth=5` (`0.1714` F1 / `0.6832` AUC).",
          "3 Key Odds Ratios (`Intercept = -0.5857`): `poutcome_success` (`+1.4017` -> **`4.06x` odds**, `64.3%` conversion!); `housing_yes` (`-0.3091` -> **`0.73x` odds**, `-27%`); `contact_unknown` (`-0.7843` -> **`0.46x` odds**, `4.6%` vs `14.4%` cellular); `campaign` (`-0.1814` -> **`0.83x` odds**).",
          "Accuracy Trap: `Always-No = 88.51% Acc / ₹0`; `50%` cutoff catches only `16/104` buyers (`+₹6,500`); **Top 30% (`D1–D3`, `272` calls, prob `>= 12.24%`)** gets `72.15%` Acc (`591 TN, 210 FP, 42 FN, 62 TP`) yet catches **`62/104` buyers (`59.62%` cum gain, `1.98x` lift)** = **`+₹17,400` net profit (`127.9%` ROI)** vs **`+₹2,029`** random (**`+₹15,371` profit lift**!).",
          "`D4` (`10.00%`, `9/90`) hits exact `₹0` break-even; `D5–D10` lose **`₹10,650`** combined, pulling a `100%` Mass Blast (`905` calls) down to `+₹6,750`!",
        ],
        blueprintLabel: "Sigmoid, Odds Multiplier & Profit Decile Math",
        blueprintCode: `// Sigmoid & Odds Ratio
z = b0 + w1*x1 + ... + wk*xk;  // High preset z = +1.83 -> P = 86.2% (TARGET)
P(yes) = 1 / (1 + exp(-z));    // Low preset  z = -4.49 -> P = 1.1%  (SKIP)
OddsRatio = exp(coef);         // poutcome_success: exp(+1.4017) = 4.06x!

// Top-30% Decile Economics (D1 + D2 + D3 = 272 contacts, ₹13,600 cost)
D1: 33 buyers (36.26%, +₹11,950)
D2: 18 buyers (20.00%, +₹4,500)
D3: 11 buyers (12.09%, +₹950)
Total D1-D3 = 62/104 buyers (59.62% gain) -> Revenue ₹31,000 - Cost ₹13,600 = +₹17,400 NET!`,
        comparisonTable: {
          headers: ["Targeting Strategy (N = 905)", "Calls (₹50)", "Buyers Caught", "Net Profit", "Accuracy"],
          rows: [
            ["Always Predict No (Baseline)", "0 (₹0)", "0 / 104 (0%)", "₹0", "88.51% (TRAP!)"],
            ["LogReg Default 50% Cutoff", "30 (₹1,500)", "16 / 104 (15.4%)", "+₹6,500", "88.73%"],
            ["Random 30% Calling", "272 (₹13,600)", "~31.3 / 104 (30%)", "+₹2,029", "—"],
            ["Top 30% Ranked (`D1–D3`, >= 12.24%)", "272 (₹13,600)", "62 / 104 (59.62%)", "+₹17,400 (127.9% ROI)", "72.15% (Best ROI!)"],
            ["100% Mass Blast (`D1–D10`)", "905 (₹45,250)", "104 / 104 (100%)", "+₹6,750 (-₹10.65k D5–D10!)", "11.49%"],
          ],
        },
        labProblems: [
          "Explain why `4.06x` poutcome_success, `0.73x` housing_yes, and `0.46x` contact_unknown make immediate common sense to a bank manager.",
          "Explain why calling Top 40% (`D1–D4`) yields exact ₹0 marginal gain on `D4`, while calling `D5–D10` actually destroys `₹10,650` of profit.",
        ],
      },
      lessons: [
        {
          id: "s2ml-u3-l1",
          title: "Sigmoid Math & Real Odds Ratios (4.06x, 0.73x, 0.46x)",
          subtitle: "Why Logistic Regression beat KNN & Tree—and turning coefficients into clear business multipliers",
          xp: 25,
          vizId: "mllab",
          fromScratch: {
            conceptTitle: "Converting Clues into a Smooth 0%–100% Buyer Score",
            zeroPrereqTag: "Pillar 2 · LogReg",
            cards: [
              mkStory(
                "Weighted Pro/Con Scorecard -> S-Curve Dial",
                "byte",
                [
                  "Imagine adding points on a scorecard (`z`): starting from a skeptical base (`-0.5857`), a prior successful offer adds **`+1.4017` points**, an active housing mortgage trims **`-0.3091`**, and unknown contact trims **`-0.7843`**.",
                  "Then the **Sigmoid function** `1 / (1 + e^-z)` bends any total `z` (from `-∞` to `+∞`) smoothly between **`0%` and `100%`**.",
                  "Take `e^(weight)` to get an instant **Odds Multiplier**: `e^(+1.4017) = 4.06x` higher odds, while `e^(-0.7843) = 0.46x` odds!",
                ],
                {
                  type: "boxes",
                  items: ["poutcome_success: 4.06x (+1.40)", "cellular vs unknown: 0.46x (-0.78)", "housing_yes: 0.73x (-0.31)", "campaign fatigue: 0.83x (-0.18)"],
                  highlight: [0],
                  caption: "Real fitted UCI bank.csv coefficients explain WHY a lead scores 86.2% (TARGET) vs 1.1% (SKIP).",
                }
              ),
              mkSteps(
                "3-Classifier Showdown + High vs Low Streamlit Presets",
                "nova",
                [
                  "Why LogReg Wins: `0.2388` F1, `0.7367` AUC, and `0.2397 +- 0.0694` 5-Fold CV F1—beating Decision Tree (`max_depth=5`: tied chunky boxes, `0.6832` AUC) and KNN (`k=11`: `0.6840` AUC, zero feature odds).",
                  "Odds Driver 1 (`poutcome_success`): **`4.06x`** odds multiplier (`64.3%` raw conversion vs `11.5%` average!).",
                  "Odds Driver 2 (`housing_yes`): **`0.73x`** odds (`8.6%` conversion with housing loan vs `15.3%` without—free cash flows go to EMIs).",
                  "Odds Driver 3 (`contact_unknown`): **`0.46x`** odds (`4.6%` vs `14.4%` cellular—unverified landline/old leads rarely convert).",
                  "Preset Sanity (`app.py`): High profile hits `z = +1.83` -> **`86.2% TARGET`** (`D1`); Low profile hits `z = -4.49` -> **`1.1% SKIP`** (`D10`).",
                ],
                {
                  prompt: "If a feature's Logistic Regression coefficient is `0.000`, what is its Odds Ratio (`e^0`)?",
                  options: ["1.00x (neutral — changes odds by 0%)", "0.00x (forces probability to 0%)"],
                  answer: "1.00x (neutral — changes odds by 0%)",
                  explain: "`exp(0) = 1.0`: positive coefficients (>0) give multipliers > 1.0; negative give multipliers between 0 and 1!",
                }
              ),
              mkCode("Odds & Sigmoid Math in app.py (explain_single_customer)", "rex", [
                ["log_odds = float(fitted_pipe.decision_function(customer_df)[0])", "// z = b0 + sum(x_i * coef_i)"],
                ["prob = float(fitted_pipe.predict_proba(customer_df)[0, 1])", "// Sigmoid(z) -> 0.862 (High) vs 0.011 (Low)"],
                ["odds_multiplier = np.exp(contrib)", "// Positive coef -> >1.0x push YES; Negative -> <1.0x pull NO"],
                ["# poutcome_success (+1.4017 -> 4.06x)  |  housing_yes (-0.3091 -> 0.73x)  |  contact_unknown (-0.7843 -> 0.46x)", "Exact real UCI drivers."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Logistic Regression turns weighted clues into calibrated Sigmoid probabilities and clean Odds Ratios (`4.06x`, `0.73x`, `0.46x`), beating KNN and Decision Tree across F1, CV F1, and ROC AUC.",
            invariant: "Odds Ratio = exp(coef); coef > 0 raises odds (>1x), coef < 0 lowers odds (<1x).",
            time: "5 min read",
            space: "LogReg & Odds",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each real UCI `bank.csv` Logistic Regression driver to its Odds Ratio and plain meaning:",
              pairs: [
                ["poutcome_success (+1.4017)", "4.06x odds — past buyers say Yes again (64.3%!)"],
                ["housing_yes (-0.3091)", "0.73x odds — mortgage EMI squeezes spare deposits"],
                ["contact_unknown (-0.7843)", "0.46x odds — unverified channel hurts pickup"],
                ["campaign (-0.1814)", "0.83x per call — repeated dialing creates fatigue"],
              ],
              explain: "Examiners love seeing `exp(coef)` connected directly to banking intuition.",
            },
            {
              type: "predict",
              prompt: "Why does `Decision Tree (max_depth=5)` struggle to produce smooth Top-10%, Top-20%, Top-30% campaign ranking lists compared to Logistic Regression?",
              options: [
                "Shallow trees assign identical tied probabilities to hundreds of customers in the same leaf box (coarser `0.6832` AUC)",
                "Decision Trees cannot output numbers",
                "Decision Trees forbid binary targets",
                "Trees require GPU clusters",
              ],
              answer: "Shallow trees assign identical tied probabilities to hundreds of customers in the same leaf box (coarser `0.6832` AUC)",
              explain: "With max_depth=5, <=32 leaves lump whole buckets at equal ties, whereas Logistic Regression ranks continuously!",
            },
            {
              type: "truefalse",
              prompt: "On `N=905` test rows and 5-Fold Stratified CV, Logistic Regression outperformed KNN (`k=11`) and Decision Tree (`max_depth=5`) across BOTH F1 Score and ROC AUC.",
              answer: true,
              explain: "LogReg achieved 0.2388 F1 (CV 0.2397) and 0.7367 AUC — #1 on both metrics.",
            },
            {
              type: "fillblank",
              prompt: "Complete the High-Likelihood Preset predicted probability shown on Tab 1 of `app.py` (`z = +1.83`):",
              codeBefore: "const HIGH_PRESET_PROB_PCT = ",
              codeAfter: "; // Ranked inside Decile 1 (TARGET)",
              options: ["86.2", "1.1", "50.0", "11.5"],
              answer: "86.2",
              explain: "`1 / (1 + exp(-1.83)) ≈ 0.862 -> 86.2%`, vs `1.1%` for the Low preset (`z = -4.49`).",
            },
          ],
        },
        {
          id: "s2ml-u3-l2",
          title: "The 88.51% Accuracy Trap & +₹17,400 Top-30% Gains Math",
          subtitle: "Why 72.15% Accuracy earns +₹17,400 while 88.51% Accuracy earns ₹0 — and why D5–D10 lose money",
          xp: 25,
          vizId: "mllab",
          fromScratch: {
            conceptTitle: "Ranking Profit Above the 10.0% Break-Even Bar",
            zeroPrereqTag: "Gains & ROI",
            cards: [
              mkStory(
                "Why Default 50% Cutoffs Miss 88 Out of 104 Buyers",
                "byte",
                [
                  "At a rigid **50% cutoff**, our Logistic Regression calls ONLY `30` customers (`TP=16`), leaving **`88` willing buyers uncalled** (`+₹6,500` net)!",
                  "Wait—why demand 50% confidence when calling only costs `₹50` and a sale pays **`₹500`**? Any segment converting **above `10.0%`** makes profit!",
                  "By sorting all `905` test leads from highest probability to lowest into **10 Deciles (`D1..D10`)**, the **Top 30% (`D1–D3`, `272` calls, prob >= `12.24%`)** captures **`62 / 104` buyers (`59.62%` cum gain)** for **`+₹17,400` net profit (`127.9%` ROI)**!",
                ],
                {
                  type: "boxes",
                  items: ["D1: 36.3% (+₹11.95k)", "D2: 20.0% (+₹4.50k)", "D3: 12.1% (+₹950)", "D4: 10.0% (₹0)", "D5–D10: LOSS (-₹10.65k)"],
                  highlight: [0, 1, 2],
                  caption: "Stop at D3 (Top 30%, 12.24% cutoff): D4 merely breaks even; D5–D10 actively lose ₹10,650!",
                }
              ),
              mkSteps(
                "Every Exact Number in `outputs/gains_table.csv`",
                "nova",
                [
                  "Always-No Trap: `801 TN, 104 FN` -> `88.51%` Accuracy, **`₹0`** Profit.",
                  "Random 30% Calling (`272` calls, `₹13,600` cost): Hits baseline `11.49%` = `31.26` expected buyers -> **`+₹2,029`** net profit (`14.9%` ROI).",
                  "Model Top 30% (`D1=33, D2=18, D3=11` = **`62/104` buyers = `59.62%` gain**, `1.98x` lift): Revenue `62 * ₹500 = ₹31,000` minus Cost `272 * ₹50 = ₹13,600` = **`+₹17,400` net profit (`+₹15,371` profit lift over random!)**.",
                  "Threshold Confusion Matrix @ Top 30%: `591 TN, 210 FP, 42 FN, 62 TP` -> `72.15%` Accuracy (lower accuracy than Always-No, massively higher cash profit!).",
                  "100% Mass Blast Trap: Calling `D5–D10` loses `₹10,650` combined, pulling profit DOWN from `+₹17,400` to `+₹6,750`!",
                ],
                {
                  prompt: "Management asks: 'Should we call everyone (`100%`, 905 leads) so we don't miss the remaining 42 buyers in D4–D10?'",
                  options: [
                    "No — `D5–D10` convert under `10.0%` break-even and lose `₹10,650` net, slashing total profit from `+₹17,400` down to `+₹6,750`",
                    "Yes — calling every lead always maximizes total net profit",
                  ],
                  answer: "No — `D5–D10` convert under `10.0%` break-even and lose `₹10,650` net, slashing total profit from `+₹17,400` down to `+₹6,750`",
                  explain: "When call cost (`₹50`) > expected value (`p * ₹500`), every extra call loses money on average.",
                }
              ),
              mkCode("Profit & Lift Calculator Decoded", "rex", [
                ["// Top-30% Model (272 contacts, D1-D3 >= 12.24%)", "62 * 500 - 272 * 50 = 31000 - 13600 = +₹17,400 (127.9% ROI)"],
                ["// Random 30% Calling (272 contacts)", "31.26 * 500 - 13600 = +₹2,029 (14.9% ROI)"],
                ["// Lift = Model Net - Random Net", "+₹17,400 - +₹2,029 = +₹15,371 extra profit on same ₹13.6k spend!"],
                ["// Break-Even Point (D4 = 9/90 = 10.00%)", "9 * 500 - 90 * 50 = ₹4,500 - ₹4,500 = ₹0 exact reserve threshold"],
              ]),
            ],
          },
          keyIdea: {
            summary: "Ranking Top 30% (`D1–D3`, `>= 12.24%` prob) catches `62/104` buyers (`59.62%` gain) for `+₹17,400` net (`+₹15,371` over random), defeating both `88.51%` Always-No (`₹0`) and 100% Mass Blast (`+₹6,750`).",
            invariant: "Call while expected conversion rate > Break-Even (Cost / Value = 10.0%).",
            time: "5 min read",
            space: "10-Decile ROI",
          },
          challenges: [
            {
              type: "fillblank",
              prompt: "Fill the exact number of test buyers captured in the Top 30% (`D1 + D2 + D3` out of `104` total buyers, `59.62%` gain):",
              codeBefore: "const TOP30_BUYERS = 33 + 18 + 11; // equals ",
              codeAfter: " buyers out of 104",
              options: ["62", "16", "31", "104"],
              answer: "62",
              explain: "`33 (D1) + 18 (D2) + 11 (D3) = 62` buyers (`59.62%` of all conversions from just `30%` of calls = `1.98x` lift).",
            },
            {
              type: "mcq",
              prompt: "What happens mathematically at `Decile 4` (`9` buyers in `90` calls = `10.00%` response rate) with `₹50` cost and `₹500` value?",
              options: [
                "Exact Break-Even (`₹4,500` revenue - `₹4,500` cost = `₹0` net reserve); deciles below D4 lose money",
                "It earns `+₹10,000` net profit",
                "It triggers a target leakage warning",
                "Accuracy jumps to 100%",
              ],
              answer: "Exact Break-Even (`₹4,500` revenue - `₹4,500` cost = `₹0` net reserve); deciles below D4 lose money",
              explain: "That crisp `10.00%` break-even in `D4` makes the cutoff decision visually undeniable on `gains_chart.png`.",
            },
            {
              type: "truefalse",
              prompt: "Saying `Yes` only when predicted probability is `>= 50%` earns MORE profit (`+₹6,500`) than calling the ranked Top 30% down to `>= 12.24%` (`+₹17,400`).",
              answer: false,
              explain: "Default `50%` leaves `88` profitable buyers uncalled (`> 10%` break-even) and loses `₹10,900` in missed profit!",
            },
            {
              type: "codeblocks",
              prompt: "Sort these 4 test-set campaign choices from HIGHEST net profit down to LOWEST (`N=905`):",
              tokens: [
                "4. Always Predict No (₹0 profit)",
                "2. 100% Mass Blast (+₹6,750 profit)",
                "1. Top 30% D1–D3 Ranked (+₹17,400 profit)",
                "3. Random 30% Calling (+₹2,029 profit)",
              ],
              answerTokens: [
                "1. Top 30% D1–D3 Ranked (+₹17,400 profit)",
                "2. 100% Mass Blast (+₹6,750 profit)",
                "3. Random 30% Calling (+₹2,029 profit)",
                "4. Always Predict No (₹0 profit)",
              ],
              explain: "Targeted ranking doubles+ even 100% blasting while costing only 30% of the calling budget!",
            },
          ],
        },
        {
          id: "s2ml-u3-l3",
          title: "90/10 A/B Pilot & Fatigue / DND / Fairness Guardrails",
          subtitle: "Why real ML deployment pairs predictions with frequency caps, consent opt-outs & demographic parity",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "A Great Model Inside Bad Ethics Destroys Customer Trust",
            zeroPrereqTag: "Pilot & Governance",
            cards: [
              mkStory(
                "What Happens If Marketing Calls Someone 8 Times Because They Scored 86%?",
                "byte",
                [
                  "Suppose Rajesh scores `86.2%`. An excited team dials him Monday, Tuesday, Wednesday—annoying him straight to a DND complaint! Remember UCI data shows **`campaign > 5` cuts response nearly in half (`13.8% -> 7.2%`)**.",
                  "Even worse: before claiming victory permanently from offline test tables, smart ML teams run a live **`90/10` A/B Pilot for 14 days** (`90%` Model Top-30% vs `10%` Random Control).",
                  "And quarterly fairness audits check `age`, `job`, and `marital` conversion parity while suppressing `default='yes'` distressed accounts.",
                ],
                {
                  type: "compare",
                  left: { label: "90% Treatment Group", value: "Top-30% Ranked", sub: "Targeted by LogReg >= 12.24% score" },
                  right: { label: "10% Control Group", value: "Random 30%", sub: "Proves real-world >= 1.5x–2.0x lift over 14 days" },
                  caption: "Deploy permanently ONLY if Treatment beats Control cleanly AND opt-out rate stays < 0.5%.",
                }
              ),
              mkSteps(
                "Three Mandatory Production Guardrails (Tab 4 of `app.py`)",
                "nova",
                [
                  "1. Contact Fatigue Guardrails: Cap `campaign <= 3` contacts, maximum `1` promotional offer every 30 days, and enforce a `90-day cooldown` after 2 ignored calls.",
                  "2. Consent & Channel Ethics: Pre-score DND scrub before calling, honor opt-out within 24 hours, and avoid blasting low-consent `contact='unknown'` lists.",
                  "3. Fairness & Responsible Targeting: Audit prediction rates quarterly across `age`, `job`, and `marital` groups; exclude financially distressed `default='yes'` accounts from aggressive sales.",
                  "Pilot Exit Gates: Roll out 100% after 14 days only if conversion lift reaches `>= 1.5x–2.0x` and complaint/opt-out rate remains `< 0.5%`.",
                ],
                {
                  prompt: "Why keep a `10%` Random Control slice during the 14-day live pilot instead of routing 100% of agents immediately to Top-30%?",
                  options: [
                    "To measure genuine real-world causal lift cleanly under current week market/interest-rate conditions",
                    "Because Streamlit only runs on 90% of rows",
                  ],
                  answer: "To measure genuine real-world causal lift cleanly under current week market/interest-rate conditions",
                  explain: "Interest rates or festivals shift response rates every week; simultaneous 90/10 A/B isolates model impact fairly.",
                }
              ),
              mkCode("Campaign Guardrail Rules & UCI Fatigue Evidence", "rex", [
                ["campaign == 1 call -> 13.8% conversion", "campaign > 5 calls -> drops to 7.2% (below break-even!)"],
                ["if (campaign_count >= 3 || dnd_flagged || days_since_offer < 30): SKIP", "Hard contact guardrail before dialing"],
                ["AB_Pilot = 90% Treatment (Top 30%) vs 10% Control (Random)", "14 days -> promote iff lift >= 1.5x–2.0x & opt_outs < 0.5%"],
                ["Fairness Check: suppress default == 'yes'; monitor age/job/marital parity", "Quarterly Responsible AI governance"],
              ]),
            ],
          },
          keyIdea: {
            summary: "Before full rollout, validate live lift via a 14-day `90/10` A/B test while enforcing `campaign <= 3` fatigue caps, 24h DND compliance, and quarterly fairness audits.",
            invariant: "Real-world deployment needs 90/10 A/B proof + fatigue & DND guardrails.",
            time: "5 min read",
            space: "Governance & A/B",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "What happens in UCI `bank.csv` as dialing `campaign` climbs above 5 calls on the same client?",
              options: [
                "Conversion drops sharply from `13.8%` at 1 call down to `7.2%` (`< 10%` break-even — losing money and hurting goodwill)",
                "Conversion jumps to 90%",
                "Client balance doubles",
                "Call costs drop to ₹0",
              ],
              answer: "Conversion drops sharply from `13.8%` at 1 call down to `7.2%` (`< 10%` break-even — losing money and hurting goodwill)",
              explain: "Empirical fatigue curve proves why capping `campaign <= 3` protects BOTH customer goodwill and profit margin.",
            },
            {
              type: "truefalse",
              prompt: "During the 14-day `90/10` A/B pilot, if conversion lift hits `1.9x` but opt-out complaints spike to `3.2%` (`> 0.5%` limit), you should pause and tighten contact rules before full rollout.",
              answer: true,
              explain: "Both ROI lift (`>= 1.5x–2.0x`) AND healthy customer opt-out ceiling (`< 0.5%`) must pass together.",
            },
            {
              type: "matchpairs",
              prompt: "Match each Tab 4 governance control to its exact operational rule:",
              pairs: [
                ["Fatigue Cap", "Max 3 calls/campaign, 1 offer/30d, 90d pause after 2 ignores"],
                ["Consent Scrub", "Pre-score DND filter + 24h opt-out + skip `contact=unknown`"],
                ["Fairness Audit", "Suppress `default=yes`; quarterly `age/job/marital` parity check"],
                ["90/10 A/B Gate", "14-day live check demanding >=1.5x–2.0x lift & <0.5% opt-outs"],
              ],
              explain: "Operational guardrails turn an academic F1 score into safe banking software.",
            },
            {
              type: "spotbug",
              prompt: "Click the line in this campaign dialer filter that breaks Consent & Fairness governance:",
              lines: [
                "eligible = scored_leads.copy()",
                "eligible = eligible[eligible['pred_prob'] >= 0.1224]",
                "eligible = eligible[eligible['campaign'] <= 3]",
                "# BUG: dialing default=='yes' & DND users without filtering!",
              ],
              bugLine: 3,
              explain: "Must scrub DND opt-outs and exclude financially distressed `default=='yes'` accounts BEFORE dialing!",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 4: STREAMLIT app.py DEBUGGING & 20-MARK VIVA ───────────────── */
    {
      id: "s2ml_u4",
      unitNum: 4,
      co: "Unit 4 · App & Viva",
      title: "Unit 4 · Streamlit app.py Debugging & 20-Mark Viva",
      subtitle: "@st.cache_resource vs cache_data, Budget Simulator math, debugging app.py & full 20-mark defense",
      guidebook: {
        overview:
          "Prof. Karan Rathod's Case Study #32 rubric allocates 5 full marks to live Demonstration (`streamlit-app/app.py`, verified by `AppTest`). Know why `load_trained_pipeline()` uses `@st.cache_resource`, how `explain_single_customer()` avoids stale scaling skew, and every number across all 4 rubric pillars.",
        keyPoints: [
          "`@st.cache_resource` vs `@st.cache_data` in `app.py`: Use `@st.cache_resource` for non-serializable ML models (`joblib.load('models/campaign_model.pkl')`) so all tabs/users share ONE memory object; use `@st.cache_data` for immutable DataFrames (`bank.csv`, `outputs/*.csv`).",
          "`apply_preset()` & `session_state`: Initializing widget defaults once keeps Tab 1 (`High 86.2% TARGET` / `Low 1.1% SKIP` presets) and Tab 3 (`Budget Simulator`) cleanly synchronized.",
          "`find_asset()` Path Fallback: Checks both `../assets/` (local sprint folder) and `./assets/` (Streamlit Community Cloud standalone folder) so PNG charts never break upon cloud push.",
          "Top Viva Defense: LogReg beats KNN/Tree on F1 (`0.2388`), CV F1 (`0.2397`), and AUC (`0.7367`); Top 30% (`72.15%` Acc) earns `+₹17,400` vs Always-No (`88.51%` Acc / `₹0`); `duration` (`0–3,025s`) dropped for zero leakage.",
        ],
        blueprintLabel: "Streamlit Caching & Explainability Helpers (app.py)",
        blueprintCode: `@st.cache_resource
def load_trained_pipeline():
    return joblib.load(MODEL_PATH)   # Pipeline = ColumnTransformer + LogReg (cached once!)

@st.cache_data
def load_dataset():
    return pd.read_csv(DATA_PATH, sep=";")  # Cached DataFrame table

# Live Presets verified on app.py:
# HIGH_PROFILE -> z=+1.83 -> 86.2% TARGET (Decile 1)
# LOW_PROFILE  -> z=-4.49 -> 1.1%  SKIP   (Decile 10)`,
        comparisonTable: {
          headers: ["Rubric Pillar (5 Marks)", "Open This Exact Artifact", "Deliverable Headline Proof"],
          rows: [
            ["1. Problem Definition", "solution-report.md §1–2 + eda_overview.png", "UCI 4,521 rows, 11.52% yes, duration leakage stripped, pdays=-1 binarized, 10.0% break-even"],
            ["2. ML Development", "train_model.py + campaign_model.pkl + sigmoid_odds.png", "80:20 stratified, Pipeline, 3 classifiers, 4.06x / 0.73x / 0.46x odds drivers"],
            ["3. Model Evaluation", "model_comparison.csv + gains_chart.png + confusion_matrix.png", "0.2388 F1, 0.7367 AUC, 0.2397 CV F1, 88.5% trap, Top 30% 62/104 (+₹17,400 net)"],
            ["4. Demonstration", "streamlit run app.py + AppTest + 3-step Cloud README", "4 tabs, High 86.2% / Low 1.1% presets, live Cost/Value/Top% simulator, 90/10 A/B"],
          ],
        },
        labProblems: [
          "Debug why changing `session_state` inside a Streamlit button callback works cleanly while mutating AFTER rendering a widget raises `StreamlitAPIException`.",
          "Explain why `models/campaign_model.pkl` is only ~15 KB yet carries every scaler mean, std, imputer median, and one-hot mapping.",
        ],
      },
      lessons: [
        {
          id: "s2ml-u4-l1",
          title: "Debugging Streamlit app.py: Caching, State & Live Drivers",
          subtitle: "Why @st.cache_resource stops reloading pkl on every slider drag, plus explain_single_customer()",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Why Streamlit Reruns top-to-bottom on Every Click—and How Caching Saves You",
            zeroPrereqTag: "Code & Debug",
            cards: [
              mkStory(
                "A Whiteboard That Erases and Redraws Every Time You Press a Button",
                "byte",
                [
                  "Unlike static websites, **Streamlit** re-runs your entire `app.py` Python script from Line 1 to the bottom EVERY single time a user drags a slider or clicks a preset button!",
                  "If `joblib.load('campaign_model.pkl')` and `pd.read_csv('bank.csv')` ran freshly on every drag, the UI would freeze! Putting `@st.cache_resource` on the ML Pipeline and `@st.cache_data` on CSV tables loads them ONCE into memory.",
                  "Notice how `HIGH_PROFILE` (`86.2% TARGET`) and `LOW_PROFILE` (`1.1% SKIP`) update `st.session_state` via `on_click=apply_preset` BEFORE the rerun draws widgets—preventing Streamlit's dreaded `cannot modify widget key after instantiation` error!",
                ],
                {
                  type: "compare",
                  left: { label: "@st.cache_resource", value: "ML Models / DB", sub: "Shares 1 live Pipeline object without pickling copies" },
                  right: { label: "@st.cache_data", value: "CSV / JSON Tables", sub: "Caches clean DataFrame copies safely per call" },
                  caption: "Verified cleanly via automated `streamlit.testing.v1.AppTest` (`APP TEST PASSED`)!",
                }
              ),
              mkSteps(
                "4-Tab Layout & Exact Code Inside `app.py`",
                "nova",
                [
                  "Tab 1 (Live Predictor): Presets (`High 86.2%` / `Low 1.1%`), 14 form fields, Decile badge, plus `explain_single_customer()` decomposing `x_dense * coefs` into plain-English active feature drivers.",
                  "Tab 2 (EDA & Leakage Guard): Shows `4,521` UCI counts, why `duration` (`0–3,025s`) & `pdays = -1` (`81.95%`) were fixed, and embedded `eda_overview.png`.",
                  "Tab 3 (Gains & Profit Simulator): Interactive sliders (`sim_cost`, `sim_value`, `sim_top_pct`) dynamically recomputing Profit Curve, Random Baseline Profit, Break-Even Rate, and Net Lift.",
                  "Tab 4 (A/B Pilot & Rules): `90/10` A/B design + fatigue/DND/fairness checklists + 3-step Community Cloud deploy guide.",
                ],
                {
                  prompt: "If you assign `st.session_state['inp_age'] = 36` AFTER rendering `st.number_input(..., key='inp_age')`, what happens in Streamlit?",
                  options: [
                    "`StreamlitAPIException` crash — widget keys must be mutated inside an `on_click` callback or BEFORE rendering the widget",
                    "Streamlit automatically converts the number to a string",
                  ],
                  answer: "`StreamlitAPIException` crash — widget keys must be mutated inside an `on_click` callback or BEFORE rendering the widget",
                  explain: "Using `on_click=apply_preset, args=(HIGH_PROFILE,)` runs BEFORE the script redraws widgets—clean & bug-free!",
                }
              ),
              mkCode("Real Lines from streamlit-app/app.py", "rex", [
                ["@st.cache_resource -> def load_trained_pipeline(): return joblib.load(MODEL_PATH)", "Loads ColumnTransformer + LogReg once."],
                ["for folder in (BASE_DIR.parent / 'assets', BASE_DIR / 'assets'):", "find_asset() works both locally AND on Community Cloud!"],
                ["x_dense = prep.transform(customer_df).toarray()[0]; contrib = x_dense * coefs", "Computes exact per-feature log-odds impact on this customer."],
                ["st.button('Load High Preset', on_click=apply_preset, args=(HIGH_PROFILE,))", "Updates session_state safely pre-rerun."],
              ]),
            ],
          },
          keyIdea: {
            summary: "`app.py` stays instant via `@st.cache_resource` (model) + `@st.cache_data` (CSVs), safe `on_click` preset callbacks, and live per-customer log-odds attribution.",
            invariant: "Mutate widget session_state ONLY in callbacks or before widget creation.",
            time: "5 min read",
            space: "Streamlit app.py",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Click the buggy line that breaks Streamlit deployment if a folder lacks a parent `assets/` directory:",
              lines: [
                "def find_asset(filename):",
                "  # Only hardcodes ../assets/ with zero fallback when app folder is pushed standalone!",
                "  return BASE_DIR.parent / 'assets' / filename",
              ],
              bugLine: 2,
              explain: "Checking both `(BASE_DIR.parent / 'assets', BASE_DIR / 'assets')` works identically in local sprint repos AND standalone Cloud deploys!",
            },
            {
              type: "mcq",
              prompt: "In `app.py`, how does `explain_single_customer()` compute each active trait's exact log-odds contribution for a visitor?",
              options: [
                "Transforms the 1 customer row via `prep.transform()` and multiplies each non-zero encoded value by `classifier.coef_[0]`",
                "Uses a random number generator weighted by age",
                "Sends the customer row to an external GPT chat endpoint",
                "Retrains a fresh Decision Tree on every form change",
              ],
              answer: "Transforms the 1 customer row via `prep.transform()` and multiplies each non-zero encoded value by `classifier.coef_[0]`",
              explain: "Exact linear additive decomposition: `z = intercept + sum(x_dense * coefs)`—zero approximation error!",
            },
            {
              type: "truefalse",
              prompt: "When a user opens `app.py`, `AppTest` verified that all 4 tabs, High/Low presets, and simulator controls execute with zero unhandled exceptions.",
              answer: true,
              explain: "Automated `streamlit.testing.v1.AppTest` (`APP TEST PASSED`) verifies full UI + pipeline integration cleanly.",
            },
            {
              type: "predict",
              prompt: "Why does `load_trained_pipeline()` use `@st.cache_resource` instead of `@st.cache_data`?",
              options: [
                "`@st.cache_resource` shares unhashable/global objects like ML models & DB connections directly without serialization overhead",
                "`@st.cache_data` deletes CSV files after 5 seconds",
              ],
              answer: "`@st.cache_resource` shares unhashable/global objects like ML models & DB connections directly without serialization overhead",
              explain: "Rule of thumb: `@st.cache_resource` = models/DB clients; `@st.cache_data` = DataFrames/CSV/API dicts.",
            },
          ],
        },
        {
          id: "s2ml-u4-boss",
          title: "ML Boss Check: Full 20-Mark Case #32 Viva Defense",
          subtitle: "Defend LogReg over KNN/Tree, 88.5% Accuracy Trap, 10.0% Break-Even, Top-30% +₹17.4k & Duration Leakage",
          kind: "boss",
          xp: 50,
          vizId: "mllab",
          fromScratch: null,
          keyIdea: {
            summary: "Deliver all 4 x 5-mark ML pillars clearly: UCI leakage removal, LogReg `Pipeline`, Gains/Lift economics, and live Streamlit demo.",
            invariant: "Business ROI + statistical honesty + working live demo.",
            time: "6 min check",
            space: "20 Marks Ready",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Examiner asks: 'How can your Top-30% cutoff (`72.15%` Accuracy) be better than Always Predicting No (`88.51%` Accuracy)?' Best 1-sentence rebuttal:",
              options: [
                "Because `88.48%` of `bank.csv` says 'no', blindly guessing No hits `88.51%` Accuracy with `₹0` profit, whereas Top-30% captures `62/104` buyers (`59.62%` gain) for `+₹17,400` net (`127.9%` ROI)!",
                "Because Accuracy in scikit-learn computes precision backwards",
                "Because 72.15% is mathematically larger than 88.51%",
                "Because Always-No removes 50% of test rows",
              ],
              answer: "Because `88.48%` of `bank.csv` says 'no', blindly guessing No hits `88.51%` Accuracy with `₹0` profit, whereas Top-30% captures `62/104` buyers (`59.62%` gain) for `+₹17,400` net (`127.9%` ROI)!",
              explain: "Directly proves both the Accuracy Trap and real campaign profit.",
            },
            {
              type: "fillblank",
              prompt: "Fill the exact ROC AUC achieved by Logistic Regression on the unseen `N = 905` UCI test split (vs `0.6840` KNN & `0.6832` Tree):",
              codeBefore: "const LOGREG_TEST_AUC = ",
              codeAfter: "; // 5-Fold CV F1 = 0.2397 +- 0.0694",
              options: ["0.7367", "0.5000", "0.8851", "0.2388"],
              answer: "0.7367",
              explain: "0.7367 ROC AUC, 0.2388 F1 (@0.50), and 0.2397 5-Fold CV F1—winning all 3 candidate metrics.",
            },
            {
              type: "truefalse",
              prompt: "Adding `duration` back into `app.py`'s prediction form would create a dishonest post-call leakage bug because agents cannot know call length before dialing.",
              answer: true,
              explain: "Every feature entering `campaign_model.pkl` (`14` total) is strictly available pre-campaign.",
            },
            {
              type: "matchpairs",
              prompt: "Match each Case #32 takeaway to its exact value:",
              pairs: [
                ["UCI Dataset Size & Buyers", "4,521 rows · 521 yes (11.52%) · 3,616 / 905 split"],
                ["Top Positive Driver", "poutcome_success -> +1.4017 -> 4.06x odds"],
                ["Top-30% vs Random Lift", "+₹17,400 vs +₹2,029 (+₹15,371 profit lift)"],
                ["Break-Even Hurdle (D4)", "10.0% (`₹50` cost / `₹500` conversion)"],
              ],
              explain: "Every metric matches `train_model.py`, `solution-report.md`, and live `app.py` 100%.",
            },
          ],
        },
      ],
    },
  ],
};

export const S2_ML_QUIZ = [
  { q: "Why is `duration` (`0–3,025` sec) dropped from `bank.csv` before training the pre-campaign predictor?", o: ["Call duration only exists AFTER a call happens — using it is target leakage impossible at dialing time", "Because seconds cannot fit in pandas integers", "Because calls shorter than 5 minutes are duplicates", "Because scikit-learn forbids >10 columns"], c: "A" },
  { q: "Why does `train_model.py` replace raw `pdays = -1` (`81.95%` of rows) with binary `was_previously_contacted`?", o: ["`-1` is a categorical sentinel meaning 'never contacted before', so scaling it as `-1` alongside `+871` days distorts linear weights", "To delete 3,705 rows cleanly", "Because StandardScaler crashes on `-1`", "Because `pdays` stores phone numbers"], c: "A" },
  { q: "How many clean pre-campaign features and stratified split rows are used in Case Study #32?", o: ["14 features (5 numeric + 9 categorical); 3,616 train / 905 test from 4,521 UCI rows", "2 features; 100 train / 20 test", "50 features; 10,000 rows", "17 features keeping duration"], c: "A" },
  { q: "Why should unordered categories like `job` or `contact` use `OneHotEncoder` instead of Ordinal numbers (`0, 1, 2...`)?", o: ["Ordinal numbers invent false ordering (e.g. 'retired = 2 x blue-collar'), whereas One-Hot creates neutral `0/1` switches", "One-Hot deletes rare categories permanently", "Ordinal encoding ignores numbers", "One-Hot turns classification into clustering"], c: "A" },
  { q: "Why must `StandardScaler` fit strictly inside `Pipeline` on `X_train` AFTER splitting?", o: ["Fitting on Train+Test leaks test-set mean and standard deviation into training", "Because Test rows have different column names", "StandardScaler cannot transform 905 rows", "So F1 drops to 0.0"], c: "A" },
  { q: "Which candidate classifier won across Test F1 (`0.2388`), 5-Fold CV F1 (`0.2397 +- 0.0694`), and ROC AUC (`0.7367`)?", o: ["Logistic Regression", "Always Predict No", "K-Nearest Neighbors (`k=11`)", "Decision Tree (`max_depth=5`)"], c: "A" },
  { q: "How does Logistic Regression turn linear log-odds `z` into probability `0%–100%`?", o: ["Sigmoid function `1 / (1 + e^-z)`", "Sorting leaf nodes alphabetically", "Taking median divided by max", "Subtracting mean twice"], c: "A" },
  { q: "According to the fitted `campaign_model.pkl`, what Odds Multiplier corresponds to `poutcome_success` (`coef = +1.4017`)?", o: ["4.06x odds (past subscribers convert ~64.3% vs 11.5% baseline)", "0.46x odds", "-4.06x odds", "1.00x odds"], c: "A" },
  { q: "Why does `housing_yes` (`coef = -0.3091`, `0.73x` odds) pull down term-deposit conversion?", o: ["Households paying housing loans already lock spare cash in mortgage EMIs", "Housing owners cannot own bank accounts", "Bank rejects mortgage customers", "It is post-call leakage"], c: "A" },
  { q: "What is the exact Odds Ratio and effect of `contact_unknown` (`coef = -0.7843`)?", o: ["0.46x odds — unverified contact channel drops conversion to ~4.6% vs 14.4% on cellular", "4.06x odds — unverified contacts buy 4x more", "1.00x neutral", "0.99x negligible"], c: "A" },
  { q: "Why is `Always Predict No` (`88.51%` Accuracy on `N=905`) called the Accuracy Trap?", o: ["Because `88.48%` of `bank.csv` declined; guessing No every time earns `0.00` F1 and `₹0` profit", "Because 88.51% exceeds 100%", "Because TP equals 801", "Because it only calls D1"], c: "A" },
  { q: "What is the exact Break-Even conversion rate given `₹50` per call and `₹500` net value per conversion?", o: ["10.0% (`₹50 / ₹500` — matched cleanly in Decile 4 = 10.00%)", "50.0% cutoff", "25.0%", "2.0%"], c: "A" },
  { q: "Why does using the default `50%` threshold underperform ranked Top-30% calling (`>= 12.24%` prob)?", o: ["At `50%`, LogReg calls only 30 leads catching `16/104` buyers (`+₹6,500`), missing `88` buyers in profitable `>10%` deciles", "50% threshold crashes Python", "50% calls all 905 leads", "50% inverts Sigmoid"], c: "A" },
  { q: "How many buyers and what net profit does calling Top 30% (`D1–D3`, `272` calls, `₹13,600` cost) achieve on `N=905`?", o: ["62/104 buyers (59.62% cum gain, 1.98x lift) and +₹17,400 net profit (127.9% ROI) — +₹15,371 better than Random 30%", "16 buyers and +₹1,000 net", "104 buyers and +₹45,000", "31 buyers and +₹2,029"], c: "A" },
  { q: "What happens if management calls ALL `905` test leads (`100%` Mass Blast) instead of stopping at Top 30%?", o: ["Deciles `D5–D10` lose `₹10,650`, dragging net profit DOWN from `+₹17,400` to `+₹6,750`", "Net profit rises to `+₹50,000`", "Gain stays at 59%", "Call cost becomes ₹0"], c: "A" },
  { q: "Why did `KNN (k=11)` score lower (`0.6840` AUC, `0.1681` F1) than Logistic Regression (`0.7367` AUC)?", o: ["Distance metrics degrade across sparse one-hot columns and give zero coefficient interpretability", "KNN refuses numeric columns", "KNN leaks duration internally", "KNN only outputs -1 and +1"], c: "A" },
  { q: "What do the High (`z = +1.83`) and Low (`z = -4.49`) preset buttons on `app.py` predict?", o: ["High = `86.2% TARGET` (`D1`) vs Low = `1.1% SKIP` (`D10`)", "High = `51%` vs Low = `49%`", "High = `10%` vs Low = `90%`", "Both return `11.5%`"], c: "A" },
  { q: "Why does `load_trained_pipeline()` use `@st.cache_resource` while `load_dataset()` uses `@st.cache_data` in `app.py`?", o: ["`@st.cache_resource` caches shared ML model/Pipeline objects without copying, while `@st.cache_data` caches serializable DataFrames", "`@st.cache_data` deletes CSV files", "`@st.cache_resource` retrains on every click", "Streamlit forbids mixing functions"], c: "A" },
  { q: "What happens in UCI `bank.csv` when `campaign` exceeds 5 call attempts?", o: ["Conversion falls from `13.8%` (`1` call) to `7.2%` (`>5` calls), justifying our `campaign <= 3` fatigue guardrail", "Conversion rises to `50%`", "Bank earns extra interest", "Duration drops to 0"], c: "A" },
  { q: "What are the promotion gates for the live `90/10` (14-day) A/B pilot?", o: ["Promote permanently only if Top-30% Treatment delivers `>= 1.5x–2.0x` lift over 10% Random Control AND opt-outs stay `< 0.5%`", "Promote if 1 single user clicks High Preset", "Skip control groups completely", "Delete `D1` after 3 days"], c: "A" },
];

export const S2_ML_MODULE_CARDS = [
  ["S2ML · Unit 1 Basics", "Contrast Supervised, Unsupervised & Reinforcement Learning.", "Supervised = labeled X->y (Regression=₹, Clf=Yes/No); Unsupervised = K-Means clusters & PCA; RL = reward/penalty."],
  ["S2ML · Unit 1 Basics", "Median vs Mean for skewed balances, and One-Hot vs Ordinal?", "Use Median for outliers/skew; One-Hot (`0/1`) for unordered text (avoid Ordinal ranking bias!)."],
  ["S2ML · Unit 1 Basics", "Why wrap Imputer + StandardScaler + OneHotEncoder inside `Pipeline` after splitting?", "Prevents test-set mean/std from leaking into training & eliminates train/serve skew in `app.py`."],
  ["S2ML · Unit 1 Basics", "Contrast Precision vs Recall & when each wins.", "Precision `TP/(TP+FP)` stops false alarms (Spam); Recall `TP/(TP+FN)` stops missed hits (Fraud/Buyers)."],
  ["S2ML · Unit 1 Basics", "What does 5-Fold Stratified Cross-Validation check?", "Rotates validation across 5 class-balanced folds (`0.2397 +- 0.0694` F1) to reject lucky single-split flukes."],
  ["S2ML · Unit 2 UCI Data", "Headline specs of UCI `bank.csv` (`streamlit-app/data/bank.csv`)?", "4,521 rows x 17 raw cols (sep=';'), 521 yes (11.52%), 0 NaNs (explicit 'unknown' kept), 3,616/905 split."],
  ["S2ML · Unit 2 UCI Data", "Which columns were dropped in `train_model.py` and why?", "`duration` (0–3,025s post-call leakage!), `day` (calendar noise), raw `pdays` (-1 on 81.95% -> replaced by `was_previously_contacted`)."],
  ["S2ML · Unit 2 UCI Data", "Why does `predict_proba(X_test)[:, 1]` slice index `1`?", "Index 1 holds `P(yes)`; slicing `[:, 0]` would invert ROC AUC and put worst leads at `Decile 1`!"],
  ["S2ML · Unit 3 LogReg", "Compare LogReg vs KNN (`k=11`) vs Decision Tree (`max_depth=5`).", "LogReg wins F1 (`0.2388`), CV F1 (`0.2397`), ROC AUC (`0.7367`), and gives smooth scores + `exp(coef)` odds."],
  ["S2ML · Unit 3 LogReg", "Top 3 Odds Ratios (`Intercept = -0.5857`) from `campaign_model.pkl`?", "`poutcome_success` = 4.06x (+1.4017); `housing_yes` = 0.73x (-0.3091); `contact_unknown` = 0.46x (-0.7843)."],
  ["S2ML · Unit 3 LogReg", "Two Streamlit Preset profiles & their exact probabilities (`app.py`)?", "High Preset (`z=+1.83`): `86.2% TARGET` (`D1`); Low Preset (`z=-4.49`): `1.1% SKIP` (`D10`)."],
  ["S2ML · Unit 3 Gains", "Why is `Always Predict No` (`88.51%` Acc) a dangerous trap?", "Gets `0.00` F1 & `₹0` profit! Ranking Top 30% has `72.15%` Acc yet nets `+₹17,400` (`591 TN, 210 FP, 42 FN, 62 TP`)."],
  ["S2ML · Unit 3 Gains", "Campaign unit economics & Break-Even conversion formula?", "`₹50` / call & `₹500` / sale -> Break-Even = `50 / 500 = 10.0%` (`Decile 4` sits right at 9/90 = `10.00%`, `₹0`)."],
  ["S2ML · Unit 3 Gains", "Top-30% (`D1–D3`) vs Random 30% vs 100% Mass Blast profit (`N=905`)?", "Top 30% = `62/104` buyers, `+₹17,400` (`127.9%` ROI) vs Random `+₹2,029` (`+₹15,371` lift) vs 100% Mass Blast `+₹6,750` (`-₹10.65k` D5–D10)."],
  ["S2ML · Unit 3 Gains", "Why stop calling below `Decile 3` (`prob >= 12.24%`)?", "At `D4` profit flatlines (`₹0`), and `D5–D10` convert under `10.0%`, burning `₹10,650` of pure loss."],
  ["S2ML · Unit 3 Pilot", "What does the 14-day `90/10` A/B test verify before 100% rollout?", "90% Top-30% Treatment vs 10% Random Control must hit `>= 1.5x–2.0x` conversion lift with `< 0.5%` opt-outs."],
  ["S2ML · Unit 3 Pilot", "List the 3 mandatory production guardrails (Fatigue / DND / Fairness).", "Cap `campaign <= 3` (1 offer/30d, 90d pause); pre-score DND + 24h opt-out + skip `unknown`; suppress `default='yes'` & audit parity."],
  ["S2ML · Unit 4 App", "`@st.cache_resource` vs `@st.cache_data` inside `app.py`?", "`cache_resource` holds 1 shared `campaign_model.pkl` Pipeline across reruns; `cache_data` caches CSV DataFrames safely."],
  ["S2ML · Unit 4 App", "How does `explain_single_customer()` compute active customer drivers?", "Transforms 1 row through fitted `preprocessor`, then computes `x_dense * clf.coef_[0]` and `exp(contrib)` odds multiplier."],
  ["S2ML · Unit 4 Viva", "How do you prevent `StreamlitAPIException` when preset buttons update form inputs?", "Pass `on_click=apply_preset` so `st.session_state` updates BEFORE Streamlit re-renders widgets top-to-bottom."],
];

export const S2_ML_MIXED_BLITZ = {
  id: "s2_ml-blitz",
  title: "ML · Campaign Predictor (#32) Viva Blitz",
  subtitle: "Mixed active check across Leakage, Pipeline, LogReg Odds, Gains/ROI & Streamlit debugging",
  xp: 40,
  kind: "blitz",
  challenges: [
    S2_ML_COURSE.units[0].lessons[1].challenges[0],
    S2_ML_COURSE.units[0].lessons[2].challenges[1],
    S2_ML_COURSE.units[1].lessons[0].challenges[0],
    S2_ML_COURSE.units[1].lessons[1].challenges[0],
    S2_ML_COURSE.units[2].lessons[0].challenges[0],
    S2_ML_COURSE.units[2].lessons[1].challenges[0],
    S2_ML_COURSE.units[2].lessons[2].challenges[3],
    S2_ML_COURSE.units[3].lessons[1].challenges[0],
  ],
};
