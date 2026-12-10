/**
 * Sem 3 Sprint 2 · ML Fundamentals · Campaign Response Predictor (Case Study #32)
 * Plain-English rewrite: every lesson opens with an everyday Indian story (acted out by
 * StoryAnimS2Ml.jsx), then plain steps, then real lines from the project.
 *
 * Source: /Users/ns/code/final-sem3-sprint2/ml-campaign-response/ (src/train_model.py 193 lines,
 * src/app.py 157 lines, one report.docx). Re-synced on 2026-12-10 with the final project.
 * Every number was re-checked by re-running train_model.py and app.py (AppTest) from a
 * scratch copy: 4,521 rows, 521 yes, 3,616 / 905 split, LogReg F1 0.2388, AUC 0.7367,
 * CV F1 0.2397 ± 0.0694, top 30% = 62 of 104 buyers = ₹17,400 profit (₹14,900 after the
 * care rules), odds ratios 10.58 / 0.80 / 0.37, A/B test 174 calls per group (584 at 1.5x).
 */

const mkStory = (title, character, body, visual) => ({
  kind: "story",
  badge: "Step 1 · The real-life story",
  title,
  character,
  body,
  visual,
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
  badge: "Step 3 · From the real project",
  title,
  character,
  lines,
});

export const S2_ML_COURSE = {
  id: "s2_ml",
  title: "S2 · ML (Campaign #32)",
  subtitle: "Machine learning from zero, built around a real bank phone campaign",
  badge: "S2ML",
  credits: "Sprint 2 Case #32 · UCI + Streamlit App",
  langTag: "Python · Sklearn · Streamlit",
  units: [
    /* ───────────────── UNIT 1: ML FROM ZERO ───────────────── */
    {
      id: "s2ml_u1",
      unitNum: 1,
      co: "Unit 1 · Ground Zero",
      title: "Unit 1 · Machine learning from zero",
      subtitle: "Learning from examples, cleaning data, and judging a model fairly",
      guidebook: {
        overview:
          "Machine learning means a computer learns a pattern from past examples, instead of following rules you typed. Before it can learn, the data must be prepared: words turned into numbers, and numbers put on one scale (and any gaps filled, though the UCI file has none). Then we judge the model on rows it has never seen.",
        keyPoints: [
          "Supervised learning learns from examples that come with the answer, like old exam papers with an answer key.",
          "Classification predicts a group such as yes or no, while regression predicts a number such as a price.",
          "Unsupervised learning has no answers, so it finds groups on its own, like K-Means sorting shoppers into types.",
          "One-hot encoding turns a word column like `job` into separate 0 or 1 columns, so no fake order sneaks in.",
          "The scaler and the one-hot encoder learn from training rows only, inside a `Pipeline`, so test rows never leak in.",
          "Accuracy can fool you when yes is rare, so we also check precision, recall, F1 and 5-fold cross-validation.",
        ],
        blueprintLabel: "The project's cleaning pipeline (train_model.py : make_model)",
        blueprintCode: `# scale the number columns, one-hot encode the text columns, then run the classifier
def make_model(classifier):
    prep = ColumnTransformer([("num", StandardScaler(), NUM_COLS),
                              ("cat", OneHotEncoder(handle_unknown="ignore"), CAT_COLS)])
    return Pipeline([("prep", prep), ("clf", classifier)])`,
        comparisonTable: {
          headers: ["Topic", "Beginner mistake", "Right way"],
          rows: [
            ["Word columns like `job`", "Number them: admin 1, blue-collar 2, retired 3", "One-hot: a separate 0 or 1 column for each job"],
            ["When to fit the scaler", "On all rows, before the split", "Inside a `Pipeline`, on training rows only"],
            ["Filling a gap in a skewed column (general rule; this file has no gaps)", "Use the mean, which one huge value drags up", "Use the median, the middle value"],
            ["Checking the score", "Trust one random 80:20 split", "Also run 5-fold stratified cross-validation"],
          ],
        },
        labProblems: [
          "Why does coding `contact` as cellular 0, telephone 1, unknown 2 mislead a Logistic Regression model?",
          "Only 11.52% of customers said yes. Why is accuracy a poor score here?",
        ],
      },
      lessons: [
        {
          id: "s2ml-u1-l1",
          title: "Learning from examples with answers",
          subtitle: "Supervised or unsupervised, classification or regression, and features versus target",
          xp: 25,
          vizId: "mllab",
          vizPreset: "paradigms",
          fromScratch: {
            conceptTitle: "Teaching a computer with past examples",
            zeroPrereqTag: "Ground Zero",
            cards: [
              mkStory(
                "Meena's mango notebook",
                "byte",
                [
                  "Meena sells mangoes at Crawford Market in Mumbai. Last summer she tasted 100 mangoes. For each one she noted if it was soft or hard, and the answer: sweet or sour.",
                  "Now a new crate arrives, and she cannot taste every mango. She feels one, finds it soft, and looks up soft mangoes in her notes. Most of them were sweet, so she guesses this one is sweet too.",
                  "Learning from past examples that come with the answer is **supervised learning**. Sweet or sour is a group, so this is classification. The project learns the same way from 4,521 bank customers, and 521 of them said yes.",
                ],
                {
                  type: "compare",
                  left: { label: "Classification", value: "Sweet or sour", sub: "The answer is a group" },
                  right: { label: "Regression", value: "₹ per kg", sub: "The answer is a number" },
                  caption: "The project is classification: it gives each customer a chance of saying yes, from 0% to 100%.",
                }
              ),
              mkSteps(
                "Features, target and overfitting",
                "nova",
                [
                  "Features are the clues you know before the call, like `age`, `job` and `balance`. In code they are called `X`.",
                  "The target is the answer you want to predict: 1 if the customer said yes, 0 if no. In code it is `y`.",
                  "Classification predicts a group, like yes or no. Regression predicts a number, like a deposit in rupees.",
                  "Unsupervised learning has no target at all. K-Means groups similar customers, and PCA squeezes many columns into a few.",
                  "Overfitting is cramming: the model memorises the training rows, then fails on new ones. Underfitting is not studying enough, so it fails both.",
                ],
                {
                  prompt: "A tree scores 99% on the training rows but only 54% on new rows. What went wrong?",
                  options: ["It overfitted: it memorised the training rows", "It underfitted: it was too simple"],
                  answer: "It overfitted: it memorised the training rows",
                  explain: "A big gap between the training score and the test score is the classic sign of overfitting. An underfit model does badly on both.",
                }
              ),
              mkCode("Features and target in train_model.py", "rex", [
                ["X = raw[NUM_COLS + CAT_COLS]", "The clue table: 4,521 customers and 14 clue columns. Call length and day are left out on purpose."],
                ['y = (raw["y"] == "yes").astype(int)', "The answer column: yes becomes 1 and no becomes 0."],
                ["X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42, stratify=y)", "Hides 20% of the customers, 905 of them, as an unseen test."],
                ["tree = make_model(DecisionTreeClassifier(max_depth=5, random_state=42))", "Limits the tree to 5 levels of questions so it cannot cram."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Supervised learning learns from examples with answers. The project is classification: it predicts yes or no as a chance.",
            invariant: "Features must be known before the call. Judge the model on rows it has never seen.",
            time: "5 min read",
            space: "ML Mod I to II",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each type of learning to an example.",
              pairs: [
                ["Classification", "Will this customer say yes or no?"],
                ["Regression", "What price will this flat sell for?"],
                ["K-Means clustering", "Sort customers into 4 groups with no answers given"],
                ["PCA", "Squeeze 20 related columns into 2 summary columns"],
              ],
              explain: "Classification and regression learn from answers. K-Means and PCA work without any answer column.",
            },
            {
              type: "truefalse",
              prompt: "`stratify=y` keeps about the same share of yes customers in the 3,616 training rows and the 905 test rows.",
              answer: true,
              explain: "Stratifying keeps the yes rate near 11.5% in both parts. Training has 417 yes and test has 104 yes.",
            },
            {
              type: "mcq",
              prompt: "In the project, which column is the target?",
              options: ["`y`, whether the customer said yes", "`age`, the customer's age", "`balance`, the yearly balance", "`job`, the type of work"],
              answer: "`y`, whether the customer said yes",
              explain: "The target is the answer we predict. Age, balance and job are features, the clues.",
            },
            {
              type: "predict",
              prompt: "The bank wants to call its best customers first. Which model output lets it sort them from most to least likely?",
              options: ["A chance for each customer, from 0% to 100%", "Just a yes or no label for each customer"],
              answer: "A chance for each customer, from 0% to 100%",
              explain: "A chance can be sorted from high to low. A bare yes or no puts hundreds of customers in the same bucket.",
            },
          ],
        },
        {
          id: "s2ml-u1-l2",
          title: "Cleaning data before the model learns",
          subtitle: "Filling gaps, turning words into numbers, and scaling, without leaking test data",
          xp: 25,
          vizId: "mllab",
          vizPreset: "prep",
          fromScratch: {
            conceptTitle: "Wash and chop before you cook",
            zeroPrereqTag: "Preprocessing",
            cards: [
              mkStory(
                "Kavya's society savings form",
                "byte",
                [
                  "Kavya collects a savings form from 6 flats for a group fixed deposit. Five flats wrote ₹2,000, ₹3,000, ₹3,000, ₹4,000 and ₹88,000. Flat 6 left the box blank.",
                  "If she fills the blank with the average, ₹20,000, one rich flat has pulled the guess far too high. The middle value, ₹3,000, is a much fairer guess. The form also asks for each job in words, which a calculator cannot add up.",
                  "Fixing data like this is **preprocessing**: fill gaps fairly, turn words into 0 or 1 columns, and put numbers on one scale. The project's `balance` runs from -3,313 to 71,188, but its middle value is only 444. The UCI file has no empty cells, so the final code has no gap-filling step.",
                ],
                {
                  type: "compare",
                  left: { label: "Average", value: "₹20,000", sub: "One rich flat drags it up" },
                  right: { label: "Median", value: "₹3,000", sub: "The middle value stays fair" },
                  caption: "Use the median for skewed numbers, and one-hot columns for words.",
                }
              ),
              mkSteps(
                "The cleaning rules in the project",
                "nova",
                [
                  "The UCI file has no empty cells, so the final code has no gap-filling step. If gaps ever appeared, the median is the fair fill, like Kavya's ₹3,000.",
                  'The word "unknown" is kept as a real category of its own. It shows up 1,324 times in `contact` and 3,705 times in `poutcome`, and it carries signal.',
                  "`OneHotEncoder` makes one 0 or 1 column per category. Numbering jobs 1, 2, 3 would invent a fake order.",
                  "`StandardScaler` turns each number into its distance from the average, using `(x - mean) / std`. Otherwise `balance`, which runs into the thousands, would drown out `campaign`, usually under 10.",
                  "All of this is fitted on the training rows only. Putting the steps inside one `Pipeline` (the `make_model` function) does that for you.",
                ],
                {
                  prompt: 'Why does the project use `OneHotEncoder(handle_unknown="ignore")`?',
                  options: ["So an unseen category in the app gives all zeros, not a crash", "So scikit-learn deletes rare categories"],
                  answer: "So an unseen category in the app gives all zeros, not a crash",
                  explain: "Someone might type a value in the live app that the model never saw. With ignore, that row gets all zeros and the app keeps working.",
                }
              ),
              mkCode("The cleaning pipeline in train_model.py", "rex", [
                ['NUM_COLS = ["age", "balance", "campaign", "previous", "was_previously_contacted"]', "The 5 number columns. The other 9 clue columns are words."],
                ['("num", StandardScaler(), NUM_COLS)', "Rescales each number to mean 0 and spread 1, learned from the training rows."],
                ['("cat", OneHotEncoder(handle_unknown="ignore"), CAT_COLS)', "Turns the 9 word columns into 44 flag columns, so the model sees 49 numbers."],
                ['return Pipeline([("prep", prep), ("clf", classifier)])', "Chains the cleaning step and the classifier, so every model gets the same cleaning."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Fill gaps with the median or the most common value, one-hot the word columns, and scale the numbers. Do it all inside one `Pipeline`.",
            invariant: "Split first. Then fit every cleaning step on the training rows only.",
            time: "5 min read",
            space: "ML Mod III",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Which line leaks test data into training?",
              lines: [
                "X = df[numeric_cols].copy()",
                "scaler = StandardScaler()",
                "X_scaled = scaler.fit_transform(X)  # learns from all rows",
                "X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2)",
              ],
              bugLine: 2,
              explain: "The scaler learned the mean and spread from every row, test rows included. Split first, or put the scaler inside a `Pipeline`.",
            },
            {
              type: "truefalse",
              prompt: "Coding `month` as jan 1, feb 2, mar 3 is fine for Logistic Regression, because it needs numbers.",
              answer: false,
              explain: "That invents an order, so December looks 12 times bigger than January. One-hot gives each month its own 0 or 1 column.",
            },
            {
              type: "mcq",
              prompt: 'Why does the project save the whole `Pipeline` in `model.pkl` (`joblib.dump(model, "model.pkl")`), not just the classifier?',
              options: [
                "So the app cleans each new customer exactly like the training data",
                "So the model trains faster inside the app",
                "So the test set is no longer needed",
                "So the file can be opened in Excel",
              ],
              answer: "So the app cleans each new customer exactly like the training data",
              explain: "The saved pipeline carries the medians, the scaler numbers and the one-hot columns. Every live customer is cleaned the same way.",
            },
            {
              type: "codeblocks",
              prompt: "Put the leak-free steps in order.",
              tokens: ["Build the cleaning Pipeline", "Drop the leaky columns", "Fit on training rows, then test", "Split 80:20 with stratify"],
              answerTokens: ["Drop the leaky columns", "Split 80:20 with stratify", "Build the cleaning Pipeline", "Fit on training rows, then test"],
              explain: "Remove leaks first, then split. Every step that learns from data is fitted after the split, on training rows only.",
            },
          ],
        },
        {
          id: "s2ml-u1-l3",
          title: "Scoring a model: precision, recall, F1",
          subtitle: "Why accuracy fools you when yes is rare, and what to use instead",
          xp: 25,
          vizId: "mllab",
          vizPreset: "metrics",
          fromScratch: {
            conceptTitle: "Not every right answer counts the same",
            zeroPrereqTag: "Metrics & CV",
            cards: [
              mkStory(
                "Sunil the ticket checker",
                "byte",
                [
                  "Sunil checks tickets in a Mumbai local train coach with 20 passengers. Four of them have no ticket. His lazy colleague just says everyone has one.",
                  "The colleague is right about 16 of the 20 people, so he is 80% accurate. But he catches nobody. Sunil stops 5 people: 3 have no ticket and 2 did have one, and he misses 1.",
                  "Sunil's **precision** is 3 of 5, or 60%: how often a stop was right. His recall is 3 of 4, or 75%: how many ticketless people he caught. In the project, always saying no is 88.51% accurate but catches 0 of 104 buyers.",
                ],
                {
                  type: "compare",
                  left: { label: "Precision", value: "3 of 5 = 60%", sub: "Of the people stopped, how many had no ticket" },
                  right: { label: "Recall", value: "3 of 4 = 75%", sub: "Of the ticketless people, how many were caught" },
                  caption: "Accuracy praised the lazy checker. Precision and recall show who really did the work.",
                }
              ),
              mkSteps(
                "Four boxes and three scores",
                "nova",
                [
                  "A confusion matrix sorts every guess into 4 boxes. TP said yes and was yes, FP said yes but was no, FN said no but was yes, TN said no and was no.",
                  "Precision is `TP / (TP + FP)`. At the 50% cutoff the model picks 30 customers and 16 buy, so precision is `16 / 30 = 53%`.",
                  "Recall is `TP / (TP + FN)`. There were 104 buyers and the model found 16, so recall is `16 / 104 = 15%`.",
                  "F1 blends both: `2 * TP / (2 * TP + FP + FN)`. Here that is `32 / (32 + 14 + 88) = 32 / 134 = 0.2388`.",
                  "5-fold cross-validation cuts the 3,616 training rows into 5 parts, trains on 4 and tests on the fifth, 5 times. The average F1 was 0.2397, give or take 0.0694.",
                ],
                {
                  prompt: "A bank wants to catch as many fraud cases as it can, even if a few honest buyers get an extra SMS check. Which score matters most?",
                  options: ["Recall, because missing a fraud case is worse", "Accuracy, because it counts every right answer"],
                  answer: "Recall, because missing a fraud case is worse",
                  explain: "Recall counts how many real fraud cases were caught. A few false alarms are an acceptable price.",
                }
              ),
              mkCode("The real scores in Case #32", "rex", [
                ["Always say no,0.8851,0.0,0.0,0.0,0.5,0.0,0.0,0.5", "A row of model_scores.csv: 88.51% accurate, yet precision, recall and F1 are all 0."],
                ["Logistic regression,0.8873,0.5333,0.1538,0.2388,0.7367,0.2397,0.0694,0.7234", "Accuracy, precision 53.33%, recall 15.38%, F1 0.2388, ROC AUC 0.7367, then the 5-fold F1 0.2397 ± 0.0694 and 5-fold AUC 0.7234."],
                ["guess = model.predict(X_test)", "Yes or no for each of the 905 test customers, using the usual 50% cut-off."],
                ['cv = cross_validate(model, X_train, y_train, cv=folds, scoring=["f1", "roc_auc"])', "Scores F1 and ROC AUC on each of the 5 folds, using training rows only."],
              ]),
            ],
          },
          keyIdea: {
            summary: "When yes is rare, accuracy can look great while catching nobody. Use precision, recall, F1 and 5-fold cross-validation.",
            invariant: "Precision asks how many picks were right. Recall asks how many yes cases were found.",
            time: "5 min read",
            space: "ML Mod VI",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each score to what it measures.",
              pairs: [
                ["Precision", "Of the customers picked, the share who bought"],
                ["Recall", "Of all real buyers, the share who were picked"],
                ["ROC AUC", "How well buyers are ranked above non-buyers"],
                ["5-fold CV", "The average score over 5 different splits"],
              ],
              explain: "Precision checks the picks, recall checks the buyers, AUC checks the ranking, and CV checks that the score was not luck.",
            },
            {
              type: "truefalse",
              prompt: "A model with 88.51% accuracy must make more money than a model with 72.15% accuracy.",
              answer: false,
              explain: "Always saying no gets 88.51% and earns ₹0. Calling the top 30% gets 72.15% accuracy and earns ₹17,400.",
            },
            {
              type: "mcq",
              prompt: "Logistic Regression has a ROC AUC of 0.7367. What does that mean?",
              options: [
                "It ranks a random buyer above a random non-buyer about 74% of the time",
                "It gives the right answer for 73.67% of customers",
                "It finds 73.67% of all buyers",
                "It runs 74% faster than the decision tree",
              ],
              answer: "It ranks a random buyer above a random non-buyer about 74% of the time",
              explain: "AUC is about ranking pairs. 0.5 is a coin toss and 1.0 is a perfect ranking.",
            },
            {
              type: "fillblank",
              prompt: "905 test customers, 104 buyers. Always saying no gives TP = 0. What is its F1?",
              codeBefore: "const ALWAYS_NO_F1 = ",
              codeAfter: "; // 2*TP / (2*TP + FP + FN) with TP = 0",
              options: ["0.0", "0.885", "0.5", "1.0"],
              answer: "0.0",
              explain: "With TP = 0 the top of the F1 formula is 0, so F1 is 0. F1 sees through the fake high accuracy.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 2: THE REAL DATA & train_model.py ───────────────── */
    {
      id: "s2ml_u2",
      unitNum: 2,
      co: "Unit 2 · UCI & Leakage",
      title: "Unit 2 · The real data and train_model.py",
      subtitle: "4,521 real customers, the call-length leak, and a fair model contest",
      guidebook: {
        overview:
          "The project uses the real UCI Bank Marketing file, `bank.csv`. It holds 4,521 customers from a Portuguese bank's phone campaigns, and 521 of them said yes to a term deposit. Before training, the project leaves out clues that would not exist before a call. Then it tests logistic regression, a decision tree and an always-say-no rule on exactly the same split.",
        keyPoints: [
          "The file has 4,521 rows and 17 columns, split by semicolons, with no empty cells and no repeated rows.",
          "Only 521 customers said yes, which is 11.52%, so 4,000 said no.",
          "`duration`, the call length, is dropped because it is only known after the call ends.",
          "`day` is left out too, and `pdays = -1` becomes a 0 or 1 flag, which leaves 14 clues in all.",
          "The split is 3,616 training rows and 905 test rows, with about 11.5% yes in each.",
          "The case brief talks about a credit card offer, but the real UCI data is about a term deposit.",
        ],
        blueprintLabel: "Cleaning the columns (train_model.py : main)",
        blueprintCode: `raw = pd.read_csv("bank.csv", sep=";")                 # this file uses ; instead of ,
raw["was_previously_contacted"] = (raw["pdays"] != -1).astype(int)   # -1 means never contacted
X = raw[NUM_COLS + CAT_COLS]   # duration and day are left out on purpose
y = (raw["y"] == "yes").astype(int)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42, stratify=y)`,
        comparisonTable: {
          headers: ["Raw column", "What the project does", "Why"],
          rows: [
            ["`duration`, 4 to 3,025 seconds", "Left out of the clue list", "Known only after the call ends, so it is target leakage"],
            ["`pdays`, -1 on 3,705 rows", "Turned into a 0 or 1 flag", "The -1 is a code for never contacted, not a day count"],
            ["`day`, 1 to 31", "Left out of the clue list", "The day of an old call says little about the customer"],
            ["\"unknown\" in `contact` and `poutcome`", "Kept as its own category", "It carries signal: unknown contact converts at 4.6%"],
          ],
        },
        labProblems: [
          "If someone left `duration` in, what would happen to the test score, and to real calls on Monday?",
          "Why is a 0 or 1 flag better than feeding raw `pdays` values from -1 to 871?",
        ],
      },
      lessons: [
        {
          id: "s2ml-u2-l1",
          title: "The real data and the leakage trap",
          subtitle: "Why call length is cheating, and how the project fixes pdays = -1",
          xp: 25,
          vizId: "mllab",
          vizPreset: "leakage",
          fromScratch: {
            conceptTitle: "Never use a clue from the future",
            zeroPrereqTag: "Case #32 Data",
            cards: [
              mkStory(
                "Arjun's perfect cricket predictions",
                "byte",
                [
                  "Arjun tells his hostel friends he can predict every IPL winner. He has called 10 matches in a row, and all 10 were right.",
                  "Then his friends spot his secret. He makes his pick after reading the final score in the next morning's paper. Before the toss, his method has nothing to go on.",
                  "Using a clue that only exists after the result is **target leakage**. In the bank data, `duration` is the length of the sales call: a typical buyer's call lasts 442 seconds, against 167 for others. Nobody knows that before dialling, so the project drops it.",
                ],
                {
                  type: "compare",
                  left: { label: "Left out", value: "duration, day, pdays", sub: "Unknown before the call, or noise" },
                  right: { label: "Kept", value: "14 clues", sub: "All known before the call" },
                  caption: "The model only sees what an agent would know before dialling.",
                }
              ),
              mkSteps(
                "What is inside bank.csv",
                "nova",
                [
                  "The file is real UCI Bank Marketing data from a Portuguese bank's phone campaigns. The offer was a term deposit, which works like a fixed deposit.",
                  "It has 4,521 rows and 17 columns, split by semicolons. Only 521 customers said yes, which is 11.52%.",
                  "The 80:20 split gives 3,616 training rows and 905 test rows. The test part has 104 buyers, which is 11.49%.",
                  "`pdays = -1` is a code meaning never contacted before. It sits on 3,705 rows, or 81.95%, so the project swaps it for a 0 or 1 flag.",
                  'The word "unknown" is kept as a real answer. Customers with an unknown contact channel said yes only 4.6% of the time, against 14.4% on mobile.',
                ],
                {
                  prompt: "Why does the project turn `pdays = -1` into a 0 or 1 flag?",
                  options: ["-1 means never contacted, not one day before zero", "scikit-learn cannot read negative numbers"],
                  answer: "-1 means never contacted, not one day before zero",
                  explain: "Left as a number, -1 would sit right next to 0 and 1 days. The flag says it plainly: contacted before, or not.",
                }
              ),
              mkCode("Loading and cleaning in train_model.py", "rex", [
                ['raw = pd.read_csv("bank.csv", sep=";")', "The UCI file puts semicolons, not commas, between columns."],
                ['raw["was_previously_contacted"] = (raw["pdays"] != -1).astype(int)', "Gives 1 if the bank called this person in an earlier campaign, else 0."],
                ["X = raw[NUM_COLS + CAT_COLS]", "Keeps only the 14 clue columns. The leaky call length and the day of the month are left out on purpose, and raw pdays is replaced by the flag."],
                ['NUM_COLS = ["age", "balance", "campaign", "previous", "was_previously_contacted"]', "The 5 number clues, while the other 9 clues are word columns."],
              ]),
            ],
          },
          keyIdea: {
            summary: "The project leaves out `duration` because it is only known after the call. It also leaves out `day` and swaps `pdays = -1` for a 0 or 1 flag.",
            invariant: "Every clue must be known before the call is made.",
            time: "5 min read",
            space: "Case #32 Data",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Which line sneaks an after-the-call clue into the model?",
              lines: [
                "NUM_COLS = [",
                '    "age", "balance", "campaign", "previous",',
                '    "duration",',
                '    "was_previously_contacted",',
                "]",
              ],
              bugLine: 2,
              explain: "`duration` is the call length. It only exists after the call ends, so it is target leakage.",
            },
            {
              type: "mcq",
              prompt: "Customers with an unknown contact channel said yes 4.6% of the time, against 14.4% on mobile. What should the project do with \"unknown\"?",
              options: ["Keep it as its own category", "Delete those 1,324 rows", "Replace it with cellular", "Replace it with the median"],
              answer: "Keep it as its own category",
              explain: "Unknown carries real signal. Deleting 1,324 rows would also throw away 29% of the data.",
            },
            {
              type: "truefalse",
              prompt: "In `bank.csv`, `pdays = -1` means the customer was called 1 day ago.",
              answer: false,
              explain: "The -1 is a code for never contacted before. That is why the project turns it into a 0 or 1 flag.",
            },
            {
              type: "predict",
              prompt: "What happens if you load `bank.csv` with plain `pd.read_csv(path)` and no `sep`?",
              options: ["All 17 columns get squashed into one column", "It loads fine, because pandas spots the semicolons"],
              answer: "All 17 columns get squashed into one column",
              explain: "The file uses semicolons. The default separator is a comma, so pandas sees one long column.",
            },
          ],
        },
        {
          id: "s2ml-u2-l2",
          title: "A fair contest between three models",
          subtitle: "Same split, same cleaning, same scores: how train_model.py compares models",
          xp: 25,
          vizId: "mllab",
          fromScratch: {
            conceptTitle: "Same pitch, same bowler, fair trial",
            zeroPrereqTag: "Code & Debug",
            cards: [
              mkStory(
                "The opener trials at Shivaji Park",
                "byte",
                [
                  "Coach Desai must pick an opening batsman from two players. Each one faces the same bowler, on the same pitch, for the same 30 balls.",
                  "If one player got a softer bowler, the trial would prove nothing. So the coach also adds a dummy who blocks every ball and never scores. Any real player must beat the dummy.",
                  "This is a **fair comparison**. The project tests Logistic Regression and a decision tree on the same 905 test customers, plus an always-say-no dummy. Logistic Regression ranks best with ROC AUC 0.7367, against 0.6832 for the tree and 0.5 for the dummy.",
                ],
                {
                  type: "boxes",
                  items: ["Always no: AUC 0.50", "LogReg: AUC 0.7367", "Tree depth 5: AUC 0.6832"],
                  highlight: [1],
                  caption: "Logistic Regression wins on test F1, cross-validation F1 and ROC AUC.",
                }
              ),
              mkSteps(
                "How the loop keeps it fair",
                "nova",
                [
                  "Every model sits inside the same `Pipeline` from `make_model`, with the same cleaning steps. So no model gets better-prepared data.",
                  '`cross_validate(..., scoring=["f1", "roc_auc"])` first runs 5-fold cross-validation on the 3,616 training rows. The test rows stay hidden.',
                  "Then `model.fit(X_train, y_train)` trains on all the training rows, and the model is scored once on the 905 test rows.",
                  "`predict_proba(X_test)[:, 1]` takes column 1, the chance of yes. Column 0 is the chance of no.",
                  "`predict(X_test)` gives yes or no at the usual 50% cut-off. For Logistic Regression that marks 30 customers as yes and 16 of them really buy, so precision is 53.3% and recall is 15.4%.",
                ],
                {
                  prompt: "Why does the project take `[:, 1]` from `predict_proba`, not `[:, 0]`?",
                  options: ["Column 1 is the chance of yes", "Column 0 holds the row numbers"],
                  answer: "Column 1 is the chance of yes",
                  explain: "Column 0 is the chance of no. Sorting by it would put the worst leads at the top.",
                }
              ),
              mkCode("The comparison loop in train_model.py", "rex", [
                ["folds = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)", "Cuts the training rows into 5 parts with the same yes rate in each."],
                ['cv = cross_validate(model, X_train, y_train, cv=folds, scoring=["f1", "roc_auc"])', "Scores F1 and ROC AUC on each of the 5 parts, using training rows only."],
                ["prob = model.predict_proba(X_test)[:, 1]", "Gives the chance of yes for each of the 905 test customers."],
                ['evaluate("Always say no", make_model(DummyClassifier()), *split)', "The dummy gets the same pipeline, the same split and the same scores as the real models."],
              ]),
            ],
          },
          keyIdea: {
            summary: "`train_model.py` gives every model the same pipeline, the same split and the same scores. Logistic Regression wins.",
            invariant: "`predict_proba(X)[:, 1]` is the chance of yes. Cross-validation uses training rows only.",
            time: "5 min read",
            space: "train_model.py",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Which line flips the ranking upside down, so AUC falls from 0.7367 to about 0.26?",
              lines: [
                "model.fit(X_train, y_train)",
                "guess = model.predict(X_test)",
                "prob = model.predict_proba(X_test)[:, 0]",
                'auc = roc_auc_score(y_test, prob)',
              ],
              bugLine: 2,
              explain: "Column 0 is the chance of no, so the ranking runs backwards. Use `[:, 1]`, the chance of yes.",
            },
            {
              type: "fillblank",
              prompt: "Fill in the first score the project asks cross-validation for.",
              codeBefore: 'cross_validate(model, X_train, y_train, cv=folds, scoring=["',
              codeAfter: '", "roc_auc"])',
              options: ["f1", "accuracy", "r2", "neg_mean_squared_error"],
              answer: "f1",
              explain: "F1 balances precision and recall. Accuracy would reward always saying no.",
            },
            {
              type: "truefalse",
              prompt: "Passing the whole `Pipeline` into `cross_validate` stops the scaler from seeing the held-out part of each fold.",
              answer: true,
              explain: "scikit-learn refits the cleaning steps on the 4 training parts each time. The fifth part stays unseen.",
            },
            {
              type: "mcq",
              prompt: "Why does a depth-5 decision tree rank customers worse than Logistic Regression (AUC 0.6832 against 0.7367)?",
              options: [
                "It gives only a few different scores, so many customers tie",
                "It cannot predict yes or no at all",
                "It crashed on negative balances",
                "It used the `duration` column",
              ],
              answer: "It gives only a few different scores, so many customers tie",
              explain: "The tree has 19 leaves, and on the 905 test customers it gives only 13 different scores. 554 customers share one score, while Logistic Regression gives all 905 a different one.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 3: ODDS, RANKING & PROFIT ───────────────── */
    {
      id: "s2ml_u3",
      unitNum: 3,
      co: "Unit 3 · LogReg & ROI",
      title: "Unit 3 · Odds, ranking and profit",
      subtitle: "How Logistic Regression scores customers, and why the top 30% earns most",
      guidebook: {
        overview:
          "Logistic Regression adds up points for each clue to get a score called `z`. The sigmoid curve turns `z` into a chance between 0% and 100%. Sorting customers by that chance and calling only the best 30% earns ₹17,400 on the test set.",
        keyPoints: [
          "The score is `z = b0 + w1*x1 + ... + wk*xk`, and the chance of yes is `1 / (1 + e^-z)`.",
          "Every answer has its own weight, so a fair odds ratio compares two answers: `e^(weight A - weight B)`. Last success against failure gives 10.58×, a housing loan against none 0.80×, and unknown contact against mobile 0.37×.",
          "Logistic Regression won on test F1 0.2388, cross-validation F1 0.2397 and ROC AUC 0.7367.",
          "The break-even rate is cost ÷ value = ₹50 ÷ ₹500 = 10%, so any group above 10% yes makes money.",
          "The top 30%, which is 272 calls, finds 62 of 104 buyers and earns ₹17,400, against ₹2,029 for random calls. After the care rules (no defaulters, no 4th call) it is 57 buyers and ₹14,900.",
          "Always saying no is 88.51% accurate but earns ₹0, which is the accuracy trap.",
        ],
        blueprintLabel: "Sigmoid, odds ratio and profit maths",
        blueprintCode: `# worked by hand
z = b0 + w1*x1 + ... + wk*xk      # b0 = -0.5857
p = 1 / (1 + exp(-z))             # likely sample: z = +1.83, p = 86.2%

# from train_model.py : main
w = dict(zip(names, weights))
print("Odds, last success against failure:", round(np.exp(w["poutcome_success"] - w["poutcome_failure"]), 2))
# exp(1.4017 - (-0.9573)) = exp(2.359) = 10.58

# worked by hand: top 30% = D1 + D2 + D3 = 272 calls
buyers  = 33 + 18 + 11            # 62 of 104
revenue = 62 * 500                # ₹31,000
cost    = 272 * 50                # ₹13,600
profit  = revenue - cost          # ₹17,400, ROI 127.9%`,
        comparisonTable: {
          headers: ["Plan on 905 test customers", "Calls", "Buyers found", "Net profit", "Accuracy"],
          rows: [
            ["Always say no", "0", "0 of 104", "₹0", "88.51%"],
            ["Call everybody", "905", "104 of 104", "₹6,750", "11.49%"],
            ["272 people at random", "272", "about 31 of 104", "₹2,029", "not measured"],
            ["Chance 50% or more", "30", "16 of 104", "₹6,500", "88.73%"],
            ["Chance 10% or more", "368", "71 of 104", "₹17,100", "63.5%"],
            ["Model top list (top 30%)", "272", "62 of 104", "₹17,400", "72.15%"],
            ["Top list with care rules", "272", "57 of 104", "₹14,900", "not measured"],
          ],
        },
        labProblems: [
          "Explain 10.58×, 0.80× and 0.37× to a bank manager in one plain sentence each, and say why each one compares two answers.",
          "D4 earns exactly ₹0 and D5 to D10 lose ₹10,650 together. Show the maths for D4.",
        ],
      },
      lessons: [
        {
          id: "s2ml-u3-l1",
          title: "From points to a chance: the sigmoid",
          subtitle: "How Logistic Regression scores a customer, and what an odds ratio means",
          xp: 25,
          vizId: "mllab",
          fromScratch: {
            conceptTitle: "Add up points, then bend them into a chance",
            zeroPrereqTag: "Pillar 2 · LogReg",
            cards: [
              mkStory(
                "Nani's rain guess before the wedding",
                "byte",
                [
                  "Nani in Nagpur must guess if it will rain on her grandson's wedding day. She starts at minus 1 point, because May is usually dry. Dark clouds add 2 points.",
                  "Her total is 1 point, but a point is not a chance. So she uses a curve that bends any total into a chance between 0% and 100%. One point becomes about 73%.",
                  "That curve is the **sigmoid**, and Logistic Regression works the same way. It starts every customer at -0.5857 points and adds points for each clue. The likely-buyer sample in the app totals +1.83 points, which becomes an 86.2% chance. Every answer has its own points, so to compare two answers you subtract them: past success +1.40 against past failure -0.96 is a gap of 2.36, and `e^2.36 = 10.58`.",
                ],
                {
                  type: "boxes",
                  items: ["success vs failure ×10.58", "housing loan vs none ×0.80", "unknown vs mobile ×0.37"],
                  highlight: [0],
                  caption: "Each odds ratio compares two answers: e raised to (weight A minus weight B).",
                }
              ),
              mkSteps(
                "Odds, log-odds and odds ratios",
                "nova",
                [
                  "Odds compare yes to no: `odds = p / (1 - p)`. For the likely-buyer sample, `0.8623 / 0.1377 = 6.26`, so the odds are 6.26 to 1.",
                  "The score `z` is the log of the odds, and `p = 1 / (1 + e^-z)` turns it back into a chance. For z = 1.83, `e^-1.83 = 0.16` and `1 / 1.16 = 0.862`.",
                  "Adding a weight `w` to the log-odds multiplies the odds by `e^w`. But `e^1.4017 = 4.06` for `poutcome_success` is measured against a weight of zero, which no real customer has. The `odds_multiplier` column in `coefficients.csv` shows exactly these single-weight numbers.",
                  "Every category has its own column and weight, so the meaningful number compares two categories: `e^(weight A - weight B)`. Success against failure is `e^(1.4017 - (-0.9573)) = e^2.359 = 10.58`.",
                  "Housing loan against none: `e^(-0.3091 - (-0.0822)) = e^-0.2269 = 0.80`. Unknown contact against mobile: `e^(-0.7843 - 0.2210) = e^-1.0053 = 0.37`.",
                  "Number columns are scaled first, so their ratio is per one standard deviation. For `campaign` that is about 3 more calls, giving `e^-0.1814 = 0.83×`.",
                ],
                {
                  prompt: "The weights are +1.40 for `poutcome_success` and -0.96 for `poutcome_failure`. What is the odds ratio of success against failure?",
                  options: ["`e^(1.40 - (-0.96))`, about 10.6", "`e^1.40`, about 4.06"],
                  answer: "`e^(1.40 - (-0.96))`, about 10.6",
                  explain: "Failure has its own weight, so you subtract it. `e^1.40 = 4.06` only compares success with a weight of zero, not with failure.",
                }
              ),
              mkCode("Odds and chance in app.py and train_model.py", "rex", [
                ["log_odds = model.decision_function(customer)[0]", "The customer's total points, z, which is +1.83 for the likely sample."],
                ["probability = model.predict_proba(customer)[0, 1]", "The sigmoid of z: 86.2% for the likely sample and 1.1% for the unlikely one."],
                ['rows.append({"input": name.split("__")[1], "push": value * weight})', "Each input's points for this customer: its cleaned value times its weight."],
                ['print("Odds, last success against failure:", round(np.exp(w["poutcome_success"] - w["poutcome_failure"]), 2))', "In train_model.py: e to the power (weight A minus weight B). It prints 10.58."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Logistic Regression adds points into `z`, and the sigmoid turns `z` into a chance. The odds ratio of answer A against answer B is `e^(weight A - weight B)`.",
            invariant: "Compare two categories, never one weight alone. A bigger weight for A than for B gives a ratio above 1.",
            time: "5 min read",
            space: "LogReg & Odds",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each comparison to its odds ratio and meaning.",
              pairs: [
                ["Success vs failure last time", "×10.58: past buyers are the best leads"],
                ["Housing loan vs none", "×0.80: the odds fall by about a fifth"],
                ["Unknown contact vs mobile", "×0.37: unknown phone type cuts the odds by almost two thirds"],
                ["campaign", "×0.83 for about 3 extra calls"],
              ],
              explain: "Each ratio is `e^(weight A - weight B)`. Above 1 raises the odds of yes, and below 1 lowers them. For `campaign`, a number column, it is e^weight per standard deviation.",
            },
            {
              type: "predict",
              prompt: "Why does the project compare two answers, `e^(weight A - weight B)`, instead of quoting `e^weight` alone?",
              options: ["Every answer has its own weight, so `e^weight` alone only compares with a weight of zero", "Because scikit-learn cannot work out `e^weight`"],
              answer: "Every answer has its own weight, so `e^weight` alone only compares with a weight of zero",
              explain: "With one-hot columns, `poutcome_failure` has weight -0.96, not 0. The fair question is success against failure, which is 10.58, not 4.06.",
            },
            {
              type: "truefalse",
              prompt: "`e^1.4017 = 4.06` means past success makes the odds 4 times higher than past failure.",
              answer: false,
              explain: "Failure has its own weight, -0.9573. Success against failure is `e^(1.4017 - (-0.9573)) = 10.58`. The 4.06 compares success only with a weight of zero.",
            },
            {
              type: "fillblank",
              prompt: "Fill in the chance for the likely-buyer sample in `app.py`, where z = +1.83.",
              codeBefore: "const LIKELY_SAMPLE_PCT = ",
              codeAfter: "; // 1 / (1 + e^-1.83)",
              options: ["86.2", "1.1", "50.0", "11.5"],
              answer: "86.2",
              explain: "`e^-1.83 = 0.16` and `1 / 1.16 = 0.862`, so the chance is 86.2%. The unlikely sample, z = -4.49, gives 1.1%.",
            },
          ],
        },
        {
          id: "s2ml-u3-l2",
          title: "The accuracy trap and the ₹17,400 plan",
          subtitle: "Why calling the top 30% beats calling everyone, or calling no one",
          xp: 25,
          vizId: "mllab",
          fromScratch: {
            conceptTitle: "Only call where a yes pays for the call",
            zeroPrereqTag: "Gains & ROI",
            cards: [
              mkStory(
                "Neha's tiffin visits",
                "byte",
                [
                  "Neha runs a tiffin service in Pune. Each visit to a flat costs her ₹50 of a delivery boy's time. Each new customer brings her ₹500 of profit.",
                  "So she needs 1 yes in every 10 visits just to break even, since ₹50 ÷ ₹500 = 10%. Visiting every flat wastes money on homes that never order, so she visits the likeliest flats first.",
                  "Stopping where the yes rate falls below the **break-even rate** is the project's plan. It sorts 905 test customers into 10 groups and calls the top 3 groups, which beat 10%. That top 30% finds 62 buyers and earns ₹17,400.",
                ],
                {
                  type: "boxes",
                  items: ["D1: 36.3% yes, +₹11,950", "D2: 20.0% yes, +₹4,500", "D3: 12.1% yes, +₹950", "D4: 10.0% yes, ₹0", "D5 to D10: lose ₹10,650"],
                  highlight: [0, 1, 2],
                  caption: "Stop after D3. D4 only breaks even, and D5 to D10 lose money.",
                }
              ),
              mkSteps(
                "The profit maths, one step at a time",
                "nova",
                [
                  "Break-even rate = cost ÷ value = ₹50 ÷ ₹500 = 10%. A group of calls with less than 10% yes loses money.",
                  "Sort the 905 test customers by their chance of yes, then cut them into 10 groups of about 90. These are deciles, and D1 is the best 10%.",
                  "The top 30% is D1 to D3: 272 calls and `33 + 18 + 11 = 62` buyers. Revenue is `62 × ₹500 = ₹31,000`, and cost is `272 × ₹50 = ₹13,600`.",
                  "Profit is `₹31,000 - ₹13,600 = ₹17,400`. ROI is profit ÷ cost, so `17,400 ÷ 13,600 = 127.9%`.",
                  "Random calls hit the average rate of 11.49%, so 272 calls find about 31.26 buyers. That earns about `₹15,629 - ₹13,600 = ₹2,029`, so the model adds `₹17,400 - ₹2,029 = ₹15,371`.",
                  "Why not call everyone with a chance of 10% or more? That is 368 calls and 71 buyers for ₹17,100: 96 extra calls for ₹300 less. The top 272 is better and fits the ₹13,600 budget.",
                ],
                {
                  prompt: "The manager asks: why not call all 905 customers, to catch the other 42 buyers?",
                  options: ["D5 to D10 are below 10% yes, so they lose ₹10,650", "Calling everyone always earns the most"],
                  answer: "D5 to D10 are below 10% yes, so they lose ₹10,650",
                  explain: "Calling everyone earns ₹6,750. That is ₹10,650 less than stopping after D3.",
                }
              ),
              mkCode("Rows from gains_table.csv and call_plans.csv", "rex", [
                ["10,91,33,36.26,3.16,31.73,11950,11950", "gains_table.csv, D1: 91 calls, 33 buyers, 36.26% yes, lift 3.16, +₹11,950. The best decile converts at more than 3 times the average rate."],
                ["40,90,9,10.0,0.87,68.27,0,17400", "gains_table.csv, D4: 9 × ₹500 = ₹4,500 and 90 × ₹50 = ₹4,500, so D4 exactly breaks even."],
                ["Model top list,272,62.0,17400.0", "call_plans.csv: the top 272 find 62 buyers and earn ₹17,400, even though its accuracy is only 72.15%."],
                ["Chance 50% or more,30,16.0,6500.0", "call_plans.csv: only 30 calls reach 16 buyers. That is 88.73% accurate, but it earns ₹10,900 less."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Sort customers by chance and keep calling while a group beats 10% yes. The top 30% earns ₹17,400, more than calling everyone or no one.",
            invariant: "Call a group only if its yes rate is above cost ÷ value, which is 10%.",
            time: "5 min read",
            space: "10-Decile ROI",
          },
          challenges: [
            {
              type: "fillblank",
              prompt: "How many buyers are in the top 30%?",
              codeBefore: "const TOP30_BUYERS = 33 + 18 + 11; // = ",
              codeAfter: " of 104 buyers",
              options: ["62", "16", "31", "104"],
              answer: "62",
              explain: "33 + 18 + 11 = 62. That is 59.62% of all buyers from only 30% of the calls.",
            },
            {
              type: "mcq",
              prompt: "D4 has 9 buyers in 90 calls. With ₹50 per call and ₹500 per yes, what does D4 earn?",
              options: ["₹0, it exactly breaks even", "₹4,500 profit", "₹4,500 loss", "₹450 profit"],
              answer: "₹0, it exactly breaks even",
              explain: "9 × ₹500 = ₹4,500 and 90 × ₹50 = ₹4,500. Revenue equals cost.",
            },
            {
              type: "truefalse",
              prompt: "Calling only customers above a 50% chance earns more than calling the top 30%.",
              answer: false,
              explain: "The 50% cutoff makes 30 calls and earns ₹6,500. The top 30% earns ₹17,400, which is ₹10,900 more.",
            },
            {
              type: "codeblocks",
              prompt: "Sort these plans from the highest profit to the lowest.",
              tokens: ["Random 30%: ₹2,029", "Always no: ₹0", "Top 30%: ₹17,400", "Call everyone: ₹6,750"],
              answerTokens: ["Top 30%: ₹17,400", "Call everyone: ₹6,750", "Random 30%: ₹2,029", "Always no: ₹0"],
              explain: "Ranking earns the most while spending only 30% of the full calling budget.",
            },
          ],
        },
        {
          id: "s2ml-u3-l3",
          title: "Test it live, and do not spam",
          subtitle: "A 50/50 A/B test, a call cap, consent rules and fairness checks",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "A good model still needs good manners",
            zeroPrereqTag: "Pilot & Governance",
            cards: [
              mkStory(
                "Rohit's new Diwali offer",
                "byte",
                [
                  "Rohit owns a sweet shop in Indore and has a new Diwali offer. Before printing 5,000 leaflets, he tests it for 2 weeks. He sends it to 50 customers picked by his list and to 50 picked at random.",
                  "If his list does not clearly beat the random 50, his list is not helping. He also catches a helper who messaged one customer 6 times, and that customer now ignores the shop.",
                  "This is an **A/B test** with a control group, plus a cap on contacts. The project plans a 50/50 split with at least 174 calls per group, or 584 if the model is only 1.5 times better than random. In the data, people who needed 4 or more calls said yes only 8.9% of the time.",
                ],
                {
                  type: "compare",
                  left: { label: "Arm A, 50%", value: "Model's top scores", sub: "Picked by Logistic Regression" },
                  right: { label: "Arm B, 50%", value: "Random customers", sub: "Picked by chance, same offer, same days" },
                  caption: "Roll out only if arm A wins and the gap is unlikely to be luck (95% confidence), with opt-outs under 0.5% of calls.",
                }
              ),
              mkSteps(
                "The guardrails in train_model.py and the report",
                "nova",
                [
                  "A/B test: split consenting customers at random into two equal arms, before anyone is scored. The model's top scores go to arm A, random people to arm B. `ab_group_size` gives at least 174 calls per arm (22.8% against 11.5%), or 584 if the model is only 1.5 times better.",
                  "The test needs 348 calls, which is ₹17,400. That is ₹3,800 more than one ₹13,600 budget, so spread it over two campaigns. A 90/10 split would need far more calls in total, because a tiny control group needs many calls to show a gap.",
                  "Fatigue cap: `MAX_CALLS = 3`, so nobody gets more than 3 calls in a campaign. Customers called once said yes 13.8% of the time, against 8.9% for 4 or more calls.",
                  "Care rules: `allowed` removes customers in default and anyone past 3 calls, which blocks 203 of the 905 test customers (7 in default, 196 over 3 calls). The top 272 of the rest reach 57 buyers and earn ₹14,900, which is ₹2,500 less than ₹17,400. The report accepts that cost.",
                  "Consent: the public data has no do-not-disturb field, so the bank checks that list before scoring and acts on every opt-out within 24 hours.",
                  "Fairness: `fairness.csv` puts each group's share of the call list next to its share that really said yes. Primary education gets 18.5% of the list but 10.8% say yes, while secondary gets 28.1% and 9.3% say yes. The group is small, so watch it.",
                ],
                {
                  prompt: "Why keep a random group during the A/B test?",
                  options: ["To see if the model really beats random calls this month", "Because the app can only score half of the customers"],
                  answer: "To see if the model really beats random calls this month",
                  explain: "Festivals and interest rates change response rates. A random group in the same weeks shows the model's real effect.",
                }
              ),
              mkCode("Guardrails in app.py and train_model.py", "rex", [
                ['allowed = ranked[(ranked["default"] == "no") & (ranked["campaign"] <= MAX_CALLS)]', "train_model.py: the care rules. Customers in default and calls past the 3rd are removed before the top 272 are taken."],
                ['if row["campaign"] > MAX_CALLS:', "app.py: a call number above 3 gives SKIP, with the reason shown in red."],
                ['if row["default"] == "yes":', "app.py: a customer with credit in default gets SKIP, whatever the score says."],
                ["return math.ceil(((a + b) / (p_model - p_random)) ** 2)", "train_model.py, ab_group_size: the calls needed in each A/B group, 174 here."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Before a full launch, run a 50/50 A/B test with at least 174 calls per group. Cap calls at 3, skip customers in default, respect consent, and check fairness after each campaign.",
            invariant: "Go live only if the model arm wins by more than luck and opt-outs stay under 0.5% of calls.",
            time: "5 min read",
            space: "Governance & A/B",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "What happens to the yes rate in `bank.csv` as calls per customer go up?",
              options: [
                "It falls from 13.8% at 1 call to 7.2% above 5 calls",
                "It rises to about 50%",
                "It stays at 11.5% whatever happens",
                "It doubles after 3 calls",
              ],
              answer: "It falls from 13.8% at 1 call to 7.2% above 5 calls",
              explain: "Extra calls annoy people. Below 10% yes, those calls also lose money.",
            },
            {
              type: "truefalse",
              prompt: "In the A/B test, the model arm clearly wins but opt-outs reach 3.2% of calls. The team should pause and tighten the contact rules.",
              answer: true,
              explain: "Both must hold: the model arm wins by more than luck, and opt-outs and complaints stay below 0.5% of calls. At 3.2%, the second one fails.",
            },
            {
              type: "matchpairs",
              prompt: "Match each guardrail to its rule.",
              pairs: [
                ["Fatigue cap", "At most 3 calls to a person in one campaign"],
                ["Consent", "Check the do-not-disturb list before scoring, act on opt-outs in 24 hours"],
                ["Fairness", "After each campaign, compare who was called with who said yes"],
                ["A/B test", "50/50 random split, at least 174 calls per group"],
              ],
              explain: "These rules turn a good score into a safe and fair campaign.",
            },
            {
              type: "spotbug",
              prompt: "Which line breaks the project's contact rules?",
              lines: [
                "MAX_CALLS = 3",
                'allowed = ranked[(ranked["default"] == "no") & (ranked["campaign"] <= 8)]',
                "target = allowed.head(calls)",
                'target.to_csv("target_list.csv", index=False)',
              ],
              bugLine: 1,
              explain: "The fatigue cap is `MAX_CALLS = 3`, not 8. Customers who needed 4 or more calls said yes only 8.9% of the time, below the 10% break-even.",
            },
          ],
        },
      ],
    },

    /* ───────────────── UNIT 4: THE STREAMLIT APP & THE VIVA ───────────────── */
    {
      id: "s2ml_u4",
      unitNum: 4,
      co: "Unit 4 · App & Viva",
      title: "Unit 4 · The Streamlit app and the viva",
      subtitle: "How app.py works, how the sample buttons work, and the 20-mark defence",
      guidebook: {
        overview:
          "The live demo is worth 5 of the 20 marks. `app.py` is a Streamlit app with 2 tabs that loads the saved model and scores any customer. Know why it never retrains, how the sample buttons work, and the key numbers for the viva.",
        keyPoints: [
          "Streamlit reruns the whole of `app.py`, top to bottom, every time someone moves a slider or clicks a button.",
          "`train_model.py` trains once and saves `model.pkl`, the CSV tables and the charts in `src/`. `app.py` only loads them and scores, so it never retrains.",
          "The sample buttons use `on_click=load_sample`, so the inputs change before the boxes are drawn again.",
          "The form has 13 boxes. The 14th clue, `was_previously_contacted`, is worked out as 1 if earlier calls are above 0.",
          "The decision is SKIP if the chance is below 10%, the call number is above 3, or credit is in default. Otherwise it is TARGET.",
          "The second tab shows the gains table, the gains and lift charts, and a budget slider that starts at ₹13,600.",
        ],
        blueprintLabel: "Samples and the decision in app.py",
        blueprintCode: `# copy one sample customer into the input boxes
def load_sample(sample):
    for key in sample:
        st.session_state[key] = sample[key]

left.button("Sample: likely buyer", on_click=load_sample, args=(LIKELY,))

    reasons = []
    if probability < COST / VALUE:
        reasons.append("the chance is below the 10% break-even")
    if row["campaign"] > MAX_CALLS:
        reasons.append("this would be call number 4 or more (fatigue rule)")
    if row["default"] == "yes":
        reasons.append("the customer has credit in default")`,
        comparisonTable: {
          headers: ["Rubric part, 5 marks each", "What to open", "What to say"],
          rows: [
            ["1. Problem definition", "report.docx, sections 1 and 2", "4,521 rows, 11.5% yes, call length left out, 10% break-even"],
            ["2. Model development", "src/train_model.py and src/model.pkl", "Stratified 80:20 split, one Pipeline, logistic regression, odds 10.58×, 0.80× and 0.37×"],
            ["3. Model evaluation", "src/model_scores.csv, gains_table.csv and call_plans.csv", "F1 0.2388, AUC 0.7367, the 88.51% trap, and ₹17,400 from the top 30%"],
            ["4. Demonstration", "src/app.py, run with streamlit", "2 tabs, the likely 86.2% and unlikely 1.1% samples, and the budget slider"],
          ],
        },
        labProblems: [
          "Why does changing `st.session_state` inside an `on_click` callback work, while changing it after the widget is drawn fails?",
          "`model.pkl` is only about 6 KB. What does it hold besides the classifier's weights?",
        ],
      },
      lessons: [
        {
          id: "s2ml-u4-l1",
          title: "Inside app.py: samples, pushes and tabs",
          subtitle: "Why the app never retrains, and how the two sample buttons work",
          xp: 25,
          vizId: null,
          fromScratch: {
            conceptTitle: "Cook once, serve many times",
            zeroPrereqTag: "Code & Debug",
            cards: [
              mkStory(
                "Sharma ji's dal pot",
                "byte",
                [
                  "Sharma ji runs a busy dhaba on the highway. At first he cooked a fresh pot of dal for every single order. Each pot took 20 minutes, and hungry customers walked out.",
                  "Now he cooks one big pot in the morning and keeps it warm. Each order is just a ladle from that pot, ready in seconds.",
                  "Cooking once and serving many times is how the project is built. `train_model.py` trains the model once and saves it as `model.pkl`, which is only about 6 KB. Streamlit reruns all of `app.py` on every click, but each rerun only loads that saved file and scores one customer.",
                ],
                {
                  type: "compare",
                  left: { label: "train_model.py", value: "Trains once", sub: "Saves model.pkl, the tables and the charts" },
                  right: { label: "app.py", value: "Only scores", sub: "Loads model.pkl and never retrains" },
                  caption: "Run train_model.py first, then the app. The app needs model.pkl, ranked_customers.csv and gains_table.csv.",
                }
              ),
              mkSteps(
                "The 2 tabs of app.py",
                "nova",
                [
                  "To run it, go to the project folder and run `.venv/bin/python src/train_model.py`, then `.venv/bin/streamlit run src/app.py --server.showEmailPrompt false --browser.gatherUsageStats false`. The app opens at `http://localhost:8501`.",
                  "Tab 1, \"Score a customer\", has 13 input boxes and two sample buttons. The 14th clue, `was_previously_contacted`, is worked out from the earlier-calls box.",
                  "It shows four numbers: the chance of yes, the odds, the log-odds and the decision. The likely sample gives 86.2%, 6.26 : 1, 1.83 and TARGET. The unlikely sample gives 1.1% and SKIP.",
                  "SKIP has three possible reasons: the chance is below the 10% break-even, this would be call number 4 or more, or the customer has credit in default.",
                  "Below that, \"What pushed this score\" lists each input's push. Starting value -0.586 plus all the pushes equals the log-odds.",
                  "Tab 2, \"Gains table and budget\", shows the gains table, the gains chart and the lift chart. The budget slider starts at ₹13,600: 272 of 905 calls, 62 of 104 buyers, ₹17,400 with the model against ₹2,029 at random.",
                ],
                {
                  prompt: 'What happens if you set `st.session_state["age"] = 36` after the age box with `key="age"` is drawn?',
                  options: ["Streamlit raises an error (StreamlitWidgetAlreadyInstantiatedError)", "Streamlit quietly turns it into text"],
                  answer: "Streamlit raises an error (StreamlitWidgetAlreadyInstantiatedError)",
                  explain: "A widget's value can only change before the widget is drawn. That is why the sample buttons use an `on_click` callback.",
                }
              ),
              mkCode("Real lines from app.py", "rex", [
                ['model = joblib.load("model.pkl")', "Loads the saved pipeline that train_model.py made. The app never retrains."],
                ['left.button("Sample: likely buyer", on_click=load_sample, args=(LIKELY,))', "The callback fills the input boxes before the page is drawn again."],
                ['row["was_previously_contacted"] = 1 if row["previous"] > 0 else 0', "Works out the 14th clue from the earlier-calls box."],
                ['m4.metric("Decision", "SKIP" if reasons else "TARGET")', "Shows SKIP if any of the three reasons applies, else TARGET."],
                ['budget = st.slider("Campaign budget (₹)", 0, len(ranked) * COST, BUDGET, step=COST)', "The budget slider on tab 2. It starts at BUDGET, ₹13,600."],
              ]),
            ],
          },
          keyIdea: {
            summary: "`train_model.py` trains once and saves `model.pkl`, so `app.py` only loads it and scores. The sample buttons change the inputs safely through an `on_click` callback.",
            invariant: "Change a widget's value only in a callback or before the widget is drawn.",
            time: "5 min read",
            space: "Streamlit app.py",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Which line makes the budget slider show the wrong profit for the model?",
              lines: [
                "calls = budget // COST",
                'buyers = ranked["bought"].head(calls).sum()',
                'random_buyers = calls * ranked["bought"].mean()',
                'm3.metric("Profit using the model", f"₹{random_buyers * VALUE - calls * COST:,.0f}")',
              ],
              bugLine: 3,
              explain: "The model's profit must use `buyers`, the real buyers found in the top of the ranked list. With `random_buyers`, ₹17,400 would show as ₹2,029.",
            },
            {
              type: "mcq",
              prompt: "How does `score_pushes()` work out each input's effect?",
              options: [
                "It cleans the row, then multiplies each value by its weight",
                "It asks an online chatbot",
                "It retrains a tree on every click",
                "It picks random numbers based on age",
              ],
              answer: "It cleans the row, then multiplies each value by its weight",
              explain: "Each input's push is its cleaned value times its weight. Add them all to the starting value, the intercept -0.586, and you get the log-odds exactly.",
            },
            {
              type: "truefalse",
              prompt: "On the first run, `app.py` fills the boxes with the likely sample, which shows 86.2%, odds 6.26 : 1, log-odds 1.83 and TARGET.",
              answer: true,
              explain: "`load_sample(LIKELY)` runs when `age` is not yet in `st.session_state`. The unlikely sample shows 1.1%, log-odds -4.49 and SKIP.",
            },
            {
              type: "predict",
              prompt: "Why does `app.py` load `model.pkl` instead of training the model again on each click?",
              options: ["Training happens once in train_model.py, so the app only needs to score one customer", "Because scikit-learn cannot train inside Streamlit"],
              answer: "Training happens once in train_model.py, so the app only needs to score one customer",
              explain: "Streamlit reruns the whole script on every click. Loading a saved 6 KB pipeline is quick, and retraining each time would be wasted work.",
            },
          ],
        },
        {
          id: "s2ml-u4-boss",
          title: "Boss check: the 20-mark viva",
          subtitle: "Defend the model choice, the accuracy trap, break-even and the leak",
          kind: "boss",
          xp: 50,
          vizId: "mllab",
          fromScratch: null,
          keyIdea: {
            summary: "Cover all 4 rubric parts: clean data with no leaks, a Logistic Regression pipeline, profit-based scoring, and a working app.",
            invariant: "Business sense, honest data and a working demo.",
            time: "6 min check",
            space: "20 Marks Ready",
          },
          challenges: [
            {
              type: "mcq",
              prompt: "The examiner asks how 72.15% accuracy can beat 88.51%. What is the best answer?",
              options: [
                "Always-no finds 0 buyers, while the top 30% finds 62 and earns ₹17,400",
                "72.15 is a bigger number than 88.51",
                "scikit-learn works out accuracy backwards",
                "Always-no removes half of the test rows",
              ],
              answer: "Always-no finds 0 buyers, while the top 30% finds 62 and earns ₹17,400",
              explain: "Accuracy counts the easy no answers. Profit counts the buyers found.",
            },
            {
              type: "fillblank",
              prompt: "Fill in Logistic Regression's ROC AUC on the 905 test customers.",
              codeBefore: "const LOGREG_TEST_AUC = ",
              codeAfter: "; // decision tree 0.6832",
              options: ["0.7367", "0.5000", "0.8851", "0.2388"],
              answer: "0.7367",
              explain: "0.7367 is the AUC. 0.2388 is its F1, and 0.8851 is the accuracy of always saying no.",
            },
            {
              type: "truefalse",
              prompt: "Adding `duration` to the app's form would be a leakage bug.",
              answer: true,
              explain: "Nobody knows the call length before dialling. Every box in the app, and the contacted-before flag worked out from them, is known before the call.",
            },
            {
              type: "matchpairs",
              prompt: "Match each fact to its number.",
              pairs: [
                ["Dataset size", "4,521 rows, and 521 said yes"],
                ["Last success against failure", "Odds ×10.58"],
                ["Top 30% against random", "₹17,400 against ₹2,029"],
                ["Break-even rate", "10%, from ₹50 ÷ ₹500"],
              ],
              explain: "These numbers come straight from the `train_model.py` output, `gains_table.csv` and `call_plans.csv`.",
            },
          ],
        },
      ],
    },
  ],
};

export const S2_ML_QUIZ = [
  { q: "Why does the project drop the duration column?", o: ["It is only known after the call ends, so it leaks the answer", "It has too many empty cells", "It is stored as text, not numbers", "It has the same value on every row"], c: "A" },
  { q: "What does pdays = -1 mean in bank.csv?", o: ["The customer was called yesterday", "The customer was never contacted before", "The row has a typing error", "The customer said no last time"], c: "B" },
  { q: "How many clue columns does the final model use?", o: ["17, every raw column", "16, every column except y", "14: 5 number columns and 9 word columns", "3: age, job and balance"], c: "C" },
  { q: "Why use one-hot encoding for job instead of numbering jobs 1, 2, 3?", o: ["Numbers take more memory", "One-hot deletes rare jobs", "Numbering is slower to train", "Numbering invents a fake order between jobs"], c: "D" },
  { q: "Why must the scaler be fitted on the training rows only?", o: ["Otherwise the test rows leak into training", "The test rows have different column names", "The scaler cannot handle 905 rows", "It makes F1 drop to zero"], c: "A" },
  { q: "Which model won on test F1, cross-validation F1 and ROC AUC?", o: ["Always say no", "Logistic Regression", "A neural network", "Decision tree with depth 5"], c: "B" },
  { q: "What turns the score z into a chance between 0% and 100%?", o: ["The median", "One-hot encoding", "The sigmoid, 1 / (1 + e^-z)", "The confusion matrix"], c: "C" },
  { q: "poutcome_success has weight +1.4017 and poutcome_failure has -0.9573. What is the odds ratio of last success against last failure?", o: ["4.06, which is e^1.4017", "1.40, the weight itself", "0.38, which is e^-0.9573", "10.58, which is e^(1.4017 - (-0.9573))"], c: "D" },
  { q: "A housing loan against no housing loan has an odds ratio of 0.80. What does that mean?", o: ["With a housing loan, the odds of yes are about a fifth lower, everything else equal", "80% of housing loan customers said yes", "The flag adds 0.80 percentage points", "It is a leakage column"], c: "A" },
  { q: "How often did customers with an unknown contact channel say yes?", o: ["14.4% of the time", "4.6% of the time", "11.5% of the time", "64.3% of the time"], c: "B" },
  { q: "Why is always predicting no called the accuracy trap?", o: ["Its accuracy is above 100%", "It finds every buyer", "It is 88.51% accurate but finds 0 buyers and earns ₹0", "It only calls the best decile"], c: "C" },
  { q: "With ₹50 per call and ₹500 per yes, what is the break-even rate?", o: ["50%", "25%", "1%", "10%"], c: "D" },
  { q: "What does the model do at the default 50% cutoff?", o: ["It calls 30 people and finds only 16 of 104 buyers", "It calls all 905 customers", "It finds 62 of 104 buyers", "It calls nobody at all"], c: "A" },
  { q: "What does calling the top 30%, which is 272 calls, earn on the test set?", o: ["₹2,029 profit", "₹17,400 profit from 62 buyers", "₹6,750 profit from 104 buyers", "₹0 profit"], c: "B" },
  { q: "What happens if the bank calls all 905 test customers?", o: ["Profit rises to ₹50,000", "Profit stays at ₹17,400", "Profit falls to ₹6,750, because D5 to D10 lose ₹10,650", "The calls become free"], c: "C" },
  { q: "Why did the depth-5 decision tree rank customers worse than Logistic Regression?", o: ["It cannot use number columns", "It used the duration column", "It only outputs -1 or +1", "It gives only a few distinct scores, so many customers tie"], c: "D" },
  { q: "What do the two sample buttons in app.py show?", o: ["Likely buyer: 86.2%, TARGET. Unlikely buyer: 1.1%, SKIP", "Likely buyer: 51%. Unlikely buyer: 49%", "Likely buyer: 10%. Unlikely buyer: 90%", "Both show 11.5%"], c: "A" },
  { q: "Why does app.py load model.pkl instead of training a model on every click?", o: ["It retrains the model on every click", "train_model.py trains once and saves the pipeline, so the app only scores a customer", "It deletes old CSV files", "Streamlit cannot train models"], c: "B" },
  { q: "In bank.csv, how does the yes rate change as calls per customer rise?", o: ["It rises to 50%", "It never changes", "It falls from 13.8% at 1 call to 7.2% above 5 calls", "It doubles after 3 calls"], c: "C" },
  { q: "How does the report plan the A/B test?", o: ["A 90/10 split with a tiny control group", "A 50/50 split with exactly 10 calls per group", "No split: call everyone twice", "A 50/50 random split with at least 174 calls per group (584 if the model is only 1.5 times better)"], c: "D" },
];

export const S2_ML_MODULE_CARDS = [
  ["S2ML · Unit 1 Basics", "Supervised vs unsupervised vs reinforcement learning?", "Supervised learns from examples with answers. Unsupervised finds groups with no answers. Reinforcement learns from rewards and penalties."],
  ["S2ML · Unit 1 Basics", "Mean or median to fill a gap in a skewed column?", "The median. One huge value drags the mean up, but the middle value stays fair."],
  ["S2ML · Unit 1 Basics", "One-hot vs ordinal encoding?", "One-hot gives each category its own 0 or 1 column. Ordinal numbers suit only categories with a real order, like low, medium and high."],
  ["S2ML · Unit 1 Basics", "Precision vs recall?", "Precision: of the people you picked, how many were yes. Recall: of all the yes people, how many you picked."],
  ["S2ML · Unit 1 Basics", "What does 5-fold cross-validation do?", "It trains on 4 parts and tests on the fifth, 5 times over, then averages. The project's F1 was 0.2397 ± 0.0694."],
  ["S2ML · Unit 1 Basics", "Bagging vs boosting?", "Bagging trains many trees side by side and averages them, which cuts variance. Boosting trains them one after another, each fixing the last one's mistakes, which cuts bias."],
  ["S2ML · Unit 1 Basics", "Overfitting vs underfitting?", "Overfitting memorises the training rows and fails on new ones. Underfitting is too simple and does badly on both."],
  ["S2ML · Unit 2 UCI Data", "Key facts about bank.csv?", "4,521 rows and 17 columns, split by semicolons, with no empty cells. 521 said yes, which is 11.52%."],
  ["S2ML · Unit 2 UCI Data", "Which columns were dropped, and why?", "duration, because it is only known after the call. day, because it is noise. Raw pdays, because it became a 0 or 1 flag."],
  ["S2ML · Unit 2 UCI Data", "Why take column 1 of predict_proba?", "Column 1 is the chance of yes. Column 0 is the chance of no, and would rank the worst leads first."],
  ["S2ML · Unit 3 LogReg", "Logistic Regression vs the decision tree in the project?", "Logistic Regression won: F1 0.2388, CV F1 0.2397 and AUC 0.7367, against 0.1714, 0.2194 and 0.6832 for the tree. It also gives smooth scores and readable odds ratios."],
  ["S2ML · Unit 3 LogReg", "The three odds ratios the project explains?", "Last success against failure 10.58×, housing loan against none 0.80×, unknown contact against mobile 0.37×. Each one is e raised to (weight A minus weight B), because every category has its own weight. Quoting e^weight alone (4.06 for poutcome_success) only compares with a weight of zero, not with failure."],
  ["S2ML · Unit 3 LogReg", "The two sample buttons in app.py?", "Likely buyer: z = +1.83, a chance of 86.2%, TARGET. Unlikely buyer: z = -4.49, a chance of 1.1%, SKIP."],
  ["S2ML · Unit 3 Gains", "Why is always predicting no a trap?", "It is 88.51% accurate but finds 0 buyers and earns ₹0. The top 30% list is only 72.15% accurate but earns ₹17,400."],
  ["S2ML · Unit 3 Gains", "How do you work out the break-even rate?", "Cost per call ÷ value per yes = ₹50 ÷ ₹500 = 10%. D4 sits exactly on it, with 9 buyers in 90 calls."],
  ["S2ML · Unit 3 Gains", "Top 30% vs random 30% vs calling everyone?", "Top 30%: 62 of 104 buyers and ₹17,400. Random 30%: ₹2,029. Calling everyone: ₹6,750."],
  ["S2ML · Unit 3 Gains", "Why stop calling after D3?", "D4 only breaks even at 10%. D5 to D10 are below 10% and lose ₹10,650 together."],
  ["S2ML · Unit 3 Pilot", "How big is the A/B test, and why 50/50?", "At least 174 calls per group (584 if the model is only 1.5 times better than random), so 348 calls and ₹17,400 in all. A 90/10 split needs far more calls in total."],
  ["S2ML · Unit 3 Pilot", "The guardrails?", "Fatigue: at most 3 calls. Care rules: no customers in default, which with the call cap removes 203 of 905 and leaves 57 buyers and ₹14,900. Consent: check the do-not-disturb list and honour opt-outs in 24 hours. Fairness: compare who was called with who said yes."],
  ["S2ML · Unit 4 App", "Why does app.py never retrain?", "train_model.py trains once and saves model.pkl. app.py loads that file and only scores a customer, even though Streamlit reruns the whole script on every click."],
];

export const S2_ML_MIXED_BLITZ = {
  id: "s2_ml-blitz",
  title: "ML · Campaign #32 viva blitz",
  subtitle: "A mixed check on leakage, pipelines, odds, profit and the app",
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
