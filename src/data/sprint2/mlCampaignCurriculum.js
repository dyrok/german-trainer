/**
 * Sem 3 Sprint 2 · ML Fundamentals · Campaign Response Predictor (Case Study #32)
 * Plain-English rewrite: every lesson opens with an everyday Indian story (acted out by
 * StoryAnimS2Ml.jsx), then plain steps, then real lines from the project.
 *
 * Source: /Users/ns/code/final-sem3-sprint2/ml-campaign-response/
 * Every number was re-checked by re-running train_model.py and app.py (AppTest) from a
 * scratch copy: 4,521 rows, 521 yes, 3,616 / 905 split, LogReg F1 0.2388, AUC 0.7367,
 * CV F1 0.2397 ± 0.0694, top 30% = 62 of 104 buyers = ₹17,400 profit.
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
          "Machine learning means a computer learns a pattern from past examples, instead of following rules you typed. Before it can learn, the data must be cleaned: gaps filled, words turned into numbers, and numbers put on one scale. Then we judge the model on rows it has never seen.",
        keyPoints: [
          "Supervised learning learns from examples that come with the answer, like old exam papers with an answer key.",
          "Classification predicts a group such as yes or no, while regression predicts a number such as a price.",
          "Unsupervised learning has no answers, so it finds groups on its own, like K-Means sorting shoppers into types.",
          "One-hot encoding turns a word column like `job` into separate 0 or 1 columns, so no fake order sneaks in.",
          "The scaler and imputer learn from training rows only, inside a `Pipeline`, so test rows never leak in.",
          "Accuracy can fool you when yes is rare, so we also check precision, recall, F1 and 5-fold cross-validation.",
        ],
        blueprintLabel: "The project's cleaning pipeline (train_model.py)",
        blueprintCode: `numeric_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler()),
])
categorical_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore")),
])
preprocessor = ColumnTransformer(transformers=[
    ("num", numeric_transformer, numeric_features),
    ("cat", categorical_transformer, categorical_features),
])`,
        comparisonTable: {
          headers: ["Topic", "Beginner mistake", "Right way"],
          rows: [
            ["Word columns like `job`", "Number them: admin 1, blue-collar 2, retired 3", "One-hot: a separate 0 or 1 column for each job"],
            ["When to fit the scaler", "On all rows, before the split", "Inside a `Pipeline`, on training rows only"],
            ["Filling a gap in a skewed column", "Use the mean, which one huge value drags up", "Use the median, the middle value"],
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
                ["X = df[numeric_features + categorical_features].copy()", "The clue table: 4,521 customers and 14 clue columns."],
                ['y = df["y"].map({"yes": 1, "no": 0}).astype(int)', "The answer column: yes becomes 1 and no becomes 0."],
                ["train_test_split(X, y, test_size=0.20, random_state=42, stratify=y)", "Hides 20% of the customers, 905 of them, as an unseen test."],
                ["DecisionTreeClassifier(max_depth=5, random_state=42)", "Limits the tree to 5 levels of questions so it cannot cram."],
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
                  "Fixing data like this is **preprocessing**: fill gaps with the median, and turn words into 0 or 1 columns. The project's `balance` runs from -3,313 to 71,188, but its middle value is only 444.",
                ],
                {
                  type: "compare",
                  left: { label: "Average", value: "₹20,000", sub: "One rich flat drags it up" },
                  right: { label: "Median", value: "₹3,000", sub: "The middle value stays fair" },
                  caption: "Use the median for skewed numbers, and one-hot columns for words.",
                }
              ),
              mkSteps(
                "Four cleaning rules in the project",
                "nova",
                [
                  'Gaps in numbers are filled with the median, using `SimpleImputer(strategy="median")`. The UCI file has no empty cells, so this is a safety net for new data.',
                  'Gaps in word columns are filled with the most common value. The word "unknown" is kept as a real category of its own.',
                  "`OneHotEncoder` makes one 0 or 1 column per category. Numbering jobs 1, 2, 3 would invent a fake order.",
                  "`StandardScaler` turns each number into its distance from the average, using `(x - mean) / std`. Otherwise `balance`, which runs into the thousands, would drown out `campaign`, usually under 10.",
                  "All of this is fitted on the training rows only. Putting the steps inside one `Pipeline` does that for you.",
                ],
                {
                  prompt: 'Why does the project use `OneHotEncoder(handle_unknown="ignore")`?',
                  options: ["So an unseen category in the app gives all zeros, not a crash", "So scikit-learn deletes rare categories"],
                  answer: "So an unseen category in the app gives all zeros, not a crash",
                  explain: "Someone might type a value in the live app that the model never saw. With ignore, that row gets all zeros and the app keeps working.",
                }
              ),
              mkCode("The cleaning pipeline in train_model.py", "rex", [
                ['SimpleImputer(strategy="median")', "Fills a missing number with the middle value of the training rows."],
                ["StandardScaler()", "Rescales each number to mean 0 and spread 1, learned from the training rows."],
                ['OneHotEncoder(handle_unknown="ignore")', "Turns the 9 word columns into 44 flag columns, so the model sees 49 numbers."],
                ['ColumnTransformer(transformers=[("num", ...), ("cat", ...)])', "Sends number columns and word columns down their own cleaning steps."],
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
              prompt: "Why does the project save the whole `Pipeline` in `campaign_model.pkl`, not just the model?",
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
                ["Always Predict No: TN=801, FP=0, FN=104, TP=0", "Right 801 times out of 905, which is 88.51% accuracy, yet F1 is 0."],
                ["Logistic Regression at 0.50: TN=787, FP=14, FN=88, TP=16", "Precision 53.33%, recall 15.38%, and F1 0.2388."],
                ["F1 = 2 * P * R / (P + R)", "The usual F1 formula, which is high only when precision and recall are both high."],
                ['cross_val_score(model_pipeline, X_train, y_train, cv=cv_splitter, scoring="f1")', "Gives Logistic Regression a 5-fold F1 of 0.2397 ± 0.0694."],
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
          "The project uses the real UCI Bank Marketing file, `bank.csv`. It holds 4,521 customers from a Portuguese bank's phone campaigns, and 521 of them said yes to a term deposit. Before training, the project removes clues that would not exist before a call. Then it tests three models on exactly the same split.",
        keyPoints: [
          "The file has 4,521 rows and 17 columns, split by semicolons, with no empty cells and no repeated rows.",
          "Only 521 customers said yes, which is 11.52%, so 4,000 said no.",
          "`duration`, the call length, is dropped because it is only known after the call ends.",
          "`day` is dropped too, and `pdays = -1` becomes a 0 or 1 flag, which leaves 14 clues in all.",
          "The split is 3,616 training rows and 905 test rows, with about 11.5% yes in each.",
          "The case brief talks about a credit card offer, but the real UCI data is about a term deposit.",
        ],
        blueprintLabel: "Cleaning the columns (train_model.py)",
        blueprintCode: `raw_df = pd.read_csv(DATA_PATH, sep=";")    # 4,521 rows x 17 columns

# pdays = -1 means "never contacted before" (3,705 rows)
df["was_previously_contacted"] = (df["pdays"] != -1).astype(int)

# duration = leakage, day = noise, pdays = replaced by the flag
df = df.drop(columns=["duration", "day", "pdays"])

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.20, random_state=42, stratify=y)    # 3,616 / 905`,
        comparisonTable: {
          headers: ["Raw column", "What the project does", "Why"],
          rows: [
            ["`duration`, 4 to 3,025 seconds", "Dropped", "Known only after the call ends, so it is target leakage"],
            ["`pdays`, -1 on 3,705 rows", "Turned into a 0 or 1 flag", "The -1 is a code for never contacted, not a day count"],
            ["`day`, 1 to 31", "Dropped", "The day of an old call says little about the customer"],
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
                  left: { label: "Dropped", value: "duration, day, pdays", sub: "Unknown before the call, or noise" },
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
                ['raw_df = pd.read_csv(DATA_PATH, sep=";")', "The UCI file puts semicolons, not commas, between columns."],
                ['df["was_previously_contacted"] = (df["pdays"] != -1).astype(int)', "Gives 1 if the bank called this person in an earlier campaign, else 0."],
                ['df = df.drop(columns=["duration", "day", "pdays"])', "Removes the leaky call length, the day of the month, and raw pdays."],
                ['numeric_features = ["age", "balance", "campaign", "previous", "was_previously_contacted"]', "The 5 number clues, while the other 9 clues are word columns."],
              ]),
            ],
          },
          keyIdea: {
            summary: "The project drops `duration` because it is only known after the call. It also drops `day` and swaps `pdays = -1` for a 0 or 1 flag.",
            invariant: "Every clue must be known before the call is made.",
            time: "5 min read",
            space: "Case #32 Data",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Which line sneaks an after-the-call clue into the model?",
              lines: [
                "numeric_features = [",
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
                  "Coach Desai must pick an opening batsman from three players. Each one faces the same bowler, on the same pitch, for the same 30 balls.",
                  "If one player got a softer bowler, the trial would prove nothing. So the coach also adds a dummy who blocks every ball and never scores. Any real player must beat the dummy.",
                  "This is a **fair comparison**. The project tests Logistic Regression, KNN and a decision tree on the same 905 test customers, plus an always-no dummy. Logistic Regression ranks best with ROC AUC 0.7367, against 0.6840 for KNN and 0.6832 for the tree.",
                ],
                {
                  type: "boxes",
                  items: ["Always no: AUC 0.50", "LogReg: AUC 0.7367", "KNN k=11: AUC 0.6840", "Tree depth 5: AUC 0.6832"],
                  highlight: [1],
                  caption: "Logistic Regression wins on test F1, cross-validation F1 and ROC AUC.",
                }
              ),
              mkSteps(
                "How the loop keeps it fair",
                "nova",
                [
                  "Every model sits inside the same `Pipeline`, with the same cleaning steps. So no model gets better-prepared data.",
                  '`cross_val_score(..., scoring="f1")` first runs 5-fold cross-validation on the 3,616 training rows. The test rows stay hidden.',
                  "Then each model is fitted on all the training rows and scored once on the 905 test rows.",
                  "`predict_proba(X_test)[:, 1]` takes column 1, the chance of yes. Column 0 is the chance of no.",
                  "`confusion_matrix(...).ravel()` unpacks the 4 boxes in the order TN, FP, FN, TP. For Logistic Regression that is 787, 14, 88 and 16.",
                ],
                {
                  prompt: "Why does the project take `[:, 1]` from `predict_proba`, not `[:, 0]`?",
                  options: ["Column 1 is the chance of yes", "Column 0 holds the row numbers"],
                  answer: "Column 1 is the chance of yes",
                  explain: "Column 0 is the chance of no. Sorting by it would put the worst leads at the top.",
                }
              ),
              mkCode("The comparison loop in train_model.py", "rex", [
                ["cv_splitter = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)", "Cuts the training rows into 5 parts with the same yes rate in each."],
                ['cv_f1_scores = cross_val_score(model_pipeline, X_train, y_train, cv=cv_splitter, scoring="f1")', "Scores F1 on each of the 5 parts, using training rows only."],
                ["y_prob_test = model_pipeline.predict_proba(X_test)[:, 1]", "Gives the chance of yes for each of the 905 test customers."],
                ["tn, fp, fn, tp = confusion_matrix(y_test, y_pred_test).ravel()", "For Logistic Regression at the 50% cutoff this gives 787, 14, 88 and 16."],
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
                "model_pipeline.fit(X_train, y_train)",
                "y_pred_test = model_pipeline.predict(X_test)",
                "y_prob_test = model_pipeline.predict_proba(X_test)[:, 0]",
                "auc = roc_auc_score(y_test, y_prob_test)",
              ],
              bugLine: 2,
              explain: "Column 0 is the chance of no, so the ranking runs backwards. Use `[:, 1]`, the chance of yes.",
            },
            {
              type: "fillblank",
              prompt: "Fill in the score the project uses inside cross-validation.",
              codeBefore: 'cross_val_score(model_pipeline, X_train, y_train, cv=cv_splitter, scoring="',
              codeAfter: '")',
              options: ["f1", "accuracy", "r2", "neg_mean_squared_error"],
              answer: "f1",
              explain: "F1 balances precision and recall. Accuracy would reward always saying no.",
            },
            {
              type: "truefalse",
              prompt: "Passing the whole `Pipeline` into `cross_val_score` stops the scaler from seeing the held-out part of each fold.",
              answer: true,
              explain: "scikit-learn refits the cleaning steps on the 4 training parts each time. The fifth part stays unseen.",
            },
            {
              type: "mcq",
              prompt: "Why did KNN with k = 11 rank customers worse than Logistic Regression?",
              options: [
                "It can only give 12 different scores, so many customers tie",
                "It cannot predict yes or no at all",
                "It crashed on negative balances",
                "It used the `duration` column",
              ],
              answer: "It can only give 12 different scores, so many customers tie",
              explain: "With 11 neighbours the score is 0 of 11, 1 of 11, and so on. On the test set, 359 customers tied at 0%.",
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
          "Each odds ratio is `e^coef`: `poutcome_success` gives 4.06×, `housing_yes` 0.73× and `contact_unknown` 0.46×.",
          "Logistic Regression won on test F1 0.2388, cross-validation F1 0.2397 and ROC AUC 0.7367.",
          "The break-even rate is cost ÷ value = ₹50 ÷ ₹500 = 10%, so any group above 10% yes makes money.",
          "The top 30%, which is 272 calls, finds 62 of 104 buyers and earns ₹17,400, against ₹2,029 for random calls.",
          "Always saying no is 88.51% accurate but earns ₹0, which is the accuracy trap.",
        ],
        blueprintLabel: "Sigmoid, odds and profit maths",
        blueprintCode: `z = b0 + w1*x1 + ... + wk*xk      # b0 = -0.5857
p = 1 / (1 + exp(-z))             # High preset: z = +1.83, p = 86.2%
odds_ratio = exp(coef)            # exp(1.4017) = 4.06

# Top 30% = D1 + D2 + D3 = 272 calls
buyers  = 33 + 18 + 11            # 62 of 104
revenue = 62 * 500                # ₹31,000
cost    = 272 * 50                # ₹13,600
profit  = revenue - cost          # ₹17,400, ROI 127.9%`,
        comparisonTable: {
          headers: ["Plan on 905 test customers", "Calls", "Buyers found", "Net profit", "Accuracy"],
          rows: [
            ["Always say no", "0", "0 of 104", "₹0", "88.51%"],
            ["Model at 50% cutoff", "30", "16 of 104", "₹6,500", "88.73%"],
            ["Random 30%", "272", "about 31 of 104", "₹2,029", "not measured"],
            ["Model top 30%", "272", "62 of 104", "₹17,400", "72.15%"],
            ["Call everyone", "905", "104 of 104", "₹6,750", "11.49%"],
          ],
        },
        labProblems: [
          "Explain 4.06×, 0.73× and 0.46× to a bank manager in one plain sentence each.",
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
                  "That curve is the **sigmoid**, and Logistic Regression works the same way. It starts every customer at -0.5857 points and adds points for each clue. The High preset totals +1.83 points, which becomes an 86.2% chance.",
                ],
                {
                  type: "boxes",
                  items: ["poutcome_success ×4.06", "housing_yes ×0.73", "contact_unknown ×0.46"],
                  highlight: [0],
                  caption: "Each odds ratio is e raised to the clue's weight.",
                }
              ),
              mkSteps(
                "Odds, log-odds and odds ratios",
                "nova",
                [
                  "Odds compare yes to no: `odds = p / (1 - p)`. For the High preset, `0.8623 / 0.1377 = 6.26`, so the odds are 6.26 to 1.",
                  "The score `z` is the log of the odds, and `p = 1 / (1 + e^-z)` turns it back into a chance. For z = 1.83, `e^-1.83 = 0.16` and `1 / 1.16 = 0.862`.",
                  "An odds ratio is `e^coef`. `poutcome_success` has weight +1.4017, and `e^1.4017 = 4.06`, so that flag multiplies the odds by 4.06.",
                  "Negative weights shrink the odds. `housing_yes` gives `e^-0.3091 = 0.73`, and `contact_unknown` gives `e^-0.7843 = 0.46`.",
                  "Number columns are scaled first, so their ratio is per one standard deviation. For `campaign` that is about 3 more calls, giving 0.83×.",
                ],
                {
                  prompt: "A clue's weight is 0. What is its odds ratio?",
                  options: ["1, so the odds do not change", "0, so the chance drops to 0%"],
                  answer: "1, so the odds do not change",
                  explain: "`e^0 = 1`. Weights above 0 give ratios above 1, and weights below 0 give ratios between 0 and 1.",
                }
              ),
              mkCode("Odds and chance in app.py", "rex", [
                ["log_odds = float(fitted_pipe.decision_function(customer_df)[0])", "The customer's total points, z, which is +1.83 for the High preset."],
                ["prob = float(fitted_pipe.predict_proba(customer_df)[0, 1])", "The sigmoid of z: 86.2% for the High preset and 1.1% for the Low one."],
                ["contributions = x_dense * coefs", "Each clue's points for this customer: its cleaned value times its weight."],
                ['"Odds Multiplier": round(float(np.exp(contrib)), 2)', "e raised to those points, where above 1 pushes toward yes and below 1 pulls toward no."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Logistic Regression adds points into `z`, and the sigmoid turns `z` into a chance. Each odds ratio is `e^coef`.",
            invariant: "A weight above 0 gives a ratio above 1. A weight below 0 gives a ratio below 1.",
            time: "5 min read",
            space: "LogReg & Odds",
          },
          challenges: [
            {
              type: "matchpairs",
              prompt: "Match each clue to its odds ratio and meaning.",
              pairs: [
                ["poutcome_success", "×4.06: said yes to an earlier offer"],
                ["housing_yes", "×0.73: already paying a housing loan"],
                ["contact_unknown", "×0.46: no contact channel on record"],
                ["campaign", "×0.83 for about 3 extra calls"],
              ],
              explain: "Each ratio is `e^coef`. Above 1 raises the odds of yes, and below 1 lowers them.",
            },
            {
              type: "predict",
              prompt: "Why is a depth-5 decision tree bad at ranking a top 10%, 20% and 30%?",
              options: ["Many customers land in the same leaf and get the same score", "Trees cannot output a probability"],
              answer: "Many customers land in the same leaf and get the same score",
              explain: "The project's tree has 19 leaves. On the test set, 554 customers share one score, so they cannot be ranked apart.",
            },
            {
              type: "truefalse",
              prompt: "Logistic Regression beat both KNN and the decision tree on test F1 and on ROC AUC.",
              answer: true,
              explain: "It scored F1 0.2388 and AUC 0.7367. KNN had 0.1681 and 0.6840, and the tree had 0.1714 and 0.6832.",
            },
            {
              type: "fillblank",
              prompt: "Fill in the chance for the High preset in `app.py`, where z = +1.83.",
              codeBefore: "const HIGH_PRESET_PCT = ",
              codeAfter: "; // 1 / (1 + e^-1.83)",
              options: ["86.2", "1.1", "50.0", "11.5"],
              answer: "86.2",
              explain: "`e^-1.83 = 0.16` and `1 / 1.16 = 0.862`, so the chance is 86.2%. The Low preset, z = -4.49, gives 1.1%.",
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
                ],
                {
                  prompt: "The manager asks: why not call all 905 customers, to catch the other 42 buyers?",
                  options: ["D5 to D10 are below 10% yes, so they lose ₹10,650", "Calling everyone always earns the most"],
                  answer: "D5 to D10 are below 10% yes, so they lose ₹10,650",
                  explain: "Calling everyone earns ₹6,750. That is ₹10,650 less than stopping after D3.",
                }
              ),
              mkCode("The decile table in outputs/gains_table.csv", "rex", [
                ["D1: 91 calls, 33 buyers, 36.26% yes, +₹11,950", "The best decile converts at more than 3 times the average rate."],
                ["D4: 90 calls, 9 buyers, 10.00% yes, ₹0", "9 × ₹500 = ₹4,500 and 90 × ₹50 = ₹4,500, so D4 exactly breaks even."],
                ["Top 30%: TN=591, FP=210, FN=42, TP=62", "Accuracy is (591 + 62) ÷ 905 = 72.15%, lower than always-no, yet it earns ₹17,400."],
                ["Always Predict No: TN=801, FN=104", "Accuracy is 801 ÷ 905 = 88.51%, but it finds 0 buyers and earns ₹0."],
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
          subtitle: "A 90/10 pilot, a call cap, consent rules and fairness checks",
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
                  "Rohit owns a sweet shop in Indore and has a new Diwali offer. Before printing 5,000 leaflets, he tests it for 2 weeks. He sends it to 90 customers from his list and 10 picked at random.",
                  "If his list does not clearly beat the random 10, his list is not helping. He also catches a helper who messaged one customer 6 times, and that customer now ignores the shop.",
                  "This is an **A/B test** with a control group, plus a cap on contacts. The project plans a 14-day pilot: 90% of calls go to the model's top 30%, and 10% to random customers. In the data, people called more than 5 times said yes only 7.2% of the time.",
                ],
                {
                  type: "compare",
                  left: { label: "Treatment, 90%", value: "Model's top 30%", sub: "Picked by Logistic Regression" },
                  right: { label: "Control, 10%", value: "Random customers", sub: "Picked by chance, same offer, same days" },
                  caption: "Roll out only if the model group wins by 1.5× to 2× and opt-outs stay under 0.5%.",
                }
              ),
              mkSteps(
                "Three guardrails from Tab 4 of app.py",
                "nova",
                [
                  "A/B pilot: run both groups for 14 days, at the same time, with the same offer. Go live only if the model group converts 1.5× to 2× better.",
                  "Fatigue cap: at most 3 calls per campaign, and a 90-day pause after 2 ignored offers. Customers called once said yes 13.8% of the time, against 7.2% after more than 5 calls.",
                  "Consent: remove Do-Not-Disturb numbers before making the call list, and honour every opt-out within 24 hours.",
                  "Fairness: check every quarter that age, job and marital groups are treated fairly. Do not push offers at customers already in credit default.",
                ],
                {
                  prompt: "Why keep a 10% random group during the pilot?",
                  options: ["To see if the model really beats random calls this month", "Because the app can only score 90% of customers"],
                  answer: "To see if the model really beats random calls this month",
                  explain: "Festivals and interest rates change response rates. A random group in the same weeks shows the model's real effect.",
                }
              ),
              mkCode("Guardrails in app.py", "rex", [
                ["if campaign > 3: st.warning(...)", "The app warns when a customer has been called more than 3 times."],
                ["Treatment Arm (90% of budget): the model's Top 30% list", "Most of the budget goes to the model's best customers."],
                ["Control Arm (10% of budget): randomly sampled eligible customers", "A small random group gives a fair comparison in the same weeks."],
                ["Vulnerability Guard: exclude default='yes' from credit pitches", "Customers already in credit trouble are left alone."],
              ]),
            ],
          },
          keyIdea: {
            summary: "Before a full launch, run a 14-day 90/10 pilot. Cap calls at 3, respect Do-Not-Disturb, and check fairness every quarter.",
            invariant: "Go live only if the model wins by 1.5× to 2× and opt-outs stay under 0.5%.",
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
              prompt: "In the pilot, lift is 1.9× but opt-outs reach 3.2%. The team should pause and tighten the contact rules.",
              answer: true,
              explain: "Both gates must pass: lift of 1.5× to 2× and opt-outs under 0.5%. At 3.2%, the second gate fails.",
            },
            {
              type: "matchpairs",
              prompt: "Match each guardrail to its rule.",
              pairs: [
                ["Fatigue cap", "At most 3 calls, 90-day pause after 2 ignores"],
                ["Consent", "Remove Do-Not-Disturb numbers, honour opt-outs in 24 hours"],
                ["Fairness", "Quarterly check across age, job and marital groups"],
                ["A/B pilot", "14 days, 90% model picks and 10% random"],
              ],
              explain: "These rules turn a good score into a safe and fair campaign.",
            },
            {
              type: "spotbug",
              prompt: "Which filter breaks the project's contact rules?",
              lines: [
                'eligible = scored_leads[scored_leads["pred_prob"] >= 0.1224]',
                'eligible = eligible[eligible["dnd_flag"] == 0]',
                'eligible = eligible[eligible["campaign"] <= 8]',
                'eligible = eligible[eligible["default"] == "no"]',
              ],
              bugLine: 2,
              explain: "The fatigue cap is 3 calls, not 8. Customers called more than 5 times said yes only 7.2% of the time.",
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
      subtitle: "How app.py stays fast, how the presets work, and the 20-mark defence",
      guidebook: {
        overview:
          "The live demo is worth 5 of the 20 marks. `app.py` is a Streamlit app with 4 tabs that loads the saved model and scores any customer. Know why it caches the model, how the preset buttons work, and the key numbers for the viva.",
        keyPoints: [
          "Streamlit reruns the whole of `app.py`, top to bottom, every time someone moves a slider or clicks a button.",
          "`@st.cache_resource` loads the model once and shares that one object, while `@st.cache_data` caches tables like `bank.csv`.",
          "The preset buttons use `on_click=apply_preset`, so the inputs change before the widgets are drawn again.",
          "`find_asset()` looks in `../assets/` and then `./assets/`, so the charts load both locally and on Streamlit Cloud.",
          "The `AppTest` check in `README.md` runs `app.py` and prints `APP TEST PASSED` when nothing crashes.",
        ],
        blueprintLabel: "Caching and presets in app.py",
        blueprintCode: `@st.cache_resource
def load_trained_pipeline():
    return joblib.load(MODEL_PATH)      # cleaning steps + Logistic Regression

@st.cache_data
def load_dataset():
    return pd.read_csv(DATA_PATH, sep=";")

st.button("Load High-Likelihood Profile",
          on_click=apply_preset, args=(HIGH_PROFILE,))    # 86.2%, TARGET`,
        comparisonTable: {
          headers: ["Rubric part, 5 marks each", "What to open", "What to say"],
          rows: [
            ["1. Problem definition", "solution-report.md and DATASET_SOURCE.md", "4,521 rows, 11.52% yes, duration dropped, 10% break-even"],
            ["2. Model development", "train_model.py and campaign_model.pkl", "Stratified 80:20 split, one Pipeline, 3 models, odds 4.06×, 0.73× and 0.46×"],
            ["3. Model evaluation", "model_comparison.csv and gains_table.csv", "F1 0.2388, AUC 0.7367, the 88.51% trap, and ₹17,400 from the top 30%"],
            ["4. Demonstration", "streamlit run app.py", "4 tabs, the High 86.2% and Low 1.1% presets, and the live profit simulator"],
          ],
        },
        labProblems: [
          "Why does changing `st.session_state` inside an `on_click` callback work, while changing it after the widget is drawn fails?",
          "`campaign_model.pkl` is only about 7 KB. What does it hold besides the model's weights?",
        ],
      },
      lessons: [
        {
          id: "s2ml-u4-l1",
          title: "Inside app.py: caching, presets and tabs",
          subtitle: "Why the model loads once, and how the High and Low buttons work",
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
                  "Keeping a ready result to reuse is **caching**. Streamlit reruns all of `app.py` on every click, so `@st.cache_resource` loads the 7 KB model only once. `@st.cache_data` does the same for the 4,521-row `bank.csv`.",
                ],
                {
                  type: "compare",
                  left: { label: "@st.cache_resource", value: "The model", sub: "One shared object, loaded once" },
                  right: { label: "@st.cache_data", value: "CSV tables", sub: "Loaded once, a fresh copy each time" },
                  caption: "Checked with Streamlit's AppTest: the app runs without errors.",
                }
              ),
              mkSteps(
                "The 4 tabs of app.py",
                "nova",
                [
                  "Tab 1, Live Customer Predictor, has 14 inputs and two preset buttons. It says TARGET when the chance is at least the break-even rate, 10% by default.",
                  'Tab 2, EDA, shows the 4,521 rows, the "unknown" counts, and why `duration` and `pdays = -1` were fixed.',
                  "Tab 3, the Budget Simulator, has sliders for cost, value and top %. It recomputes break-even, profit and the lift over random calls.",
                  "Tab 4, A/B Test and Responsible Marketing, lists the 90/10 pilot, the fatigue cap, and the consent and fairness rules.",
                  "The 3-step Streamlit Community Cloud guide lives in `README.md`, not inside the app.",
                ],
                {
                  prompt: 'What happens if you set `st.session_state["inp_age"] = 36` after the age slider is drawn?',
                  options: ["Streamlit raises a StreamlitAPIException", "Streamlit quietly turns it into text"],
                  answer: "Streamlit raises a StreamlitAPIException",
                  explain: "A widget's value can only change before the widget is drawn. That is why the presets use an `on_click` callback.",
                }
              ),
              mkCode("Real lines from app.py", "rex", [
                ["@st.cache_resource", "Sits above `load_trained_pipeline()`, so the model loads once and is shared."],
                ['st.button("Load High-Likelihood Profile", on_click=apply_preset, args=(HIGH_PROFILE,))', "The callback fills all 14 inputs before the page is drawn again."],
                ["is_target = pred_pct >= live_break_even_pct", "Shows TARGET if the chance beats the break-even rate, 10% by default."],
                ['for folder in (BASE_DIR.parent / "assets", BASE_DIR / "assets"):', "`find_asset()` checks two folders, so the charts load locally and on the cloud."],
              ]),
            ],
          },
          keyIdea: {
            summary: "`app.py` stays fast by caching the model and the data. Preset buttons change the inputs safely through an `on_click` callback.",
            invariant: "Change a widget's value only in a callback or before the widget is drawn.",
            time: "5 min read",
            space: "Streamlit app.py",
          },
          challenges: [
            {
              type: "spotbug",
              prompt: "Which line breaks the charts when the app folder is deployed on its own?",
              lines: [
                "def find_asset(filename):",
                '    folder = BASE_DIR.parent / "assets"',
                "    return folder / filename",
              ],
              bugLine: 1,
              explain: "It only looks in `../assets/`. The real code also checks `./assets/`, so the charts work on Streamlit Cloud too.",
            },
            {
              type: "mcq",
              prompt: "How does `explain_single_customer()` work out each clue's effect?",
              options: [
                "It cleans the row, then multiplies each value by its weight",
                "It asks an online chatbot",
                "It retrains a tree on every click",
                "It picks random numbers based on age",
              ],
              answer: "It cleans the row, then multiplies each value by its weight",
              explain: "Each clue's points are its value times its weight. Add them all to the intercept and you get z exactly.",
            },
            {
              type: "truefalse",
              prompt: "Streamlit's `AppTest` loaded `app.py` and ran it with no errors.",
              answer: true,
              explain: "The check in `README.md` prints `APP TEST PASSED` only when the app runs without an exception.",
            },
            {
              type: "predict",
              prompt: "Why does `load_trained_pipeline()` use `@st.cache_resource` rather than `@st.cache_data`?",
              options: ["It keeps one shared model object instead of copying it", "`@st.cache_data` deletes files after 5 seconds"],
              answer: "It keeps one shared model object instead of copying it",
              explain: "Use `cache_resource` for models and database connections. Use `cache_data` for tables and other data that can be copied.",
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
              codeAfter: "; // KNN 0.6840, tree 0.6832",
              options: ["0.7367", "0.5000", "0.8851", "0.2388"],
              answer: "0.7367",
              explain: "0.7367 is the AUC. 0.2388 is its F1, and 0.8851 is the accuracy of always saying no.",
            },
            {
              type: "truefalse",
              prompt: "Adding `duration` to the app's form would be a leakage bug.",
              answer: true,
              explain: "Nobody knows the call length before dialling. All 14 inputs in the app are known before the call.",
            },
            {
              type: "matchpairs",
              prompt: "Match each fact to its number.",
              pairs: [
                ["Dataset size", "4,521 rows, and 521 said yes"],
                ["Strongest positive clue", "poutcome_success, ×4.06"],
                ["Top 30% against random", "₹17,400 against ₹2,029"],
                ["Break-even rate", "10%, from ₹50 ÷ ₹500"],
              ],
              explain: "These numbers come straight from `metrics.json` and `gains_table.csv`.",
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
  { q: "Which model won on test F1, cross-validation F1 and ROC AUC?", o: ["Always predict no", "Logistic Regression", "KNN with k = 11", "Decision tree with depth 5"], c: "B" },
  { q: "What turns the score z into a chance between 0% and 100%?", o: ["The median", "One-hot encoding", "The sigmoid, 1 / (1 + e^-z)", "The confusion matrix"], c: "C" },
  { q: "The weight for poutcome_success is +1.4017. What is its odds ratio?", o: ["0.46", "1.00", "-4.06", "4.06"], c: "D" },
  { q: "housing_yes has an odds ratio of 0.73. What does that mean?", o: ["With that flag on, the odds of yes are multiplied by 0.73", "73% of housing loan customers said yes", "The flag adds 0.73 percentage points", "It is a leakage column"], c: "A" },
  { q: "How often did customers with an unknown contact channel say yes?", o: ["14.4% of the time", "4.6% of the time", "11.5% of the time", "64.3% of the time"], c: "B" },
  { q: "Why is always predicting no called the accuracy trap?", o: ["Its accuracy is above 100%", "It finds every buyer", "It is 88.51% accurate but finds 0 buyers and earns ₹0", "It only calls the best decile"], c: "C" },
  { q: "With ₹50 per call and ₹500 per yes, what is the break-even rate?", o: ["50%", "25%", "1%", "10%"], c: "D" },
  { q: "What does the model do at the default 50% cutoff?", o: ["It calls 30 people and finds only 16 of 104 buyers", "It calls all 905 customers", "It finds 62 of 104 buyers", "It calls nobody at all"], c: "A" },
  { q: "What does calling the top 30%, which is 272 calls, earn on the test set?", o: ["₹2,029 profit", "₹17,400 profit from 62 buyers", "₹6,750 profit from 104 buyers", "₹0 profit"], c: "B" },
  { q: "What happens if the bank calls all 905 test customers?", o: ["Profit rises to ₹50,000", "Profit stays at ₹17,400", "Profit falls to ₹6,750, because D5 to D10 lose ₹10,650", "The calls become free"], c: "C" },
  { q: "Why did KNN with k = 11 rank customers worse than Logistic Regression?", o: ["It cannot use number columns", "It used the duration column", "It only outputs -1 or +1", "It gives only a few distinct scores, so many customers tie"], c: "D" },
  { q: "What do the High and Low preset buttons in app.py show?", o: ["High: 86.2%, TARGET. Low: 1.1%, SKIP", "High: 51%. Low: 49%", "High: 10%. Low: 90%", "Both show 11.5%"], c: "A" },
  { q: "Why does app.py use @st.cache_resource to load the model?", o: ["It retrains the model on every click", "It loads the model once and shares one object across reruns", "It deletes old CSV files", "Streamlit needs it on every function"], c: "B" },
  { q: "In bank.csv, how does the yes rate change as calls per customer rise?", o: ["It rises to 50%", "It never changes", "It falls from 13.8% at 1 call to 7.2% above 5 calls", "It doubles after 3 calls"], c: "C" },
  { q: "When should the 90/10 pilot lead to a full rollout?", o: ["When one user clicks the High preset", "After 3 days, whatever the result", "When the random group wins", "When the model group wins by 1.5× to 2× and opt-outs stay under 0.5%"], c: "D" },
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
  ["S2ML · Unit 3 LogReg", "Logistic Regression vs KNN vs decision tree in the project?", "Logistic Regression won: F1 0.2388, CV F1 0.2397 and AUC 0.7367. It also gives smooth scores and readable odds ratios."],
  ["S2ML · Unit 3 LogReg", "The three odds ratios the project explains?", "poutcome_success 4.06×, housing_yes 0.73× and contact_unknown 0.46×. Each one is e raised to the weight."],
  ["S2ML · Unit 3 LogReg", "The two presets in app.py?", "High: z = +1.83, a chance of 86.2%, TARGET. Low: z = -4.49, a chance of 1.1%, SKIP."],
  ["S2ML · Unit 3 Gains", "Why is always predicting no a trap?", "It is 88.51% accurate but finds 0 buyers and earns ₹0. The top 30% list is only 72.15% accurate but earns ₹17,400."],
  ["S2ML · Unit 3 Gains", "How do you work out the break-even rate?", "Cost per call ÷ value per yes = ₹50 ÷ ₹500 = 10%. D4 sits exactly on it, with 9 buyers in 90 calls."],
  ["S2ML · Unit 3 Gains", "Top 30% vs random 30% vs calling everyone?", "Top 30%: 62 of 104 buyers and ₹17,400. Random 30%: ₹2,029. Calling everyone: ₹6,750."],
  ["S2ML · Unit 3 Gains", "Why stop calling after D3?", "D4 only breaks even at 10%. D5 to D10 are below 10% and lose ₹10,650 together."],
  ["S2ML · Unit 3 Pilot", "What does the 90/10 pilot check?", "Over 14 days, the model's picks must beat a random group by 1.5× to 2×, with opt-outs under 0.5%."],
  ["S2ML · Unit 3 Pilot", "The three guardrails?", "Fatigue: at most 3 calls. Consent: remove Do-Not-Disturb numbers and honour opt-outs in 24 hours. Fairness: quarterly checks, and no hard selling to customers in default."],
  ["S2ML · Unit 4 App", "cache_resource vs cache_data in app.py?", "cache_resource keeps one shared model object. cache_data caches tables like bank.csv and hands back a copy each time."],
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
