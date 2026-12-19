// 4 original recall & reasoning questions per module (aligned 1:1 with mlReview.js),
// kept separate from the 3 × 20 mocks in mlPapers.js.
// In each item, options[0] is the canonical correct answer and is shuffled at render time.
export const moduleQuizzes = [
  // Module I · How machines learn
  [
    {
      question: "How does supervised machine learning differ from hand-coded spam rules?",
      options: [
        "It learns the decision rules from labelled examples (X, y) instead of a programmer writing every condition",
        "It skips using historical emails and only tracks system memory",
        "It invents random labels without looking at features X",
        "It replaces the target y after training with unsupervised centroids",
      ],
      why: "A traditional programmer writes explicit rules; a supervised model infers them from feature matrix X and target labels y.",
    },
    {
      question: "You want to group unlabelled shoppers by browsing habits rather than predicting a price or reward. Which setup fits?",
      options: [
        "Unsupervised learning",
        "Supervised regression",
        "Supervised classification",
        "Reinforcement learning",
      ],
      why: "Discovering structure without target labels y is unsupervised learning; prices use regression, categories use classification, and rewards drive reinforcement learning.",
    },
    {
      question: "In an end-to-end workflow, when should preprocessing choices like imputation and scaling be explored and fitted?",
      options: [
        "On the training split after dividing data from validation and test",
        "Across all rows including test before splitting",
        "Only after deploying to production users",
        "On the held-out test set first so validation mimics test scale",
      ],
      why: "Collect and split first, explore training rows, and fit preprocessing and models on training data before validating and testing once.",
    },
    {
      question: "Why inspect missing entries, extreme outliers and class imbalance before picking a model?",
      options: [
        "They distort averages, distances and raw accuracy if handled blindly",
        "They automatically delete duplicate rows from the CSV",
        "They convert unsupervised tasks into reinforcement rewards",
        "They guarantee zero validation error without tuning",
      ],
      why: "Exploratory checks expose skewed outliers, blanks and rare classes that break naive preprocessing and accuracy metrics.",
    },
  ],

  // Module II · Python tools
  [
    {
      question: "Which command sequence sets up an isolated Python virtual environment named .venv before installing packages?",
      options: [
        "Create with python -m venv .venv, activate it, then install packages with pip",
        "Run df.info() inside pandas, then call fit()",
        "Save an empty model using joblib before creating a folder",
        "Import matplotlib.pyplot as pd and run pip freeze globally",
      ],
      why: "Keeping packages inside an activated .venv (or Conda environment) prevents version conflicts across projects.",
    },
    {
      question: "In pandas, which method reports each column's data type and non-null count at a glance?",
      options: [
        "df.info()",
        "df.shape",
        "np.array(df)",
        "model.predict_proba(df)",
      ],
      why: "df.info() prints column dtypes and non-null counts, df.shape returns (rows, cols), and df.isna().sum() totals missing cells.",
    },
    {
      question: "Which scikit-learn estimator method outputs estimated class probabilities rather than hard labels alone?",
      options: [
        "predict_proba",
        "fit",
        "transform",
        "score_shape",
      ],
      why: "fit learns parameters, transform modifies features, predict returns outputs, and predict_proba returns class probabilities when supported.",
    },
    {
      question: "Your CSV has 300 rows. You set X = df[['age', 'balance', 'visits']] and y = df['subscribed']. What are their shapes?",
      options: [
        "X is (300, 3) and y is (300,)",
        "X is (3, 300) and y is (300, 3)",
        "Both X and y have shape (300, 1)",
        "X is (300,) and y is (300, 3)",
      ],
      why: "Three selected feature columns produce a 2D table of 300 × 3, while the single target Series y has 1D length (300,).",
    },
  ],

  // Module III · Clean and scale features
  [
    {
      question: "A numeric column is heavily skewed with rare huge values, and a city column has missing text entries. Which replacements fit best?",
      options: [
        "Training median for the skewed numbers, and mode or 'unknown' for missing categories",
        "Maximum value for numbers, and sequential integers 1, 2, 3 for cities",
        "Test-set mean for both columns before splitting",
        "Deleting every feature column that contains a single blank",
      ],
      why: "Median resists skew better than mean on numeric features, while an explicit 'unknown' or common category preserves categorical rows cleanly.",
    },
    {
      question: "Which preprocessing pair avoids inventing false numeric ranks while still capturing meaningful order or calendar signals?",
      options: [
        "Ordinal encoding for small/medium/large, plus deriving day-of-week from a timestamp",
        "One-hot encoding sizes as unordered labels and deleting all dates",
        "Assigning 1, 2, 3 to arbitrary city names before linear regression",
        "Applying z-scores directly to raw unparsed strings",
      ],
      why: "Ordinal encoding preserves true rank orders like small/medium/large; unordered cities use one-hot encoding, and dates can become engineered features.",
    },
    {
      question: "For x = 80 in training range 30–130 with mean 70 and standard deviation 5, what are its min–max value and z-score?",
      options: [
        "0.5 and 2",
        "2 and 0.5",
        "0.8 and 1",
        "0.5 and −2",
      ],
      why: "Min–max: (80 − 30) / (130 − 30) = 50 / 100 = 0.5. Z-score: (80 − 70) / 5 = 2. Unlike min–max, z-scores have no fixed bounds.",
    },
    {
      question: "Why do decision trees normally work fine without scaling, whereas KNN and PCA require scaled features?",
      options: [
        "Positive linear rescaling preserves value order at tree splits, while large-unit features dominate distances and variance",
        "Trees automatically standardise test data during predict_proba()",
        "KNN ignores units completely unless scaled into negative strings",
        "PCA cannot accept numbers whose mean equals zero",
      ],
      why: "Reordering values never changes threshold comparisons in a tree, but Euclidean distances in KNN and variance directions in PCA shift with feature scale.",
    },
  ],

  // Module IV · Regression and overfitting
  [
    {
      question: "In linear regression ŷ = b + wx, what do the parameters b and w represent?",
      options: [
        "b is the predicted value at x = 0; w is the change in ŷ per one-unit rise in x",
        "b is the largest residual; w is always bounded between 0 and 1",
        "b counts polynomial terms; w measures classification threshold",
        "b is the mean of features; w is the validation fold count",
      ],
      why: "In ŷ = b + wx, the intercept b anchors x = 0 and the slope w gives the predicted change for each unit increase in x.",
    },
    {
      question: "When can R² turn negative on a regression evaluation?",
      options: [
        "When predicting every row with the target mean produces lower squared error than your model",
        "Whenever training residuals contain at least one negative number",
        "Whenever RMSE is converted back to the original units",
        "Only when every point falls strictly on the fitted straight line",
      ],
      why: "R² = 1 − SSE/SST compares your model against a horizontal mean baseline; if SSE exceeds SST, R² drops below zero.",
    },
    {
      question: "A regression model produces residuals (y − ŷ) of +3, −3 and +6 on three samples. What is its MSE?",
      options: [
        "18",
        "4",
        "12",
        "54",
      ],
      why: "Square each residual (9 + 9 + 36 = 54) and average over the 3 samples: 54 / 3 = 18. (4 is the average absolute residual.)",
    },
    {
      question: "A straight line scores high errors on both training and validation, while a high-degree curve scores ~0 on training and high on validation. What is happening?",
      options: [
        "The line underfits and the high-degree curve overfits; choose the polynomial degree on validation data",
        "Both models overfit training noise; average them on the test set",
        "The line has optimal variance and the high-degree curve underfits",
        "Increase polynomial degree further until training error turns negative",
      ],
      why: "High train + validation error indicates underfitting; near-zero train error with high validation error indicates overfitting.",
    },
  ],

  // Module V · Three ways to classify
  [
    {
      question: "In logistic regression p = 1/(1 + e⁻ᶻ), what probability occurs at z = 0 and what happens if you raise the decision threshold from 0.5 to 0.75?",
      options: [
        "At z = 0, p = 0.5; raising the threshold makes a positive classification harder without changing p",
        "At z = 0, p = 0; raising the threshold lowers every sample's predicted probability",
        "At z = 0, p = 1; raising the threshold classifies more examples as positive",
        "The fitted logistic weights retrain automatically to match 0.75",
      ],
      why: "Since e⁰ = 1, p(0) = 1/2 = 0.5. Raising the cutoff only demands higher confidence before outputting positive; the model's probability stays unchanged.",
    },
    {
      question: "In an unweighted KNN classifier, what trade-off separates K = 1 from a very large K?",
      options: [
        "K = 1 can memorise local noise, while a very large K can smooth away useful boundaries",
        "K = 1 smooths away boundaries, while large K memorises every point",
        "Large K turns KNN into an unsupervised centroid algorithm",
        "K = 1 disables Euclidean distance and splits by Gini impurity",
      ],
      why: "Picking K = 1 follows every single training outlier, whereas picking a huge K lets distant majority points drown out local structure.",
    },
    {
      question: "What do Gini impurity (1 − Σpᵢ²) and Entropy (−Σpᵢ log₂ pᵢ) both score at a pure decision-tree leaf?",
      options: [
        "0",
        "0.5",
        "1.0",
        "Undefined",
      ],
      why: "At a pure leaf, one class has proportion p = 1 and others have 0, giving 1 − 1² = 0 for Gini and −1 log₂(1) = 0 for Entropy.",
    },
    {
      question: "What ensures a fair comparison between Logistic Regression, KNN and a Decision Tree on one dataset?",
      options: [
        "Score all three on the exact same validation folds using the same metric, with each model's preprocessing inside its pipeline",
        "Allow KNN to pick K on the test set while keeping trees unscaled on a separate random split",
        "Compare KNN accuracy against Decision Tree Gini impurity directly",
        "Fit one global scaler across training and test sets together before splitting folds",
      ],
      why: "Identical folds, identical evaluation metrics, and self-contained pipelines guarantee no leakage or split bias skews the winner.",
    },
  ],

  // Module VI · Validation and the confusion matrix
  [
    {
      question: "Why use group or time-aware splits rather than pure random K-fold shuffling when multiple records belong to the same customer or timeline?",
      options: [
        "To keep linked rows together so future or duplicate entity patterns do not leak across validation folds",
        "Because random splitting removes all class imbalance automatically",
        "So every test example is included inside training at least once",
        "To force validation scores to reach 100% accuracy before testing",
      ],
      why: "When rows are linked in time or by group/entity, random folds leak closely correlated observations between train and validation.",
    },
    {
      question: "A model achieves TP = 6, FP = 4, FN = 2 and TN = 8 on 20 cases. What are its precision and recall?",
      options: [
        "Precision = 60%, Recall = 75%",
        "Precision = 75%, Recall = 60%",
        "Precision = 70%, Recall = 80%",
        "Precision = 60%, Recall = 60%",
      ],
      why: "Precision = TP/(TP+FP) = 6/(6+4) = 60%. Recall = TP/(TP+FN) = 6/(6+2) = 75%. Specificity = 8/(8+4) = 66.7%.",
    },
    {
      question: "Which pair correctly defines false positives, false negatives and specificity?",
      options: [
        "FP is a false alarm, FN is a miss, and Specificity = TN/(TN + FP)",
        "FP is a missed real case, FN is a false alarm, and Specificity = TP/(TP + FN)",
        "FP reduces recall's denominator and FN reduces precision's denominator",
        "Specificity measures TP/(TP + FP) regardless of negative examples",
      ],
      why: "False positives raise false alarms on genuine negatives; false negatives miss actual positives; specificity is TN/(TN + FP).",
    },
    {
      question: "In a dataset where 98% of records are negative, why is raw accuracy alone misleading?",
      options: [
        "A majority-class dummy predictor hits 98% accuracy while catching 0% of the rare positive cases",
        "Accuracy ignores true negatives whenever F1 exceeds 0.5",
        "Error rate (1 − accuracy) becomes negative under class imbalance",
        "Stratified K-fold guarantees equal FP and FN counts regardless of threshold",
      ],
      why: "Accuracy treats rare misses as negligible against abundant true negatives; examine precision, recall and F1 instead.",
    },
  ],

  // Module VII · Clustering without labels
  [
    {
      question: "What two steps repeat in K-means until cluster assignments stop changing?",
      options: [
        "Assign every point to its nearest centre, then move each centre to the mean of its assigned points",
        "Split pure nodes by Gini impurity, then prune branches using validation data",
        "Compute z-scores on test rows, then vote using K nearest labelled neighbours",
        "Project points onto PCA axes, then multiply weights using sigmoid thresholds",
      ],
      why: "K-means alternates assigning points to nearest centroids and updating centroids to cluster means until convergence.",
    },
    {
      question: "Setting K equal to the number of rows N reduces K-means inertia to 0. Why is that useless in practice?",
      options: [
        "Every single example gets its own private cluster, achieving zero grouping or segmentation insight",
        "Euclidean distance stops working once inertia hits zero",
        "Inertia only drops to 0 when the dataset has supervised labels y",
        "Agglomerative clustering refuses to run when inertia is below 1",
      ],
      why: "More clusters almost always lower inertia; look for an elbow bend where adding another cluster yields little real improvement.",
    },
    {
      question: "How does complete linkage differ from single linkage in agglomerative clustering?",
      options: [
        "Single linkage measures the nearest point pair across two groups; complete linkage measures the farthest pair",
        "Single linkage cuts from top to bottom; complete linkage requires K-means centroids first",
        "Single linkage drops outliers before merging; complete linkage averages class labels y",
        "Both always produce identical dendrogram merge heights on any dataset",
      ],
      why: "Agglomerative clustering merges bottom-up from singletons: single linkage uses minimum inter-cluster distance, complete linkage uses maximum.",
    },
    {
      question: "Which difference cleanly distinguishes KNN from K-means?",
      options: [
        "KNN needs labelled examples y to classify; K-means discovers K groups without y",
        "K-means uses distance metrics; KNN never depends on feature scaling",
        "KNN merges clusters upward into a dendrogram; K-means draws one hyperplane",
        "K-means tunes thresholds on predict_proba; KNN minimises within-cluster inertia",
      ],
      why: "Both use distances (and benefit from scaling), but KNN is supervised with labels y whereas K-means is unsupervised.",
    },
  ],

  // Module VIII · PCA and ensembles
  [
    {
      question: "Why should features with noticeably different units be scaled before applying PCA?",
      options: [
        "PCA picks directions of largest variance, so raw wide-scale units would dominate principal components",
        "PCA only computes Euclidean distances on integer-encoded cities",
        "Scaling guarantees the first two PCs maximise target class separation",
        "Unscaled numeric arrays cause scikit-learn to run boosting instead",
      ],
      why: "Because PCA maximises remaining orthogonal variance on centred data, large raw scales skew directions unless features are standardised first.",
    },
    {
      question: "Projecting 200 rows with 15 features onto the first two principal components produces what shape, and what role do class labels play?",
      options: [
        "Shape (200, 2); labels are ignored by PCA itself and may only be used afterwards to colour dots",
        "Shape (15, 2); PCA picks components that guarantee 100% classification accuracy",
        "Shape (200, 15); PCA expands coordinates using one-hot columns",
        "Shape (2, 15); labels force orthogonal PCs to align with class means",
      ],
      why: "Two PCs turn 200 × 15 into 200 × 2 combined coordinates; PCA maximises variance without optimising class separation.",
    },
    {
      question: "What extra step distinguishes a Random Forest from ordinary bagging of decision trees?",
      options: [
        "Random Forest also restricts each split to a random subset of candidate features",
        "Random Forest trains trees sequentially where each tree fixes earlier errors",
        "Random Forest drops bootstrap sampling and uses all rows identically",
        "Random Forest replaces leaves with sigmoid probability regressors",
      ],
      why: "Bagging trains independent models on bootstrap samples (with replacement); random forests add random feature subsets at splits to decorrelate trees.",
    },
    {
      question: "Which ensemble family trains weak learners sequentially so later models correct mistakes made earlier?",
      options: [
        "Boosting",
        "Bagging",
        "Agglomerative linkage",
        "PCA projection",
      ],
      why: "Bagging fits models independently in parallel to reduce variance, whereas boosting fits learners in sequence to correct earlier errors.",
    },
  ],

  // Module IX · Neurons and deployment
  [
    {
      question: "Why can an MLP learn the XOR pattern while a single threshold perceptron cannot?",
      options: [
        "A perceptron applies a threshold to one linear score w·x + b; an MLP uses hidden layers with nonlinear activations",
        "A single perceptron ignores the bias term b during gradient descent",
        "An MLP replaces nonlinear activations with a single decision stump",
        "XOR has three target classes that require K-means clustering first",
      ],
      why: "One hyperplane cannot separate XOR; combining nonlinear hidden units allows an MLP to compose multiple boundaries.",
    },
    {
      question: "What does MLPClassifier(hidden_layer_sizes=(8, 4)) construct, and why scale numeric inputs before training it?",
      options: [
        "Two hidden layers of 8 and 4 neurons; scaling numeric inputs keeps weight optimisation stable",
        "Eight outputs across four target folds; scaling prevents decision-tree purity collapse",
        "Four parallel bagged perceptrons; scaling forces weights into [0, 1]",
        "One layer of 12 clusters; scaling eliminates the need for joblib persistence",
      ],
      why: "The tuple (8, 4) sets hidden layer widths of 8 and 4 neurons, and scaled features prevent poorly conditioned gradients during training.",
    },
    {
      question: "When serving a saved model with joblib or pickle, which checks belong in your prediction script?",
      options: [
        "Load only a trusted file, validate input column names, units and types, and verify predictions on a known example",
        "Skip schema validation as long as the incoming array length is divisible by 2",
        "Download unverified third-party pickle blobs directly from unknown user inputs",
        "Re-fit a fresh scaler on each single test row before passing it to the loaded classifier",
      ],
      why: "Persisting the whole pipeline prevents train/serve skew, loading only trusted artifacts prevents code-execution risks, and verifying known rows catches column or unit mismatches.",
    },
    {
      question: "After verifying that a saved scikit-learn pipeline loads and predicts accurately at launch, what should you monitor over time?",
      options: [
        "Watch incoming production features and predictions for data drift",
        "Refit PCA components on test labels every hour",
        "Raise the classification threshold randomly whenever CPU usage rises",
        "Strip column names before inference to reduce memory usage",
      ],
      why: "Real-world inputs can drift away from training distributions even when code and model artifacts stay unchanged.",
    },
  ],
];
