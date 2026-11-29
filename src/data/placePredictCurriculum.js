/**
 * PlacePredict — 90-Minute Mini-Project Deep-Dive Subject
 * Based on Group 09's submission (Akshay Sharma, Swanandi Mane, Nimish Bordiya, Neel Singh ·
 * B.Tech CSE Sem 3 · Jeff Bezos Cohort · ITM Skills University · Submitted to Sir Karan)
 * Live app: https://placepredicter.streamlit.app
 *
 * Every lesson opens with a funny, plain-English real-life story + bespoke story illustration,
 * moves through plain steps + a zero-pressure quick check, decodes real lines from train_model.py
 * and app.py, links into the interactive PlacePredict Lab, and finishes with recall checks.
 */

const mkStory = (title, character, body, caption) => ({
  kind: "story",
  badge: "Step 1 · The real-life story",
  title,
  character,
  body,
  visual: { caption },
});

const mkSteps = (title, character, steps, quickCheck) => ({
  kind: "steps",
  badge: "Step 2 · How it works",
  title,
  character,
  steps,
  quickCheck,
});

const mkCode = (title, character, lines) => ({
  kind: "code",
  badge: "Step 3 · Real project code decoded",
  title,
  character,
  lines,
});

export const PLACEPREDICT_LIVE_URL = "https://placepredicter.streamlit.app";

