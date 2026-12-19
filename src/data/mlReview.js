// Video entries are [YouTube ID, creator, topic, player length in seconds].
export const review = [
  {
    title: "How machines learn",
    hours: "1–4",
    mins: 8,
    videos: [["PeMlggyqz0Y", "Fireship", "Machine learning in 100 seconds", 154]],
    notes: [
      "A programmer writes the spam rules. A supervised model learns them from emails and labels. X contains features, y holds the target. A row is one example.",
      "Predict a price → regression. Predict yes/no → classification. Discover groups without labels → unsupervised learning. Learn actions from rewards → reinforcement learning.",
      "Define what to predict and when. Collect and split data, explore training rows, fit preprocessing and a model, validate, test once, deploy and monitor. Watch for missing values, outliers and class imbalance.",
    ],
    check: [
      "A bank predicts who will subscribe before placing a call. Can it use the duration of that call?",
      "No. You only know that duration after the call. Using it would leak future information.",
    ],
  },
  {
    title: "Python tools",
    hours: "5–7",
    mins: 9,
    videos: [["Gc-dwloxNFE", "Bro Code", "NumPy arrays in five minutes", 307]],
    notes: [
      "A virtual environment keeps versions separate. Create one with python -m venv .venv, activate it, then use pip to install packages. Conda can manage environments and packages too.",
      "NumPy (np) handles array maths. pandas (pd) reads tables. df.shape gives rows and columns, df.info() reports types and non-null counts, df.isna().sum() counts missing entries. Matplotlib (plt) draws plots.",
      "Install scikit-learn, import sklearn. A module like sklearn.linear_model contains estimators. fit learns parameters, transform changes features, predict returns outputs and predict_proba returns class probabilities when supported.",
    ],
    code: "import pandas as pd\nfrom sklearn.linear_model import LogisticRegression\n\ndf = pd.read_csv('calls.csv')\nX = df[['age', 'balance']]\ny = df['subscribed']",
    check: [
      "If the file has 500 rows, what shapes do X and y have?",
      "X is (500, 2). The single target Series y is (500,). Each row of X lines up with one label.",
    ],
  },
  {
    title: "Clean and scale features",
    hours: "8–10",
    mins: 12,
    videos: [["dHSWjZ_quaU", "AI For Beginners", "Normalization and standardization", 192]],
    notes: [
      "Impute numeric blanks with the training median for skewed data or the mean for roughly symmetric data. A common category or explicit ‘unknown’ can fill categorical blanks. Standardise spelling before encoding.",
      "One-hot encode unordered categories such as cities. Ordinal encoding suits an actual order like small, medium, large. Feature engineering can turn a date into day of week.",
      "Min–max scaling uses (x − min)/(max − min). Standardisation uses (x − mean)/SD. For x = 70, range 20–120, mean 60 and SD 5, the results are 0.5 and 2. A z-score has no fixed bounds.",
      "Fit the imputer, encoder and scaler on training data only. Reuse them for validation and test. Scale before distance methods and often PCA. Trees usually need no scaling because a positive linear rescaling preserves order.",
    ],
    check: [
      "Why might salary dominate age in KNN?",
      "A ₹10,000 difference dwarfs a 10-year gap in raw Euclidean distance. Scaling lets both features contribute on comparable scales.",
    ],
  },
  {
    title: "Regression and overfitting",
    hours: "11–13",
    mins: 11,
    videos: [["3dhcmeOTZ_Q", "3-Minute Data Science", "Linear regression", 234]],
    notes: [
      "A line predicts ŷ = b + wx. The intercept b is the prediction at x = 0. The slope w is the change in prediction per unit of x. Least squares fits the line by minimising squared errors.",
      "Residual = y − ŷ. MSE averages squared residuals. RMSE takes the square root, restoring the original units. R² = 1 − sum of squared errors / sum of squared deviations from the mean. R² can be negative if the mean beats your model.",
      "Polynomial features add powers such as x² to fit curves. High errors on training and validation suggest underfitting. Tiny training error and high validation error suggest overfitting. Choose the degree on validation data.",
    ],
    code: "from sklearn.linear_model import LinearRegression\nmodel = LinearRegression().fit(X_train, y_train)\npredictions = model.predict(X_test)",
    check: [
      "Your residuals are −2 and +4. What is MSE?",
      "(4 + 16) / 2 = 10. The average absolute error would be 3.",
    ],
  },
  {
    title: "Three ways to classify",
    hours: "14–17",
    mins: 20,
    videos: [
      ["EKm0spFxFG4", "3-Minute Data Science", "Logistic regression", 227],
      ["HVXime0nQeI", "StatQuest", "K-nearest neighbours", 330],
      ["SgKMdMtnyhA", "Skill Encoder", "Decision trees in motion", 70],
    ],
    notes: [
      "Logistic regression turns a linear score z into p = 1/(1 + e⁻ᶻ). At z = 0, p = 0.5. A threshold decides the label. A higher threshold makes a positive call harder.",
      "KNN uses nearby labelled rows. For equal weights, take their majority class. K = 1 can memorise noise. Very large K can smooth away useful boundaries.",
      "Decision trees split on features to reduce weighted child impurity. Gini = 1 − Σpᵢ². Entropy = −Σpᵢ log₂ pᵢ. Pure leaves score zero for both. Limit depth to reduce overfitting.",
      "Compare classifiers on the same folds using the same metric. Keep each model’s transformations inside its pipeline.",
    ],
    check: [
      "If pass probability is 0.65, what changes when the threshold goes from 0.5 to 0.7?",
      "The prediction flips from pass to fail. The fitted model still gives 0.65.",
    ],
  },
  {
    title: "Validation and the confusion matrix",
    hours: "18–20",
    mins: 21,
    videos: [
      ["fSytzGwwBVw", "StatQuest", "Cross-validation", 364],
      ["jJ7ff7Gcq34", "Data Science Dojo", "Precision, recall and F1", 185],
    ],
    notes: [
      "Train to learn, validate to choose, test once to estimate performance. In K-fold validation each fold is held out once. Compare the mean and spread. Stratification preserves class proportions. Split by group or time when rows are linked.",
      "A false positive is a false alarm. A false negative is a miss. Accuracy = (TP + TN)/total. Error rate = 1 − accuracy. A majority-class dummy model can look brilliant while missing every rare case.",
      "Precision = TP/(TP + FP). Of my alerts, how many were real? Recall or sensitivity = TP/(TP + FN). Of the real cases, how many did I catch? Specificity = TN/(TN + FP). F1 = 2TP/(2TP + FP + FN).",
    ],
    check: [
      "A filter flags 10 emails. Eight are spam and another four spam emails slipped through. Precision and recall?",
      "Precision = 8/10 = 80%. Recall = 8/12 ≈ 66.7%. The four misses belong in recall’s denominator.",
    ],
  },
  {
    title: "Clustering without labels",
    hours: "21–23",
    mins: 10,
    videos: [["R2e3Ls9H_fc", "TheDataPost", "K-means visualised", 209]],
    notes: [
      "Pick K centres, assign each point to its nearest centre, replace each centre with its group’s mean and repeat until stable. Results depend on starting points, scaling and outliers.",
      "Inertia is the sum of squared distances to assigned centres. More clusters usually reduce it. Look for a bend where the next cluster adds little improvement. If every row gets a private club, inertia hits zero and segmentation becomes pointless.",
      "Agglomerative clustering starts with one group per point and merges upward. Single linkage uses the nearest pair, complete linkage the farthest. Cut the dendrogram at a chosen height to get groups.",
    ],
    check: [
      "KNN and K-means both use distance. Which one needs class labels?",
      "KNN classification learns from labelled neighbours. K-means discovers K groups without y.",
    ],
  },
  {
    title: "PCA and ensembles",
    hours: "24–26",
    mins: 16,
    videos: [
      ["HMOI_lkzW08", "StatQuest", "PCA in pictures", 364],
      ["eLt4a8-316E", "Melissa Van Bussel", "Bagging, boosting and stacking", 227],
    ],
    notes: [
      "With many dimensions, data become sparse and distances can be less informative. PCA projects centred data onto perpendicular directions of maximum remaining variance. Scale first when units differ substantially.",
      "Projecting 100 rows with 12 features onto two PCs gives a 100 × 2 scatter plot. The coordinates combine original features. You can colour the dots by class afterwards. PCA itself does not optimise class separation.",
      "Bagging fits models independently on samples drawn with replacement, then averages or votes to reduce variance. A random forest also considers random feature subsets at splits. Boosting fits learners in sequence to correct earlier errors.",
    ],
    check: [
      "The first three PCs explain 60%, 22% and 12%. How many reach 90%, and does that guarantee 90% accuracy?",
      "Three reach 94% variance. No accuracy guarantee follows. Class information can hide in a low-variance direction.",
    ],
  },
  {
    title: "Neurons and deployment",
    hours: "27–30",
    mins: 8,
    videos: [["LESXGHXiYBw", "Overfitted AI and ML", "How a single neuron learns", 193]],
    notes: [
      "A perceptron applies a threshold to w·x + b. It separates classes with one linear boundary. XOR needs more than a single line. A multilayer perceptron (MLP) uses hidden layers and nonlinear activations to learn more complex patterns.",
      "MLPClassifier(hidden_layer_sizes=(8, 4)) creates two hidden layers of 8 and 4 neurons. Training updates weights to reduce loss. Scale numeric inputs for more stable optimisation.",
      "Save the fitted pipeline with joblib or pickle. In the prediction script, load only a trusted file, check input names, units and types, then predict. Compare a known example before and after saving. Monitor new data for drift.",
    ],
    code: "import joblib\njoblib.dump(fitted_pipe, 'model.joblib')\n\n# later, in the prediction script\npipe = joblib.load('model.joblib')\nlabel = pipe.predict(new_rows)",
    check: [
      "Why can a model that loads successfully still give wrong predictions?",
      "The incoming values may use a different column order, unit or encoding. Check the schema and compare predictions on known rows.",
    ],
  },
];