export const PLACEPREDICT_COURSE = {
  id: "placepredict",
  title: "PlacePredict Mini-Project",
  subtitle: "90-minute complete walkthrough · Data leakage, EDA, 3 models, 5-fold CV, fairness & live Streamlit app",
  badge: "PP",
  credits: "90-Min Module · Group 09",
  langTag: "Python · Sklearn · Streamlit",
  liveUrl: PLACEPREDICT_LIVE_URL,
  units: [
    /* ───────────────── UNIT 1: MISSION & THE SALARY TRAP (18 MIN) ───────────────── */
    {
      id: "pp_u1",
      unitNum: 1,
      co: "0:00–0:18",
      title: "Unit 1 · The Mission & The Salary Trap",
      subtitle: "What PlacePredict predicts, the 215-student dataset, and why keeping salary is cheating",
      guidebook: {
        overview:
          "PlacePredict is a binary classification project that estimates whether a student is likely to be Placed (1) or Not Placed (0) using 12 pre-placement clues from the Kaggle Campus Recruitment dataset (215 students, 15 raw columns).",
        keyPoints: [
          "Binary Target: status is mapped to Placed = 1 (148 students, 68.84%) and Not Placed = 0 (67 students, 31.16%).",
          "The Salary Trap (Target Leakage): All 67 missing values in salary belong exclusively to Not Placed students. Using or imputing salary lets the model peek at the future outcome.",
          "Clean Input Set: Drop sl_no (arbitrary ID) and salary (post-placement outcome), leaving 12 honest inputs (5 numeric percentages + 7 categorical attributes).",
          "Honest Scope: Educational estimate of historical patterns, never a guarantee or hiring filter.",
        ],
        labProblems: [
          "Explain in 20 seconds why dropping salary beats filling its 67 blanks with median salary.",
          "List the 5 numerical columns (ssc_p, hsc_p, degree_p, etest_p, mba_p) and 7 categorical columns.",
        ],
        cppSnippets: [
          {
            title: "Dropping Leakage & Mapping Target (train_model.py)",
            code: `TARGET = "status"\nDROP_COLUMNS = ["sl_no", "salary", TARGET]\n\ndf = pd.read_csv(DATA_PATH).drop_duplicates().copy()\nX = df.drop(columns=DROP_COLUMNS)\ny = df[TARGET].map({"Not Placed": 0, "Placed": 1})`,
          },
        ],
        vizId: "placepredictlab",
      },
      lessons: [
        {
          id: "pp-u1-l1",
          title: "What PlacePredict Actually Does (8 min)",
          subtitle: "Binary classification, 215 Kaggle records, 12 real clues, and honest expectations",
          xp: 25,
          vizId: "placepredictlab",
          vizPreset: "simulator",
          fromScratch: {
            conceptTitle: "Campus Crystal Ball vs Data Estimate",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "A data estimate, not a psychic crystal ball",
                "byte",
                [
                  "Every placement season, friends sit around a canteen table guessing who will land an offer first based on marks, internships, and test scores.",
                  "PlacePredict turns that canteen guessing game into a repeatable math model trained on 215 real student records from the Kaggle Campus Recruitment dataset.",
                  "Feed in 12 facts known BEFORE interviews — and it outputs a Yes/No guess plus an estimated probability, with an honest warning that data is never destiny.",
                ],
                "12 pre-interview clues go in, and an estimated placement chance comes out."
              ),
              mkSteps(
                "How the problem is framed",
                "byte",
                [
                  "Start with 215 historical student rows and 15 original columns from Kaggle.",
                  "Turn the text target column status into clean numbers: Placed = 1, Not Placed = 0.",
                  "Drop 2 unusable columns (sl_no and salary) plus the target, leaving 12 honest input features.",
                  "Remember the golden ethics rule: educational demo only — never use it to reject real applicants.",
                ],
                {
                  prompt: "How many input features does PlacePredict feed into the model after cleaning?",
                  options: ["12 features (5 numbers + 7 categories)", "All 15 raw columns including salary"],
                  answer: "12 features (5 numbers + 7 categories)",
                  explain: "Starting from 15 columns, we remove status (target), sl_no (ID), and salary (leakage), leaving 12.",
                }
              ),
              mkCode("Loading and mapping the dataset in train_model.py", "byte", [
                ['DATA_PATH = BASE / "data" / "Placement_Data_Full_Class.csv"', "Point directly to the 215-row Kaggle placement CSV."],
                ["df = pd.read_csv(DATA_PATH).drop_duplicates().copy()", "Read the spreadsheet and guard against duplicate rows."],
                ['y = df["status"].map({"Not Placed": 0, "Placed": 1})', "Convert text labels into binary 0 / 1 targets for Scikit-Learn."],
                ["if y.isna().any(): raise ValueError(...)", "Fail loudly if any unexpected label sneaks into the target column."],
              ]),
            ],
          },
          keyIdea: {
            summary: "PlacePredict frames campus placement as supervised binary classification on 215 student rows using 12 pre-placement features.",
            invariant: "Predict 1 (Placed) or 0 (Not Placed) only from facts known before interviews.",
            time: "8 min read",
            space: "215 rows · 12 inputs",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "What type of Machine Learning task is PlacePredict?",
              options: [
                "Supervised binary classification (Placed = 1 vs Not Placed = 0)",
                "Unsupervised clustering with K-Means",
                "Regression predicting exact starting salary in rupees",
                "Reinforcement learning game agent",
              ],
              answer: "Supervised binary classification (Placed = 1 vs Not Placed = 0)",
              explain: "We train on labeled historical outcomes with two classes: Placed (1) and Not Placed (0).",
            },
            {
              type: "truefalse",
              prompt: "PlacePredict's probability output is meant to serve as a strict college eligibility cutoff for real hiring.",
              answer: false,
              explain: "Both the report and live app explicitly state it is an academic demo on 215 rows and must never make real hiring decisions.",
            },
            {
              type: "matchpairs",
              prompt: "Match each PlacePredict column name to what it means in plain English:",
              pairs: [
                ["ssc_p", "10th grade percentage"],
                ["hsc_p", "12th grade percentage"],
                ["etest_p", "Employability test percentage"],
                ["workex", "Prior work experience (Yes / No)"],
              ],
              explain: "Knowing every column abbreviation cold makes you unstoppable during a viva.",
            },
          ],
        },
        {
          id: "pp-u1-l2",
          title: "The Salary Trap: Catching Data Leakage (8 min)",
          subtitle: "Why 67 missing salaries must be dropped — never filled in",
          xp: 30,
          vizId: "placepredictlab",
          vizPreset: "leakage",
          fromScratch: {
            conceptTitle: "Why Blank Salaries Break Your Model",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Predicting who got hired by peeking at their paycheck",
                "rex",
                [
                  "Imagine bragging that your crystal ball predicts with 100% accuracy who won a job — because you secretly checked whether they have a monthly paycheck.",
                  "In this dataset, exactly 67 rows have a blank salary, and every single one of those 67 students is Not Placed. All 148 Placed students have a salary filled in.",
                  "Even filling blanks with the median would not save you — salary only exists AFTER placement happens. Keeping it is textbook Target Leakage, so PlacePredict drops salary and sl_no completely.",
                ],
                "Salary is a post-placement clue — peeking at it is cheating from the future."
              ),
              mkSteps(
                "How PlacePredict kills leakage on line one",
                "rex",
                [
                  "Inspect missing values first: 67 blanks in salary, 0 blanks in the other 14 columns.",
                  "Verify why salary is blank: 100% of blanks belong to Not Placed students.",
                  "Refuse to impute salary — drop it completely because you never know a student's offer paycheck before interviews.",
                  "Drop sl_no too so the model never memorizes arbitrary row serial numbers.",
                ],
                {
                  prompt: "A classmate suggests fixing the 67 missing salaries with median imputation instead of dropping the column. Why is that still wrong?",
                  options: [
                    "Salary is only known after placement — using it at all leaks the future answer",
                    "Median takes too long to compute on 215 rows",
                  ],
                  answer: "Salary is only known after placement — using it at all leaks the future answer",
                  explain: "At prediction time for a new student, you do not have a job salary yet — and imputed values would still flag Not Placed rows.",
                }
              ),
              mkCode("Dropping leakage columns cleanly in train_model.py", "rex", [
                ['DROP_COLUMNS = ["sl_no", "salary", TARGET]', "List the ID, future outcome (salary), and target to strip from X."],
                ["# Salary is an outcome known after placement, so it is excluded", "Explicit engineering comment documenting why blanks are NOT imputed."],
                ["X = df.drop(columns=DROP_COLUMNS)", "Keep only the 12 clean features available before placement."],
                ['"salary_excluded_reason": "Post-placement outcome; target leakage risk"', "Saved right inside model_information.pkl for auditability."],
              ]),
            ],
          },
          keyIdea: {
            summary: "All 67 missing salaries belong to Not Placed students. Dropping salary (and sl_no) prevents fatal target leakage.",
            invariant: "Never feed post-outcome data or meaningless row IDs into X.",
            time: "8 min read",
            space: "0 missing values in X",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does PlacePredict drop the `salary` column instead of filling its 67 missing values?",
              options: [
                "Salary is observed only after placement, so including it causes target leakage",
                "Salaries were recorded in euros instead of rupees",
                "Random Forest crashes whenever numbers exceed 100,000",
                "There were too many unique salaries for OneHotEncoder",
              ],
              answer: "Salary is observed only after placement, so including it causes target leakage",
              explain: "A student only gets a salary after getting placed — using it gives away the label from the future.",
            },
            {
              type: "spotbug",
              prompt: "Tap the buggy line that accidentally lets data leakage into PlacePredict:",
              lines: [
                'df = pd.read_csv("Placement_Data_Full_Class.csv")',
                'df["salary"] = df["salary"].fillna(0)',
                'X = df.drop(columns=["sl_no", "status"])',
                'y = df["status"].map({"Not Placed": 0, "Placed": 1})',
              ],
              bugLine: 1,
              explain: "Filling blank salaries with 0 encodes Not Placed = 0 directly inside X, giving the model the exact answer key.",
            },
            {
              type: "truefalse",
              prompt: "Excluding `sl_no` stops the model from learning fake patterns based on student serial numbers.",
              answer: true,
              explain: "Row IDs carry zero real-world predictive meaning and can cause trees to overfit row order.",
            },
          ],
        },
        {
          id: "pp-u1-boss",
          kind: "boss",
          title: "Unit 1 Checkpoint · Mission & Leakage",
          subtitle: "4 rapid questions before moving to EDA",
          xp: 40,
          challenges: [
            {
              type: "mcq",
              prompt: "How many rows and original columns are in the Kaggle Campus Recruitment CSV?",
              options: ["215 rows and 15 columns", "1,000 rows and 20 columns", "500 rows and 12 columns", "148 rows and 10 columns"],
              answer: "215 rows and 15 columns",
              explain: "The dataset contains 215 students across 15 original columns (12 used as model inputs).",
            },
            {
              type: "mcq",
              prompt: "All 67 missing values in `salary` belong to which group?",
              options: ["Not Placed students (100% of them)", "Placed students who hid their offers", "Random students across both groups", "Only Arts stream students"],
              answer: "Not Placed students (100% of them)",
              explain: "There are 67 Not Placed students and 67 missing salary values — an exact 1-to-1 match.",
            },
            {
              type: "fillblank",
              prompt: "Complete the list of columns dropped from X in `train_model.py`:",
              codeBefore: 'DROP_COLUMNS = ["sl_no", ',
              codeAfter: ', "status"]',
              options: ['"salary"', '"mba_p"', '"workex"', '"etest_p"'],
              answer: '"salary"',
              explain: "Both sl_no (identifier) and salary (post-placement leakage) must be excluded alongside the target.",
            },
            {
              type: "truefalse",
              prompt: "After dropping `sl_no`, `salary`, and `status`, the remaining 12 input columns have zero missing values.",
              answer: true,
              explain: "Every single missing value in the dataset lived inside the dropped salary column.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 2: EDA & LEAK-PROOF PREPROCESSING (18 MIN) ───────────────── */
    {
      id: "pp_u2",
      unitNum: 2,
      co: "0:18–0:36",
      title: "Unit 2 · Detective Work (EDA) & Preprocessing",
      subtitle: "What separates Placed students + scaling numbers & encoding categories without leakage",
      guidebook: {
        overview:
          "Before training a single model, EDA reveals class imbalance (68.84% Placed vs 31.16% Not Placed) and strong score gaps in 10th, 12th, and degree marks. Preprocessing then scales numbers and one-hot encodes text inside a Pipeline fitted strictly on the 172 training rows.",
        keyPoints: [
          "Class Balance: 148 Placed (68.84%) vs 67 Not Placed (31.16%) — imbalanced, which is why plain Accuracy alone can mislead.",
          "Academic Gaps: Placed students average 71.72% in 10th (vs 57.54%, +14.2 pts), 69.93% in 12th (vs 58.40%), and 68.74% in Degree (vs 61.13%).",
          "Specialisation Split: Mkt&Fin shows 79.17% placed (95 of 120) vs Mkt&HR at 55.79% placed (53 of 95) — descriptive association, not proof of causation.",
          "Stratified 80:20 Split: 172 training rows and 43 testing rows (random_state=42, stratify=y) preserving the exact 69/31 class ratio.",
          "Pipeline Safety: ColumnTransformer runs StandardScaler on 5 numeric columns and OneHotEncoder(handle_unknown='ignore') on 7 categorical columns — fitted ONLY on X_train.",
        ],
        labProblems: [
          "Why does fitting StandardScaler inside a Pipeline prevent data leakage?",
          "Why do we stratify the 80:20 split on a small 215-row imbalanced dataset?",
        ],
        cppSnippets: [
          {
            title: "Leak-Proof ColumnTransformer + Pipeline (train_model.py)",
            code: `def make_pipeline(model, numeric_columns, categorical_columns):\n    preprocessor = ColumnTransformer(transformers=[\n        ("num", StandardScaler(), numeric_columns),\n        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_columns),\n    ])\n    return Pipeline([("preprocessing", preprocessor), ("classifier", model)])`,
          },
        ],
        vizId: "placepredictlab",
      },
      lessons: [
        {
          id: "pp-u2-l1",
          title: "Detective Work: What Separates Placed Students (8 min)",
          subtitle: "The +14-point 10th-marks gap, class imbalance, and Mkt&Fin vs Mkt&HR",
          xp: 25,
          vizId: "placepredictlab",
          vizPreset: "drivers",
          fromScratch: {
            conceptTitle: "Reading 215 Report Cards Before Guessing",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Playing detective with 215 folders before writing a model",
                "nova",
                [
                  "Good detectives inspect the clues before blaming anyone. Opening the 215 folders shows a clear skew right away: 148 students got placed (68.8%) while 67 did not (31.2%).",
                  "Stack the Placed folders on one desk and Not Placed on another and one clue jumps off the page: Placed students averaged 71.7% in 10th grade versus 57.5% — a 14-point gap, followed by strong gaps in 12th and Degree marks.",
                  "Even MBA specialisations split visibly (79.2% placed in Mkt&Fin vs 55.8% in Mkt&HR) — though smart data scientists always remind examiners that patterns in one small batch do not prove causation.",
                ],
                "Big score gaps in 10th, 12th, and Degree marks — while MBA and test averages sit much closer."
              ),
              mkSteps(
                "Key numbers to remember for your presentation",
                "nova",
                [
                  "Class split: 148 Placed (68.84%) vs 67 Not Placed (31.16%) — almost a 70/30 imbalance.",
                  "10th marks show the widest average jump: 71.72% (Placed) vs 57.54% (Not Placed).",
                  "12th (69.93% vs 58.40%) and Degree (68.74% vs 61.13%) follow right behind.",
                  "MBA marks (62.58% vs 61.61%) barely budge between groups, while Mkt&Fin leads Mkt&HR (79.17% vs 55.79%).",
                ],
                {
                  prompt: "If a clueless model predicted 'Placed' for every single student on this dataset, what fake accuracy would it still score?",
                  options: ["Nearly 69% accuracy without learning anything", "0% accuracy"],
                  answer: "Nearly 69% accuracy without learning anything",
                  explain: "Because 148 of 215 students (68.84%) are Placed, always guessing Placed looks 69% accurate — that is why we track F1, Precision, Recall, and ROC AUC.",
                }
              ),
              mkCode("Computing exact specialisation rates in train_model.py", "nova", [
                ['specialisation_rates = pd.crosstab(', "Build a clean summary table comparing specialisation vs placement status."],
                ['    df["specialisation"], df[TARGET], normalize="index"', "Convert raw headcounts into row percentages."],
                [").mul(100).round(2)", "Scale 0.7917 into readable 79.17% (Mkt&Fin) and 55.79% (Mkt&HR)."],
                ['specialisation_rates.to_csv(OUTPUT_DIR / "specialisation_placement_rates.csv")', "Export reproducible numbers directly to outputs/."],
              ]),
            ],
          },
          keyIdea: {
            summary: "EDA reveals a 68.8% vs 31.2% class split, a +14-point gap in 10th marks, and a 79.2% vs 55.8% specialisation placement difference.",
            invariant: "Always check class balance and remind listeners that EDA shows association, not causation.",
            time: "8 min read",
            space: "148 Placed / 67 Not Placed",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Which academic score shows the largest average gap between Placed and Not Placed students in EDA?",
              options: [
                "10th percentage (71.72% vs 57.54% — +14.2 pts)",
                "MBA percentage (62.58% vs 61.61% — +1.0 pt)",
                "Employability test percentage (73.24% vs 69.59% — +3.7 pts)",
                "Serial number sl_no",
              ],
              answer: "10th percentage (71.72% vs 57.54% — +14.2 pts)",
              explain: "10th marks show the widest separation (+14.2 pts), closely followed by 12th (+11.5 pts) and Degree (+7.6 pts).",
            },
            {
              type: "mcq",
              prompt: "What are the exact descriptive placement rates for the two MBA specialisations in this dataset?",
              options: [
                "Mkt&Fin: 79.17% placed vs Mkt&HR: 55.79% placed",
                "Mkt&Fin: 50.0% placed vs Mkt&HR: 50.0% placed",
                "Mkt&Fin: 40.0% placed vs Mkt&HR: 90.0% placed",
                "Mkt&Fin: 99.0% placed vs Mkt&HR: 12.0% placed",
              ],
              answer: "Mkt&Fin: 79.17% placed vs Mkt&HR: 55.79% placed",
              explain: "In this historical batch, 95 of 120 Mkt&Fin students were placed vs 53 of 95 in Mkt&HR.",
            },
            {
              type: "truefalse",
              prompt: "Because Mkt&Fin had a 79.17% placement rate in these 215 rows, switching from HR to Finance is mathematically proven to cause placement.",
              answer: false,
              explain: "EDA captures descriptive correlation inside one small historical cohort — it never proves causation.",
            },
          ],
        },
        {
          id: "pp-u2-l2",
          title: "Scaling, One-Hot Switches & Leak-Proof Pipelines (8 min)",
          subtitle: "ColumnTransformer, StandardScaler, OneHotEncoder, and stratified 80:20 splitting",
          xp: 30,
          vizId: "placepredictlab",
          vizPreset: "simulator",
          fromScratch: {
            conceptTitle: "Preparing Mixed Clues Without Peeking",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "A sorting room with a balance scale, light switches, and a blackout curtain",
                "byte",
                [
                  "Computers cannot multiply the word 'Commerce' by 2. So every text category (board, stream, degree type, work experience, specialisation, gender) gets flipped into neat 0/1 light switches via OneHotEncoder.",
                  "Meanwhile, our 5 percentage columns step onto a balance scale (StandardScaler) so Logistic Regression treats every numeric clue on a fair footing.",
                  "Most importantly, we lock 43 test students behind a blackout curtain FIRST (stratified 80:20 split), and put the scaler + switches inside a Scikit-Learn Pipeline so they learn averages ONLY from the 172 training students.",
                ],
                "Split first, scale numbers + flip category switches inside one sealed Pipeline."
              ),
              mkSteps(
                "The 4-step leak-proof recipe",
                "byte",
                [
                  "Split 215 rows into 172 train (80%) and 43 test (20%) with stratify=y and random_state=42.",
                  "Bundle StandardScaler for the 5 numeric columns and OneHotEncoder(handle_unknown='ignore') for the 7 text columns inside ColumnTransformer.",
                  "Snap the ColumnTransformer and classifier together into one Scikit-Learn Pipeline.",
                  "Call pipeline.fit(X_train, y_train) so test-set numbers never touch the scaler's mean or standard deviation.",
                ],
                {
                  prompt: "Why does OneHotEncoder pass handle_unknown='ignore' inside PlacePredict?",
                  options: [
                    "So an unseen board or degree label at test or app time will not crash the pipeline",
                    "To delete half of the training students randomly",
                  ],
                  answer: "So an unseen board or degree label at test or app time will not crash the pipeline",
                  explain: "If a new category appears in production or a CV fold, handle_unknown='ignore' encodes it cleanly as all zeros instead of throwing an error.",
                }
              ),
              mkCode("Building the Pipeline & stratified split in train_model.py", "byte", [
                ["X_train, X_test, y_train, y_test = train_test_split(", "Hold out 20% (43 students) before any fitting starts."],
                ["    X, y, test_size=0.20, random_state=42, stratify=y)", "stratify=y keeps the exact 69/31 Placed ratio in both sets."],
                ['("num", StandardScaler(), numeric_columns),', "Standardize the 5 percentage columns using training mean/std."],
                ['("cat", OneHotEncoder(handle_unknown="ignore"), categorical_columns),', "Turn 7 text columns into crash-proof 0/1 indicator columns."],
                ['Pipeline([("preprocessing", preprocessor), ("classifier", model)])', "Package cleaning + model as one indivisible unit."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Wrapping StandardScaler and OneHotEncoder inside a Pipeline fitted after a stratified 80:20 split (172/43) prevents preprocessing leakage.",
            invariant: "Split first -> fit preprocessor on X_train only -> transform X_test.",
            time: "8 min read",
            space: "172 train · 43 test",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does `train_test_split` pass `stratify=y` on PlacePredict's 215 students?",
              options: [
                "To preserve the exact 68.8% Placed / 31.2% Not Placed ratio in both train (172) and test (43) sets",
                "To sort the students alphabetically by name",
                "To double the dataset size to 430 rows",
                "To remove all Not Placed students from the test set",
              ],
              answer: "To preserve the exact 68.8% Placed / 31.2% Not Placed ratio in both train (172) and test (43) sets",
              explain: "On a small imbalanced dataset, a random unstratified split could accidentally put too few Not Placed students in the 43-row test set.",
            },
            {
              type: "codeblocks",
              prompt: "Put PlacePredict's leak-proof preprocessing steps in the right order:",
              tokens: [
                "1. Drop sl_no and salary",
                "2. Stratified 80:20 train_test_split",
                "3. Fit Pipeline(ColumnTransformer + Model) on X_train",
                "4. Predict on untouched X_test",
              ],
              answerTokens: [
                "1. Drop sl_no and salary",
                "2. Stratified 80:20 train_test_split",
                "3. Fit Pipeline(ColumnTransformer + Model) on X_train",
                "4. Predict on untouched X_test",
              ],
              explain: "Splitting before fitting guarantees zero statistics ever leak from X_test into X_train.",
            },
            {
              type: "fillblank",
              prompt: "Complete the crash-proof encoder setting used in `train_model.py`:",
              codeBefore: '("cat", OneHotEncoder(handle_unknown=',
              codeAfter: '), categorical_columns)',
              options: ['"ignore"', '"crash"', '"drop_all"', '"median"'],
              answer: '"ignore"',
              explain: 'handle_unknown="ignore" gracefully encodes unfamiliar categories as zeros without crashing.',
            },
          ],
        },
        {
          id: "pp-u2-boss",
          kind: "boss",
          title: "Unit 2 Checkpoint · EDA & Pipeline",
          subtitle: "4 rapid checks before the 3-model tournament",
          xp: 40,
          challenges: [
            {
              type: "mcq",
              prompt: "How many students sit in the training set vs holdout test set after the 80:20 split?",
              options: ["172 training rows and 43 testing rows", "150 training rows and 65 testing rows", "100 training rows and 115 testing rows", "200 training rows and 15 testing rows"],
              answer: "172 training rows and 43 testing rows",
              explain: "80% of 215 = 172 training students; 20% = 43 holdout test students (30 Placed, 13 Not Placed).",
            },
            {
              type: "truefalse",
              prompt: "Using `random_state=42` makes the train/test split and model results reproducible across runs.",
              answer: true,
              explain: "Fixing random_state guarantees Sir Karan gets the exact same 43-student split and metrics when running train_model.py.",
            },
            {
              type: "matchpairs",
              prompt: "Match each Scikit-Learn tool in PlacePredict to its exact job:",
              pairs: [
                ["StandardScaler", "Scales the 5 percentage columns"],
                ["OneHotEncoder", "Turns 7 text columns into 0/1 switches"],
                ["ColumnTransformer", "Applies different transforms to numeric vs text columns"],
                ["Pipeline", "Bundles preprocessing and classifier into one object"],
              ],
              explain: "This 4-piece Scikit-Learn pattern is the gold standard for tabular ML.",
            },
            {
              type: "mcq",
              prompt: "What happens if you fit `StandardScaler` on the full 215 rows before calling `train_test_split`?",
              options: [
                "Data leakage — test-set mean and standard deviation sneak into training",
                "Accuracy automatically drops to 0%",
                "OneHotEncoder stops working",
                "Nothing — fitting before splitting is best practice",
              ],
              answer: "Data leakage — test-set mean and standard deviation sneak into training",
              explain: "Always fit scalers and encoders exclusively on training folds.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 3: 3-MODEL BAKE-OFF & HONEST GRADING (20 MIN) ───────────────── */
    {
      id: "pp_u3",
      unitNum: 3,
      co: "0:36–0:56",
      title: "Unit 3 · The 3-Model Bake-Off & Grading",
      subtitle: "Logistic Regression vs Decision Tree vs Random Forest, Confusion Matrix & 5-Fold CV",
      guidebook: {
        overview:
          "PlacePredict trains three distinct classifiers on the exact same pipeline and 80:20 split, then grades them using Accuracy, Precision, Recall, F1 Score, ROC AUC, a Confusion Matrix, and 5-Fold Stratified Cross-Validation.",
        keyPoints: [
          "Random Forest (100 trees, balanced): 88.4% Acc | 90.3% Prec | 93.3% Rec | 91.8% F1 (Winner) | 92.6% ROC AUC.",
          "Logistic Regression (max_iter=1000, balanced): 86.0% Acc | 96.2% Prec | 83.3% Rec | 89.3% F1 | 93.8% ROC AUC (highest Precision & ROC AUC).",
          "Decision Tree (max_depth=4, balanced): 74.4% Acc | 91.3% Prec | 70.0% Rec | 79.2% F1 | 82.4% ROC AUC (simplest, weakest generalization).",
          "Holdout Confusion Matrix (43 test students): TN=10, FP=3, FN=2, TP=28 — only 5 mistakes out of 43.",
          "5-Fold Stratified CV on Random Forest: Mean Acc 87.0% (±3.2%), Mean Precision 85.3% (±2.5%), Mean Recall 98.0% (±2.7%), Mean F1 91.2% (±2.2%), Mean ROC AUC 93.0% (±3.6%).",
        ],
        labProblems: [
          "Explain why Random Forest won selection (91.8% F1) even though Logistic Regression scored 93.8% ROC AUC.",
          "Interpret every single cell of [[10, 3], [2, 28]] in plain human terms.",
        ],
        cppSnippets: [
          {
            title: "Fair 3-Model Comparison & 5-Fold CV (train_model.py)",
            code: `algorithms = {\n  "Logistic Regression": LogisticRegression(max_iter=1000, class_weight="balanced"),\n  "Decision Tree": DecisionTreeClassifier(max_depth=4, random_state=42, class_weight="balanced"),\n  "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42, class_weight="balanced"),\n}\ncv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)`,
          },
        ],
        vizId: "placepredictlab",
      },
      lessons: [
        {
          id: "pp-u3-l1",
          title: "Three Judges Walk Into a Placement Room (9 min)",
          subtitle: "Why the 100-tree Random Forest beats a single Decision Tree and edges out Logistic Regression",
          xp: 30,
          vizId: "placepredictlab",
          vizPreset: "models",
          fromScratch: {
            conceptTitle: "Scorekeeper vs Flowchart vs 100-Tree Committee",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "One cautious scorekeeper, one strict flowchart, and a 100-voter committee",
                "rex",
                [
                  "To avoid betting everything on one guess, PlacePredict hires three totally different judges on the exact same 172 training students — all using class_weight='balanced' so the smaller Not Placed group gets an equal voice.",
                  "Judge 1 (Logistic Regression) computes a smooth weighted score and is super picky (96.2% Precision, 93.8% ROC AUC) but misses a few placed students (83.3% Recall). Judge 2 (Decision Tree, max_depth=4) asks 4 yes/no flowchart questions and finishes last at 79.2% F1.",
                  "Judge 3 (Random Forest) averages 100 diverse trees voting together — smoothing out individual quirks to win the bake-off with 91.8% F1, 88.4% Accuracy, and 93.3% Recall.",
                ],
                "100 trees voting together outscore one lone Decision Tree by +12.6 F1 points."
              ),
              mkSteps(
                "Compare the exact scoreboard cleanly",
                "rex",
                [
                  "Random Forest (100 trees): 88.4% Acc, 90.3% Prec, 93.3% Rec, 91.8% F1 — selected as best model by F1.",
                  "Logistic Regression (1000 max_iter): 86.0% Acc, 96.2% Prec, 83.3% Rec, 89.3% F1, 93.8% ROC AUC — close runner-up.",
                  "Decision Tree (max_depth=4): 74.4% Acc, 91.3% Prec, 70.0% Rec, 79.2% F1 — high variance from a single tree.",
                  "Why class_weight='balanced'? Because Placed outnumbers Not Placed 69% to 31%, so balanced weights penalize ignoring the minority class.",
                ],
                {
                  prompt: "Why did Random Forest (91.8% F1) beat a single Decision Tree (79.2% F1) so decisively?",
                  options: [
                    "Averaging 100 trees reduces single-tree errors and captures complex interactions cleanly",
                    "Random Forest secretly kept the salary column",
                  ],
                  answer: "Averaging 100 trees reduces single-tree errors and captures complex interactions cleanly",
                  explain: "An ensemble of 100 trees votes together, cancelling out individual split noise (lower variance).",
                }
              ),
              mkCode("Defining & ranking the 3 models in train_model.py", "rex", [
                ['"Logistic Regression": LogisticRegression(max_iter=1000, class_weight="balanced"),', "Linear probability baseline with balanced class weights."],
                ['"Decision Tree": DecisionTreeClassifier(max_depth=4, random_state=42, class_weight="balanced"),', "Single depth-4 tree capped to limit wild overfitting."],
                ['"Random Forest": RandomForestClassifier(n_estimators=100, random_state=42, class_weight="balanced"),', "Committee of 100 decision trees voting together."],
                ['comparison = pd.DataFrame(rows).sort_values("F1 Score", ascending=False)', "Rank all three models transparently by F1 Score."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Random Forest (100 trees) wins on F1 (91.8%) and Accuracy (88.4%), while Logistic Regression is a strong runner-up (89.3% F1, 93.8% ROC AUC).",
            invariant: "Compare models on the exact same pipeline and split, and pick your selection metric up front.",
            time: "9 min read",
            space: "3 balanced classifiers",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Which model won PlacePredict's 80:20 holdout comparison by F1 Score?",
              options: [
                "Random Forest (91.8% F1, 88.4% Accuracy)",
                "Decision Tree (79.2% F1, 74.4% Accuracy)",
                "Logistic Regression (89.3% F1, 86.0% Accuracy)",
                "K-Nearest Neighbors (85.0% F1)",
              ],
              answer: "Random Forest (91.8% F1, 88.4% Accuracy)",
              explain: "Random Forest achieved the highest F1 (91.8%), Accuracy (88.4%), and Recall (93.3%).",
            },
            {
              type: "mcq",
              prompt: "Why does `train_model.py` set `class_weight='balanced'` on all three classifiers?",
              options: [
                "Because the classes are imbalanced (68.8% Placed vs 31.2% Not Placed)",
                "To make all 5 percentage columns sum to 100",
                "To speed up Streamlit page loading",
                "Because Scikit-Learn refuses to run without it",
              ],
              answer: "Because the classes are imbalanced (68.8% Placed vs 31.2% Not Placed)",
              explain: "Balanced weights give extra penalty for misclassifying the smaller Not Placed class.",
            },
            {
              type: "truefalse",
              prompt: "Logistic Regression actually achieved a slightly higher ROC AUC (93.8%) and Precision (96.2%) than Random Forest (92.6% ROC AUC, 90.3% Precision).",
              answer: true,
              explain: "Knowing this nuance impresses viva examiners — Logistic Regression is more conservative, whereas Random Forest wins F1 and Recall.",
            },
          ],
        },
        {
          id: "pp-u3-l2",
          title: "Only 5 Mistakes Out of 43: Confusion Matrix & 5-Fold CV (9 min)",
          subtitle: "Decoding [[10, 3], [2, 28]] and proving the score was not just one lucky split",
          xp: 30,
          vizId: "placepredictlab",
          vizPreset: "models",
          fromScratch: {
            conceptTitle: "Reading Errors Honestly + 5 Surprise Exams",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Checking where the 5 mistakes happened — then giving 5 surprise tests",
                "nova",
                [
                  "Out of 43 unseen test students, Random Forest got 38 right (28 Placed caught + 10 Not Placed caught) and made just 5 mistakes: 3 False Positives ('false hope') and 2 False Negatives ('missed talent').",
                  "A sharp examiner will immediately ask: '43 students is tiny — what if you just got lucky on that one random split?'",
                  "That is why the Improved Submission runs 5-Fold Stratified Cross-Validation — shuffling all 215 students into 5 different exams! Random Forest holds rock-steady at 91.2% mean F1 (±2.2%) and 93.0% mean ROC AUC.",
                ],
                "38 right, 5 wrong on holdout — and steady 91.2% F1 across all 5 cross-validation exams."
              ),
              mkSteps(
                "Decode the 4 numbers + 5-fold CV",
                "nova",
                [
                  "True Positives (TP = 28): Actually Placed, and model correctly predicted Placed.",
                  "True Negatives (TN = 10): Actually Not Placed, and model correctly predicted Not Placed.",
                  "False Positives (FP = 3): Actually Not Placed, but model gave false hope by predicting Placed.",
                  "False Negatives (FN = 2): Actually Placed, but model missed them by predicting Not Placed.",
                  "5-Fold CV check: Mean Acc 87.0% (±3.2%), Mean F1 91.2% (±2.2%), Mean Recall 98.0% (±2.7%), Mean ROC AUC 93.0% (±3.6%).",
                ],
                {
                  prompt: "With TP = 28, TN = 10, FP = 3, and FN = 2, how many of the 43 test students were predicted correctly?",
                  options: ["38 out of 43 (88.4% accuracy)", "30 out of 43 (69.8% accuracy)"],
                  answer: "38 out of 43 (88.4% accuracy)",
                  explain: "28 True Positives + 10 True Negatives = 38 correct out of 43 total test records (38/43 = 88.37%).",
                }
              ),
              mkCode("Running 5-Fold Stratified CV in train_model.py", "nova", [
                ["cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)", "Split all 215 students into 5 balanced exam folds."],
                ["selected_pipeline = make_pipeline(clone(algorithms[best_name]), ...)", "Create a fresh unfitted pipeline so every fold scales from scratch."],
                ['cv_results = cross_validate(selected_pipeline, X, y, cv=cv, scoring={...})', "Train and grade 5 separate times across Acc, Prec, Rec, F1, ROC AUC."],
                ['cv_results["test_f1"].mean(), cv_results["test_f1"].std()', "Report 0.912 mean F1 with tight ±0.022 standard deviation."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Holdout CM [[10, 3], [2, 28]] shows 38/43 right (3 FP, 2 FN); 5-Fold Stratified CV confirms 91.2% ± 2.2% F1 across all 215 rows.",
            invariant: "Never trust a single small split alone — verify stability with Stratified K-Fold CV.",
            time: "9 min read",
            space: "5 folds · 43 test rows",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "In Random Forest's confusion matrix `[[10, 3], [2, 28]]`, what does the number `3` represent?",
              options: [
                "3 False Positives (actually Not Placed, predicted Placed)",
                "3 False Negatives (actually Placed, predicted Not Placed)",
                "3 True Positives (correctly predicted Placed)",
                "3 missing salary rows",
              ],
              answer: "3 False Positives (actually Not Placed, predicted Placed)",
              explain: "Row 0 is Actual Not Placed [TN=10, FP=3]; Row 1 is Actual Placed [FN=2, TP=28].",
            },
            {
              type: "mcq",
              prompt: "What was Random Forest's 5-Fold Stratified Cross-Validation mean F1 Score?",
              options: ["91.2% (±2.2%)", "74.4% (±10.5%)", "99.9% (±0.1%)", "68.8% (±5.0%)"],
              answer: "91.2% (±2.2%)",
              explain: "Across folds 1–5 (93.8%, 90.9%, 92.1%, 87.1%, 92.1%), the mean F1 is 91.2% with tight ±2.2% std.",
            },
            {
              type: "truefalse",
              prompt: "Passing a `Pipeline` into `cross_validate` automatically refits `StandardScaler` and `OneHotEncoder` fresh inside every fold with zero fold-to-fold leakage.",
              answer: true,
              explain: "Each of the 5 folds fits preprocessing strictly on its 4 training folds before scoring the 5th.",
            },
          ],
        },
        {
          id: "pp-u3-boss",
          kind: "boss",
          title: "Unit 3 Checkpoint · Models & Metrics",
          subtitle: "4 rapid checks on model rankings, errors, and CV",
          xp: 40,
          challenges: [
            {
              type: "predict",
              prompt: "Compute Precision = TP / (TP + FP) for Random Forest using TP = 28 and FP = 3:",
              stateBox: "TP = 28  |  FP = 3  |  FN = 2  |  TN = 10",
              options: ["28 / 31 = 90.3%", "28 / 30 = 93.3%", "38 / 43 = 88.4%", "10 / 13 = 76.9%"],
              answer: "28 / 31 = 90.3%",
              explain: "Precision asks: out of 31 students predicted Placed (28 + 3), how many were actually Placed? 28/31 = 90.3%.",
            },
            {
              type: "predict",
              prompt: "Now compute Recall = TP / (TP + FN) using TP = 28 and FN = 2:",
              stateBox: "TP = 28  |  FN = 2  |  Total actual Placed = 30",
              options: ["28 / 30 = 93.3%", "28 / 31 = 90.3%", "10 / 12 = 83.3%", "5 / 43 = 11.6%"],
              answer: "28 / 30 = 93.3%",
              explain: "Recall asks: out of 30 actually Placed students, how many did our model catch? 28/30 = 93.3%.",
            },
            {
              type: "mcq",
              prompt: "Why do we prefer F1 Score over plain Accuracy on PlacePredict?",
              options: [
                "F1 balances Precision and Recall cleanly when Placed (69%) outnumbers Not Placed (31%)",
                "Accuracy cannot be calculated on binary labels",
                "F1 ignores False Positives completely",
                "Random Forest only supports F1",
              ],
              answer: "F1 balances Precision and Recall cleanly when Placed (69%) outnumbers Not Placed (31%)",
              explain: "F1 is the harmonic mean of Precision and Recall, punishing models that cheat by guessing the majority class.",
            },
            {
              type: "mcq",
              prompt: "Which fold had the lowest F1 score (87.1%) during 5-Fold Stratified CV?",
              options: ["Fold 4 (87.1% F1 — showing realistic fold-to-fold variation)", "Fold 1 (93.8% F1)", "Fold 2 (90.9% F1)", "All 5 folds tied at 100%"],
              answer: "Fold 4 (87.1% F1 — showing realistic fold-to-fold variation)",
              explain: "Folds ranged from 87.1% to 93.8% F1 (mean 91.2% ± 2.2%), proving solid stability without pretending perfection.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 4: FEATURE DRIVERS & FAIRNESS AUDIT (16 MIN) ───────────────── */
    {
      id: "pp_u4",
      unitNum: 4,
      co: "0:56–1:12",
      title: "Unit 4 · What the Model Listens To & Fairness",
      subtitle: "Top feature importances (59% marks!) and the exploratory gender ablation check",
      guidebook: {
        overview:
          "Random Forest exposes which encoded clues drove its splits most strongly — led by 10th, Degree, and 12th marks (59.3% combined). The Improved Submission also runs an exploratory gender-feature comparison to reason responsibly about sensitive attributes.",
        keyPoints: [
          "Top 3 Academic Drivers = 59.3% of total importance: num__ssc_p (0.252), num__degree_p (0.187), num__hsc_p (0.154).",
          "Next Drivers: num__mba_p (0.101), num__etest_p (0.072), cat__workex_Yes (0.030), cat__workex_No (0.028), cat__specialisation_Mkt&Fin (0.022).",
          "Importance != Causation: Impurity-based feature importance measures how trees used features to split historical rows — not a causal lever.",
          "Exploratory Gender Audit: With gender -> 88.4% Acc / 91.8% F1 / 92.6% ROC AUC; Without gender -> 83.7% Acc / 88.9% F1 / 91.7% ROC AUC (Recall identical at 93.3%).",
          "Responsible AI Takeaway: Even if removing a protected attribute nudges holdout metrics on 43 rows, gender must NOT be used in real hiring systems — and one small split is not a fairness certification.",
        ],
        labProblems: [
          "Why is impurity-based feature importance not proof of causation?",
          "Discuss the trade-off revealed by gender_feature_comparison.csv.",
        ],
        cppSnippets: [
          {
            title: "Extracting Encoded Feature Importances (train_model.py)",
            code: `rf = trained_models["Random Forest"]\nfeature_names = rf.named_steps["preprocessing"].get_feature_names_out()\nimportances = rf.named_steps["classifier"].feature_importances_\nimportance_df = pd.DataFrame({"Feature": feature_names, "Importance": importances}).sort_values("Importance", ascending=False)`,
          },
        ],
        vizId: "placepredictlab",
      },
      lessons: [
        {
          id: "pp-u4-l1",
          title: "Inside the Forest's Brain: Feature Importance (7 min)",
          subtitle: "Why 10th, Degree, and 12th percentages drive 59% of every prediction",
          xp: 25,
          vizId: "placepredictlab",
          vizPreset: "drivers",
          fromScratch: {
            conceptTitle: "Which Volume Faders Are Turned All the Way Up",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "A studio mixing board where three academic faders dominate the mix",
                "byte",
                [
                  "Ever wonder what those 100 decision trees actually whisper about behind closed doors? Scikit-Learn lets us inspect the mixing board via feature_importances_.",
                  "Three volume faders tower over everything else: 10th % (25.2%), Degree % (18.7%), and 12th % (15.4%) — together accounting for 59.3% of the model's split power.",
                  "MBA % (10.1%), employability test (7.2%), work experience (~5.8% combined), and specialisation (~4.2% combined) play supporting harmony. And remember: high importance tells us what the trees split on, NOT that marks alone cause hiring.",
                ],
                "Three academic marks account for 59.3% of the Random Forest's split importance."
              ),
              mkSteps(
                "How PlacePredict extracts readable feature names",
                "byte",
                [
                  "After OneHotEncoder expands 7 text columns, the 12 original columns become 21 encoded features.",
                  "Pull exact encoded names from rf.named_steps['preprocessing'].get_feature_names_out().",
                  "Pair them with rf.named_steps['classifier'].feature_importances_ and sort highest-first.",
                  "Notice continuous numeric columns often score higher in impurity-based tree splits because they offer many split thresholds.",
                ],
                {
                  prompt: "Which three features combine to drive roughly 59% of PlacePredict's Random Forest importance?",
                  options: ["10th %, Degree %, and 12th %", "Gender, 10th Board, and 12th Stream"],
                  answer: "10th %, Degree %, and 12th %",
                  explain: "ssc_p (0.252) + degree_p (0.187) + hsc_p (0.154) = 0.593 (59.3%).",
                }
              ),
              mkCode("Reading feature importances from the Pipeline", "byte", [
                ['rf = trained_models["Random Forest"]', "Grab the fitted Random Forest Pipeline."],
                ['feature_names = rf.named_steps["preprocessing"].get_feature_names_out()', "Fetch all 21 post-encoding feature labels (num__* and cat__*)."],
                ['importances = rf.named_steps["classifier"].feature_importances_', "Read impurity-reduction scores summing to 1.0."],
                ['importance_df.head(10).sort_values("Importance").plot(kind="barh")', "Draw the Top-10 horizontal bar chart saved to outputs/feature_importance.png."],
              ]),
            ],
          },
          keyIdea: {
            summary: "10th (25.2%), Degree (18.7%), and 12th (15.4%) percentages contribute 59.3% of Random Forest split importance across all 21 encoded columns.",
            invariant: "Feature importance measures model split usage, never real-world causation.",
            time: "7 min read",
            space: "21 encoded features",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Which single feature ranks #1 in PlacePredict's Random Forest feature importance?",
              options: ["num__ssc_p (10th percentage: 0.252)", "num__mba_p (MBA percentage: 0.101)", "cat__workex_Yes (0.030)", "cat__gender_F (0.018)"],
              answer: "num__ssc_p (10th percentage: 0.252)",
              explain: "10th percentage leads at 0.252, followed by degree percentage (0.187) and 12th percentage (0.154).",
            },
            {
              type: "truefalse",
              prompt: "Because 12 raw features expand to 21 encoded features after OneHotEncoder, PlacePredict uses `get_feature_names_out()` to label the bar chart accurately.",
              answer: true,
              explain: "OneHotEncoder turns multi-choice text columns into separate binary indicator columns like cat__workex_Yes and cat__workex_No.",
            },
            {
              type: "mcq",
              prompt: "Why does `cat__workex_Yes` (0.030) appear separately from `cat__workex_No` (0.028)?",
              options: [
                "OneHotEncoder created a separate binary column for each category value",
                "It was accidentally duplicated twice in the CSV",
                "StandardScaler split it in half",
                "Random Forest invented a synthetic feature",
              ],
              answer: "OneHotEncoder created a separate binary column for each category value",
              explain: "With default drop=None, OneHotEncoder outputs one 0/1 switch per category value.",
            },
          ],
        },
        {
          id: "pp-u4-l2",
          title: "The Gender Fairness Audit & Honest Limits (7 min)",
          subtitle: "Why testing with vs without gender matters — and why 215 rows cannot certify fairness",
          xp: 30,
          vizId: "placepredictlab",
          vizPreset: "drivers",
          fromScratch: {
            conceptTitle: "Ethics, Protected Attributes & Small-Data Humility",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Just because a column nudges test accuracy does not mean it belongs in real hiring",
                "nova",
                [
                  "Historical datasets quietly soak up past human habits — including bias. Because the Kaggle CSV includes a `gender` column, Group 09 ran an honest ablation experiment: train the exact same Random Forest WITH gender vs WITHOUT gender.",
                  "With gender, holdout F1 is 91.8% (88.4% Acc). Dropping gender keeps Recall identical at 93.3% and ROC AUC nearly identical at 91.7%, while F1 dips slightly to 88.9% (83.7% Acc — just 2 extra mistakes on 43 rows).",
                  "Here is the grown-up ML insight: removing a sensitive column does NOT automatically certify fairness (other columns can still act as proxies), and a 215-row student demo must NEVER make real employment decisions.",
                ],
                "Testing with vs without gender sparks honest discussion — not a fake fairness badge."
              ),
              mkSteps(
                "Four responsible-AI points to nail in any review",
                "nova",
                [
                  "State both numbers honestly: With gender (88.4% Acc, 91.8% F1) vs Without gender (83.7% Acc, 88.9% F1, same 93.3% Recall).",
                  "Explain why removing `gender` alone is not a fairness certificate — historical bias can leak via proxy features.",
                  "Own the dataset limits: only 215 students, 43 in holdout, one campus context, and missing key real factors (coding skill, interviews, communication, projects).",
                  "Point to the live app's info banner explicitly forbidding real hiring or admission use.",
                ],
                {
                  prompt: "When `gender` is removed from PlacePredict, what happens to Recall on the 43-student test set?",
                  options: ["It stays identical at 93.3%", "It collapses to 20%"],
                  answer: "It stays identical at 93.3%",
                  explain: "Without gender, Recall holds at 93.3% and ROC AUC stays strong at 91.7% (vs 92.6%), showing marks drive almost all of the signal.",
                }
              ),
              mkCode("Exploratory gender ablation check in train_model.py", "nova", [
                ['("With gender", X.columns.tolist()),', "Baseline model using all 12 supplied dataset columns."],
                ['("Without gender", [c for c in X.columns if c != "gender"]),', "Ablation variant stripping the sensitive gender column cleanly."],
                ["# This is not a fairness certification; compare and discuss limitations", "Transparent engineering honesty directly in the training script."],
                ['gender_df.to_csv(OUTPUT_DIR / "gender_feature_comparison.csv", index=False)', "Save exact comparison metrics so every claim is reproducible."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Exploratory gender ablation shows 91.8% vs 88.9% F1 (identical 93.3% Recall). Real fairness requires deeper audits beyond dropping one column.",
            invariant: "Treat small-dataset predictions as educational estimates, never hiring verdicts.",
            time: "7 min read",
            space: "2-row ablation CSV",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "What major real-world hiring factors are MISSING from this 215-student Kaggle dataset?",
              options: [
                "Coding projects, technical interview performance, communication skills, and current job market demand",
                "10th and 12th board percentages",
                "MBA specialisation and work experience",
                "Employability test percentage",
              ],
              answer: "Coding projects, technical interview performance, communication skills, and current job market demand",
              explain: "Academic marks are only a tiny slice of real recruitment — owning these missing variables shows strong ML maturity.",
            },
            {
              type: "truefalse",
              prompt: "Deleting the `gender` column guarantees a machine learning model is 100% fair and unbiased.",
              answer: false,
              explain: "Proxy bias can still exist across correlated columns, and 43 test rows cannot certify fairness across demographic groups.",
            },
            {
              type: "mcq",
              prompt: "In `gender_feature_comparison.csv`, how did ROC AUC compare with vs without `gender`?",
              options: [
                "92.6% with gender vs 91.7% without gender (less than 1% difference)",
                "92.6% with gender vs 45.0% without gender",
                "50.0% with gender vs 99.0% without gender",
                "ROC AUC was not measured",
              ],
              answer: "92.6% with gender vs 91.7% without gender (less than 1% difference)",
              explain: "Ranking quality barely changed (0.926 vs 0.917), confirming academic performance carries the bulk of the predictive signal.",
            },
          ],
        },
        {
          id: "pp-u4-boss",
          kind: "boss",
          title: "Unit 4 Checkpoint · Drivers & Ethics",
          subtitle: "3 rapid checks before deployment & viva prep",
          xp: 40,
          challenges: [
            {
              type: "mcq",
              prompt: "Roughly what share of Random Forest feature importance comes from 10th, Degree, and 12th percentages combined?",
              options: ["About 59% (0.252 + 0.187 + 0.154)", "About 15%", "About 98%", "Less than 5%"],
              answer: "About 59% (0.252 + 0.187 + 0.154)",
              explain: "Those three academic scores sum to 0.593 (59.3%) of total impurity reduction.",
            },
            {
              type: "truefalse",
              prompt: "High Random Forest feature importance proves that raising a feature directly causes higher placement odds.",
              answer: false,
              explain: "Impurity importance reflects correlation/split usefulness in training data, not causal effect.",
            },
            {
              type: "mcq",
              prompt: "Which future improvements are recommended in PlacePredict's Report & Addendum?",
              options: [
                "Larger & newer dataset, probability calibration checks, and formal subgroup fairness audits",
                "Re-adding the salary column to hit 100% accuracy",
                "Removing train/test splitting to train on 100% of rows without testing",
                "Replacing Streamlit with raw terminal prints only",
              ],
              answer: "Larger & newer dataset, probability calibration checks, and formal subgroup fairness audits",
              explain: "Better data, calibrated probabilities, and fairness testing are the exact right next steps.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 5: LIVE STREAMLIT APP & VIVA DEFENSE (18 MIN) ───────────────── */
    {
      id: "pp_u5",
      unitNum: 5,
      co: "1:12–1:30",
      title: "Unit 5 · Live Streamlit App & Viva Defense",
      subtitle: "Joblib suitcase serialization, @st.cache_resource, live demo profiles & Sir Karan's tough Q&A",
      guidebook: {
        overview:
          "PlacePredict packs its entire fitted Pipeline into `models/placepredict_model.pkl` via joblib and serves it live at https://placepredicter.streamlit.app with validated 0–100 inputs, cached loading, and safe probability lookup.",
        keyPoints: [
          "One-Suitcase Persistence: joblib.dump(best_model, 'models/placepredict_model.pkl') saves BOTH ColumnTransformer and Random Forest together — zero train/serve skew.",
          "Fast UI Loading: @st.cache_resource loads the 535 KB .pkl file once per server session instead of reloading on every button click.",
          "Defensive Coding in app.py: Checks MODEL_PATH.exists(), validates percentages in [0.0, 100.0], finds class 1 dynamically via list(model.classes_).index(1), and catches input errors cleanly.",
          "Live Demo Script: Strong profile (80/80/75, WorkEx=Yes, Test=85 -> high Placed %) vs Weak profile (45/45/50, WorkEx=No, Test=50 -> low Not Placed %).",
          "Live URL: https://placepredicter.streamlit.app",
        ],
        labProblems: [
          "Why save the entire Scikit-Learn Pipeline instead of just the Random Forest classifier?",
          "Walk through the Strong vs Weak demo profiles live on placepredicter.streamlit.app.",
        ],
        cppSnippets: [
          {
            title: "Cached Model Load & Safe Probability Lookup (app.py)",
            code: `@st.cache_resource\ndef load_model(model_path: str):\n    return joblib.load(model_path)\n\nprediction = int(model.predict(student)[0])\nprobabilities = model.predict_proba(student)[0]\nplaced_index = list(model.classes_).index(1)\nprobability = float(probabilities[placed_index])`,
          },
        ],
        vizId: "placepredictlab",
      },
      lessons: [
        {
          id: "pp-u5-l1",
          title: "From .pkl Suitcase to Live Streamlit App (8 min)",
          subtitle: "Joblib Pipeline saving, @st.cache_resource, input validation & zero train/serve skew",
          xp: 30,
          vizId: "placepredictlab",
          vizPreset: "simulator",
          fromScratch: {
            conceptTitle: "Packing the Entire Kitchen Into One Suitcase",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "Packing the scale, switches, and 100 judges into one suitcase",
                "byte",
                [
                  "Imagine training a brilliant chef in one kitchen, then flying them to a live restaurant without their measuring cups or spice labels. That bug — called train/serve skew — breaks tons of student ML apps.",
                  "PlacePredict prevents it by packing the ENTIRE Pipeline (StandardScaler + OneHotEncoder + 100-tree Random Forest) into one joblib suitcase: models/placepredict_model.pkl.",
                  "In app.py, @st.cache_resource unpacks that suitcase once, st.form collects all 12 validated inputs (0–100%), and one click serves an instant probability bar at placepredicter.streamlit.app.",
                ],
                "One .pkl file carries preprocessing + model straight into the live Streamlit form."
              ),
              mkSteps(
                "How app.py stays fast and crash-proof",
                "byte",
                [
                  "Check if models/placepredict_model.pkl exists; if missing, show a clear instruction to run python train_model.py.",
                  "Cache joblib.load() with @st.cache_resource so Streamlit does not reload disk files on every slider nudge.",
                  "Batch all 12 widgets inside st.form('student_profile') so prediction only runs when clicking 'Predict Placement'.",
                  "Find class 1 safely via list(model.classes_).index(1) rather than blindly assuming index 1.",
                ],
                {
                  prompt: "Why does app.py wrap all 12 inputs inside `with st.form('student_profile'):`?",
                  options: [
                    "So Streamlit waits for the user to click 'Predict Placement' instead of rerunning the model on every single keystroke",
                    "Because Streamlit forbids more than 3 inputs outside a form",
                  ],
                  answer: "So Streamlit waits for the user to click 'Predict Placement' instead of rerunning the model on every single keystroke",
                  explain: "Forms batch user edits together cleanly and trigger inference only on explicit submission.",
                }
              ),
              mkCode("Production-grade Streamlit inference in app.py", "byte", [
                ["@st.cache_resource", "Load the saved 535 KB Pipeline once and keep it in RAM across reruns."],
                ["def load_model(model_path: str): return joblib.load(model_path)", "Unpack both preprocessing + Random Forest together."],
                ['with st.form("student_profile"):', "Collect all 12 validated fields (0.0 to 100.0) in a clean 2-column form."],
                ["placed_index = list(model.classes_).index(1)", "Safely locate the 'Placed' column inside predict_proba()."],
                ['st.metric("Estimated Placement Probability", f"{probability * 100:.1f}%")', "Display the probability metric and progress bar with an honest disclaimer."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Saving the whole Pipeline with joblib and loading it via @st.cache_resource guarantees identical preprocessing in app.py with zero train/serve skew.",
            invariant: "Save the Pipeline, not just the bare classifier.",
            time: "8 min read",
            space: "535 KB .pkl · Streamlit",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Why does `train_model.py` save the entire `Pipeline` in `placepredict_model.pkl` instead of saving only the Random Forest classifier?",
              options: [
                "So `app.py` applies the exact same training StandardScaler and OneHotEncoder automatically without train/serve skew",
                "Because joblib refuses to save Random Forest objects directly",
                "To make the file 100x smaller",
                "Because Streamlit only accepts Pipeline files",
              ],
              answer: "So `app.py` applies the exact same training StandardScaler and OneHotEncoder automatically without train/serve skew",
              explain: "One single `model.predict(student_df)` call automatically scales numbers and encodes categories identically to training.",
            },
            {
              type: "mcq",
              prompt: "What does `@st.cache_resource` do in `app.py`?",
              options: [
                "Loads the saved joblib model once and reuses it across clicks instead of reading disk every rerun",
                "Trains a brand-new Random Forest from scratch every time a button is clicked",
                "Encrypts the user's browser cookies",
                "Uploads the CSV to Kaggle automatically",
              ],
              answer: "Loads the saved joblib model once and reuses it across clicks instead of reading disk every rerun",
              explain: "Streamlit reruns the script top-to-bottom on interactions; @st.cache_resource keeps heavy objects loaded in memory.",
            },
            {
              type: "fillblank",
              prompt: "Complete the safe lookup for the Placed probability column in `app.py`:",
              codeBefore: "placed_index = list(model.",
              codeAfter: ").index(1)",
              options: ["classes_", "features_", "scores_", "weights_"],
              answer: "classes_",
              explain: "model.classes_ holds the ordered class labels ([0, 1]), ensuring we index the exact right probability column.",
            },
          ],
        },
        {
          id: "pp-u5-l2",
          title: "Ace the Viva: Tough Examiner Questions & Demo Script (8 min)",
          subtitle: "Crisp 20-second answers to Sir Karan's hardest questions + Strong vs Weak live demo",
          xp: 35,
          vizId: "placepredictlab",
          vizPreset: "simulator",
          fromScratch: {
            conceptTitle: "Sound Like a Senior ML Engineer in Your Viva",
            zeroPrereqTag: "Real-life story",
            cards: [
              mkStory(
                "How to turn every tough viva curveball into an easy home run",
                "rex",
                [
                  "Examiners rarely try to trick you — they test whether you actually understood the choices behind your code instead of just hitting Run All.",
                  "Your live demo tells a crisp contrast in 30 seconds on placepredicter.streamlit.app: test a Strong profile (10th 80, 12th 80, Degree 75, WorkEx Yes, Test 85) and watch probability soar, then flip to a Weak profile (45, 45, 50, No, 50) and watch it drop.",
                  "Pair that demo with calm, honest answers on Salary Leakage, why Random Forest beat Logistic on F1 (91.8% vs 89.3%), 5-Fold CV stability (91.2% ± 2.2%), and why 215 rows cannot replace real human interviews.",
                ],
                "Three pillars nail the viva: No Salary Leak, 5-Fold CV Verified, Honest About Limits."
              ),
              mkSteps(
                "Your 5-question viva cheat sheet",
                "rex",
                [
                  "Q: Why drop salary instead of imputing? A: All 67 blanks are Not Placed — salary only exists after hiring, so keeping it causes target leakage.",
                  "Q: Logistic had 93.8% ROC AUC — why pick Random Forest? A: Our selection criterion was highest F1 Score (91.8% vs 89.3%) to balance precision and 93.3% recall on imbalanced data.",
                  "Q: Is 43 test rows too small? A: Yes on its own — that is why we added 5-Fold Stratified CV confirming 91.2% ± 2.2% F1 across all 215 rows.",
                  "Q: What about gender bias? A: We tested removing gender (F1 88.9%, same 93.3% recall) and added an explicit disclaimer forbidding real hiring use.",
                ],
                {
                  prompt: "During your live demo on placepredicter.streamlit.app, what two contrasting profiles from Slide 6 prove the app reacts sensibly?",
                  options: [
                    "Strong (80/80/75, WorkEx Yes, Test 85) vs Weak (45/45/50, WorkEx No, Test 50)",
                    "Leaving all 12 boxes blank and clicking refresh",
                  ],
                  answer: "Strong (80/80/75, WorkEx Yes, Test 85) vs Weak (45/45/50, WorkEx No, Test 50)",
                  explain: "Contrasting a strong and weak student side by side proves live inference works end to end.",
                }
              ),
              mkCode("Full reproducible run commands from README.md", "rex", [
                ["pip install -r requirements.txt", "Install pandas, numpy, scikit-learn, joblib, matplotlib, streamlit."],
                ["python train_model.py", "Re-run cleaning, 3 models, 5-fold CV, gender check, charts & save .pkl."],
                ["streamlit run app.py", "Launch the interactive form locally before deploying to Streamlit Cloud."],
                ["# Live URL: https://placepredicter.streamlit.app", "Public deployed app ready for live viva testing."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Defend every engineering decision clearly: zero leakage, stratified 5-fold CV, F1 selection, Pipeline packaging, and honest small-data limits.",
            invariant: "Honest awareness of limitations scores higher than claiming a magical 100% AI.",
            time: "8 min read",
            space: "Viva Defense Ready",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "Examiner asks: 'Logistic Regression beat Random Forest on ROC AUC (93.8% vs 92.6%). Why did you deploy Random Forest?' Best answer:",
              options: [
                "We chose the best model by F1 Score (91.8% vs 89.3%) because F1 balances precision and higher recall (93.3% vs 83.3%) at the decision threshold",
                "Random Forest sounded cooler in the report title",
                "Logistic Regression crashed on Streamlit",
                "We did not notice Logistic Regression's ROC AUC",
              ],
              answer: "We chose the best model by F1 Score (91.8% vs 89.3%) because F1 balances precision and higher recall (93.3% vs 83.3%) at the decision threshold",
              explain: "ROC AUC checks ranking across all thresholds, while F1 measures actual classification balance at the operating threshold.",
            },
            {
              type: "mcq",
              prompt: "Examiner asks: 'What does 87.0% probability on your Streamlit app mean?' Best honest answer:",
              options: [
                "It is the Random Forest's estimated proportion of trees voting Placed — not a calibrated real-world guarantee of employment",
                "It guarantees an 87% chance of getting hired by Google next week",
                "It means 87% of the student's marks were above average",
                "It is the model's training accuracy",
              ],
              answer: "It is the Random Forest's estimated proportion of trees voting Placed — not a calibrated real-world guarantee of employment",
              explain: "Calling out probability calibration and academic-demo scope directly matches app.py's caption and Section 14.",
            },
            {
              type: "codeblocks",
              prompt: "Order the complete 4-stage PlacePredict engineering lifecycle:",
              tokens: [
                "1. Drop sl_no/salary & inspect EDA",
                "2. Build Pipeline(StandardScaler + OneHotEncoder + Classifier)",
                "3. Compare 3 models + 5-Fold Stratified CV + Gender check",
                "4. joblib.dump(best_model) -> Deploy Streamlit app",
              ],
              answerTokens: [
                "1. Drop sl_no/salary & inspect EDA",
                "2. Build Pipeline(StandardScaler + OneHotEncoder + Classifier)",
                "3. Compare 3 models + 5-Fold Stratified CV + Gender check",
                "4. joblib.dump(best_model) -> Deploy Streamlit app",
              ],
              explain: "This exact four-stage spine summarizes the entire 90-minute project cleanly.",
            },
          ],
        },
        {
          id: "pp-u5-boss",
          kind: "boss",
          title: "Final 90-Min Viva Gauntlet",
          subtitle: "5 comprehensive questions covering the entire PlacePredict project",
          xp: 60,
          challenges: [
            {
              type: "mcq",
              prompt: "How many total students, training students, and holdout test students does PlacePredict use?",
              options: ["215 total · 172 train · 43 test", "215 total · 148 train · 67 test", "300 total · 240 train · 60 test", "100 total · 80 train · 20 test"],
              answer: "215 total · 172 train · 43 test",
              explain: "148/67 is the Placed/Not Placed class split; 172/43 is the 80:20 stratified train/test split.",
            },
            {
              type: "mcq",
              prompt: "Out of 43 test students, how many total predictions did Random Forest get wrong?",
              options: ["5 wrong (3 False Positives + 2 False Negatives)", "0 wrong (100% accuracy)", "13 wrong", "10 wrong"],
              answer: "5 wrong (3 False Positives + 2 False Negatives)",
              explain: "Confusion Matrix [[10, 3], [2, 28]]: 38 right, 5 wrong (88.4% accuracy).",
            },
            {
              type: "mcq",
              prompt: "Which file holds BOTH the fitted preprocessing ColumnTransformer and the winning 100-tree Random Forest?",
              options: ["models/placepredict_model.pkl", "data/Placement_Data_Full_Class.csv", "outputs/confusion_matrix.csv", "requirements.txt"],
              answer: "models/placepredict_model.pkl",
              explain: "Saved by train_model.py via joblib.dump and loaded by app.py via @st.cache_resource.",
            },
            {
              type: "truefalse",
              prompt: "PlacePredict's 5-Fold Stratified Cross-Validation achieved a mean F1 score of 91.2% (±2.2%) and mean ROC AUC of 93.0% (±3.6%).",
              answer: true,
              explain: "Those exact numbers from cross_validation_summary.csv confirm the holdout result was not a fluke.",
            },
            {
              type: "mcq",
              prompt: "What happens if someone enters a brand-new unseen category in a categorical column during prediction?",
              options: [
                "OneHotEncoder(handle_unknown='ignore') handles it gracefully without crashing",
                "StandardScaler fills it with 50.0",
                "joblib deletes the model file",
                "The entire Streamlit server shuts down",
              ],
              answer: "OneHotEncoder(handle_unknown='ignore') handles it gracefully without crashing",
              explain: "handle_unknown='ignore' encodes unknown categories as all-zero indicator bits cleanly.",
            },
          ],
        },
      ],
    },
  ],
};

/* ────────────────── PLACEPREDICT MCQ BANK (20 QUESTIONS) ────────────────── */
export const PLACEPREDICT_QUIZ = [
  { q: "How many student records and original columns are in PlacePredict's Kaggle Campus Recruitment CSV?", o: ["215 rows and 15 columns", "500 rows and 12 columns", "148 rows and 67 columns", "1,000 rows and 15 columns"], c: "A" },
  { q: "How many input features remain after dropping `sl_no`, `salary`, and `status`?", o: ["12 features (5 numeric + 7 categorical)", "14 features", "10 features", "15 features"], c: "A" },
  { q: "Why are the 67 missing values in `salary` intentionally NOT imputed?", o: ["Salary is a post-placement outcome — using it causes target leakage", "Pandas cannot compute median on salaries", "Random Forest ignores missing values automatically", "They belonged to Placed students"], c: "A" },
  { q: "What is the exact class distribution in the 215-student dataset?", o: ["148 Placed (68.84%) and 67 Not Placed (31.16%)", "108 Placed (50.2%) and 107 Not Placed (49.8%)", "172 Placed (80%) and 43 Not Placed (20%)", "200 Placed (93%) and 15 Not Placed (7%)"], c: "A" },
  { q: "Which academic mark has the widest average gap between Placed (71.72%) and Not Placed (57.54%)?", o: ["10th percentage (ssc_p, +14.2 pts)", "MBA percentage (mba_p, +1.0 pt)", "Employability test (etest_p, +3.7 pts)", "Degree percentage (degree_p, +7.6 pts)"], c: "A" },
  { q: "What are the descriptive placement rates by MBA specialisation in PlacePredict?", o: ["Mkt&Fin: 79.17% vs Mkt&HR: 55.79%", "Mkt&Fin: 55.79% vs Mkt&HR: 79.17%", "Both exactly 68.84%", "Mkt&Fin: 95% vs Mkt&HR: 25%"], c: "A" },
  { q: "How many rows are in the train and test sets after the stratified 80:20 split?", o: ["172 training rows and 43 testing rows", "148 training rows and 67 testing rows", "180 training rows and 35 testing rows", "200 training rows and 15 testing rows"], c: "A" },
  { q: "Which two transformers sit inside PlacePredict's `ColumnTransformer`?", o: ["StandardScaler (numeric) and OneHotEncoder(handle_unknown='ignore') (categorical)", "MinMaxScaler and LabelEncoder", "PCA and SimpleImputer", "TfidfVectorizer and StandardScaler"], c: "A" },
  { q: "Why is preprocessing wrapped inside a Scikit-Learn `Pipeline`?", o: ["To fit scalers/encoders strictly on training folds and prevent leakage or train/serve skew", "To double the number of decision trees", "Because Streamlit cannot read Pandas DataFrames", "To bypass train_test_split"], c: "A" },
  { q: "Which three supervised classifiers does PlacePredict train and compare?", o: ["Logistic Regression, Decision Tree, and Random Forest", "K-Means, DBSCAN, and PCA", "Linear Regression, Ridge, and Lasso", "CNN, RNN, and Transformer"], c: "A" },
  { q: "What hyperparameter prevents PlacePredict's Decision Tree from growing infinitely deep?", o: ["max_depth=4", "n_estimators=100", "max_iter=1000", "n_splits=5"], c: "A" },
  { q: "Which model won the 80:20 holdout run by F1 Score?", o: ["Random Forest (91.8% F1, 88.4% Accuracy)", "Logistic Regression (89.3% F1, 86.0% Accuracy)", "Decision Tree (79.2% F1, 74.4% Accuracy)", "All three tied at 88.4%"], c: "A" },
  { q: "Which model actually recorded the highest Precision (96.2%) and ROC AUC (93.8%) on the holdout split?", o: ["Logistic Regression", "Decision Tree", "Random Forest", "K-Means"], c: "A" },
  { q: "In Random Forest's holdout Confusion Matrix `[[10, 3], [2, 28]]`, how many errors occurred out of 43 students?", o: ["5 errors (3 False Positives + 2 False Negatives)", "2 errors", "3 errors", "13 errors"], c: "A" },
  { q: "What were Random Forest's 5-Fold Stratified Cross-Validation mean F1 and ROC AUC?", o: ["91.2% F1 (±2.2%) and 93.0% ROC AUC (±3.6%)", "74.4% F1 (±8.0%) and 82.4% ROC AUC", "99.5% F1 (±0.1%) and 99.8% ROC AUC", "68.8% F1 (±5.0%) and 70.0% ROC AUC"], c: "A" },
  { q: "Which three encoded features drive 59.3% of Random Forest's split importance?", o: ["num__ssc_p (0.252), num__degree_p (0.187), num__hsc_p (0.154)", "cat__gender_F, cat__gender_M, cat__ssc_b_Central", "num__mba_p, num__etest_p, cat__workex_Yes", "sl_no, salary, status"], c: "A" },
  { q: "In the exploratory gender ablation check, what happened when `gender` was dropped?", o: ["Recall stayed 93.3%, ROC AUC stayed 91.7%, and F1 moved from 91.8% to 88.9%", "Recall dropped to 10%", "Accuracy jumped to 100%", "The pipeline crashed"], c: "A" },
  { q: "Why does `app.py` decorate `load_model()` with `@st.cache_resource`?", o: ["To load models/placepredict_model.pkl once in memory instead of reloading from disk on every interaction", "To save user inputs to a cloud SQL database", "To automatically retrain the model every minute", "To convert CSV files into PDF"], c: "A" },
  { q: "How does `app.py` safely retrieve the probability of the `Placed` (1) class?", o: ["placed_index = list(model.classes_).index(1); probabilities[placed_index]", "Always hardcode probabilities[0]", "Divide accuracy by 100", "Read it from outputs/model_comparison.csv"], c: "A" },
  { q: "Which statement is true about PlacePredict's live deployment (`https://placepredicter.streamlit.app`)?", o: ["It is an educational demonstration on 215 rows and must not be used for real hiring or eligibility decisions", "It legally certifies job offers", "It uses live salary inputs to guarantee 100% accuracy", "It trains on 50,000 real-time resumes"], c: "A" },
];

/* ────────────────── PLACEPREDICT SM-2 FLASHCARDS (20 CARDS) ────────────────── */
export const PLACEPREDICT_MODULE_CARDS = [
  ["PP · Unit 1 Mission", "What is PlacePredict's exact ML problem type and dataset size?", "Supervised binary classification (Placed=1 vs Not Placed=0) on 215 student rows and 15 original columns from Kaggle's Campus Recruitment dataset."],
  ["PP · Unit 1 Mission", "Which 12 input features does PlacePredict use?", "5 numeric (ssc_p, hsc_p, degree_p, etest_p, mba_p) + 7 categorical (gender, ssc_b, hsc_b, hsc_s, degree_t, workex, specialisation)."],
  ["PP · Unit 1 Mission", "Why is `salary` dropped instead of imputed with median/0?", "All 67 missing salaries belong to Not Placed students. Salary is only observed AFTER placement — using it causes target leakage."],
  ["PP · Unit 1 Mission", "Why is `sl_no` dropped before training?", "It is just an arbitrary serial number ID with zero real predictive meaning that could cause overfitting."],
  ["PP · Unit 2 EDA & Prep", "What is the class distribution of `status` in the 215 students?", "148 Placed (68.84%) vs 67 Not Placed (31.16%) — moderately imbalanced."],
  ["PP · Unit 2 EDA & Prep", "What are the average 10th, 12th, and Degree marks for Placed vs Not Placed?", "10th: 71.72 vs 57.54 (+14.2) | 12th: 69.93 vs 58.40 (+11.5) | Degree: 68.74 vs 61.13 (+7.6)."],
  ["PP · Unit 2 EDA & Prep", "How do placement rates compare between Mkt&Fin and Mkt&HR?", "Mkt&Fin: 79.17% placed vs Mkt&HR: 55.79% placed (descriptive association in this dataset, not proof of causation)."],
  ["PP · Unit 2 EDA & Prep", "How is the dataset split into train and test sets?", "80:20 stratified split (random_state=42, stratify=y) -> 172 training rows and 43 holdout testing rows."],
  ["PP · Unit 2 EDA & Prep", "What does PlacePredict's `ColumnTransformer` do inside the `Pipeline`?", "Applies StandardScaler to the 5 numeric columns and OneHotEncoder(handle_unknown='ignore') to the 7 categorical columns, fitted strictly on X_train."],
  ["PP · Unit 3 Models", "What are Random Forest's exact holdout metrics (43 test rows)?", "Accuracy 88.4% | Precision 90.3% | Recall 93.3% | F1 Score 91.8% (Winner) | ROC AUC 92.6% (100 trees, class_weight='balanced')."],
  ["PP · Unit 3 Models", "How did Logistic Regression and Decision Tree perform on the same holdout split?", "Logistic Regression: 86.0% Acc, 96.2% Prec, 83.3% Rec, 89.3% F1, 93.8% ROC AUC. Decision Tree (max_depth=4): 74.4% Acc, 79.2% F1, 82.4% ROC AUC."],
  ["PP · Unit 3 Models", "Decode every cell in Random Forest's Confusion Matrix `[[10, 3], [2, 28]]`.", "TN=10 (Not Placed right), FP=3 (False hope), FN=2 (Missed placed talent), TP=28 (Placed right). Total: 38/43 right, only 5 errors."],
  ["PP · Unit 3 Models", "What did 5-Fold Stratified Cross-Validation show for Random Forest?", "Mean Accuracy 87.0% (±3.2%), Precision 85.3% (±2.5%), Recall 98.0% (±2.7%), F1 91.2% (±2.2%), ROC AUC 93.0% (±3.6%)."],
  ["PP · Unit 3 Models", "Why did Random Forest win selection over Logistic Regression despite lower ROC AUC?", "Best model was selected by F1 Score (91.8% vs 89.3%), which balances precision and higher recall (93.3% vs 83.3%) at the operating threshold."],
  ["PP · Unit 4 Drivers & Ethics", "What are the Top 5 encoded Random Forest feature importances?", "num__ssc_p (0.252), num__degree_p (0.187), num__hsc_p (0.154), num__mba_p (0.101), num__etest_p (0.072). Top 3 marks = 59.3%."],
  ["PP · Unit 4 Drivers & Ethics", "What did the exploratory `gender` ablation test show?", "With gender: 88.4% Acc / 91.8% F1 / 92.6% ROC AUC. Without gender: 83.7% Acc / 88.9% F1 / 91.7% ROC AUC (Recall identical at 93.3%). Not a fairness certification."],
  ["PP · Unit 5 App & Viva", "Why save the full Scikit-Learn `Pipeline` in `models/placepredict_model.pkl`?", "Bundling preprocessing + Random Forest into one joblib artifact eliminates train/serve skew when app.py predicts on raw form inputs."],
  ["PP · Unit 5 App & Viva", "What two defensive patterns make `app.py` reliable in production?", "@st.cache_resource loads the model once; st.form batches 0–100 validated inputs; list(model.classes_).index(1) safely indexes Placed probability."],
  ["PP · Unit 5 App & Viva", "What Strong vs Weak profiles make the cleanest live demo on placepredicter.streamlit.app?", "Strong: 10th 80, 12th 80, Degree 75, WorkEx Yes, Test 85 vs Weak: 10th 45, 12th 45, Degree 50, WorkEx No, Test 50."],
  ["PP · Unit 5 App & Viva", "What are PlacePredict's honest limitations and future scope?", "Small 215-row single-cohort dataset, missing interview/skills features, uncalibrated probabilities; future work = larger newer data, calibration, and subgroup fairness audits."],
];

export const PLACEPREDICT_MIXED_BLITZ = {
  id: "pp-mixed-blitz",
  title: "PlacePredict Rapid Viva Blitz",
  subtitle: "Salary leakage, EDA numbers, 3-model metrics, 5-fold CV & Streamlit app",
  vizId: "placepredictlab",
  keyIdea: {
    summary: "Rapid 5-check rehearsal spanning data leakage, stratified pipelines, Confusion Matrix [[10,3],[2,28]], 5-fold CV, and Streamlit deployment.",
    invariant: "Drop salary -> Split stratified -> Fit Pipeline -> Validate with 5-Fold CV -> Serve via joblib.",
    time: "3 min blitz",
    space: "All 5 units",
  },
  challenges: [
    {
      type: "truefalse",
      prompt: "All 67 missing salary values in the PlacePredict dataset belong to Not Placed students, so keeping or imputing `salary` causes Target Leakage.",
      answer: true,
      explain: "Salary is a post-placement outcome — dropping it keeps the model honest.",
    },
    {
      type: "matchpairs",
      prompt: "Match each PlacePredict metric to its exact verified value:",
      pairs: [
        ["Random Forest Holdout F1", "91.8% (88.4% Acc)"],
        ["5-Fold Stratified CV Mean F1", "91.2% (±2.2%)"],
        ["Top 3 Marks Combined Importance", "59.3% (10th, Degree, 12th)"],
        ["Holdout Confusion Matrix", "[[10, 3], [2, 28]] (5 errors)"],
      ],
      explain: "Having these four anchor numbers at your fingertips makes your viva effortless.",
    },
    {
      type: "fillblank",
      prompt: "Complete the Streamlit decorator that caches `placepredict_model.pkl` across reruns:",
      codeBefore: "@st.",
      codeAfter: "\ndef load_model(model_path: str):\n    return joblib.load(model_path)",
      options: ["cache_resource", "train_model", "save_pickle", "reload_disk"],
      answer: "cache_resource",
      explain: "@st.cache_resource loads the 535 KB Pipeline once per server session.",
    },
    {
      type: "predict",
      prompt: "In `gender_feature_comparison.csv`, removing `gender` keeps Recall at 93.3% and changes F1 from 91.8% to 88.9%. Does removing `gender` certify the model as fair?",
      stateBox: "43-row holdout · Exploratory comparison",
      options: [
        "No — it is an exploratory check only; proxies and small-sample bias still prevent real hiring use",
        "Yes — deleting one column legally certifies fairness",
        "Yes — because Recall stayed at 93.3%",
        "No — because Accuracy dropped below 50%",
      ],
      answer: "No — it is an exploratory check only; proxies and small-sample bias still prevent real hiring use",
      explain: "Direct quote from the Improvement Addendum: exploratory comparison, not a fairness certification.",
    },
    {
      type: "codeblocks",
      prompt: "Arrange PlacePredict's end-to-end architecture in exact execution order:",
      tokens: [
        "1. Drop sl_no & salary (prevent leakage)",
        "2. 80:20 Stratified split (172 train / 43 test)",
        "3. Fit Pipeline(ColumnTransformer + RandomForest)",
        "4. Validate 5-Fold CV & serve .pkl on Streamlit",
      ],
      answerTokens: [
        "1. Drop sl_no & salary (prevent leakage)",
        "2. 80:20 Stratified split (172 train / 43 test)",
        "3. Fit Pipeline(ColumnTransformer + RandomForest)",
        "4. Validate 5-Fold CV & serve .pkl on Streamlit",
      ],
      explain: "Clean data -> leak-proof split -> sealed Pipeline -> honest CV + live Streamlit deployment.",
    },
  ],
};
