# Training fit and new cases

**Judge a model on new cases. Training error shows what it fitted, not whether it learned a rule that travels.**

## How it works

A simple model may miss a real pattern even in training. This is **bias**: a systematic limitation. A highly flexible model may follow accidental details and change greatly with a different training sample. This is **variance**.

For squared prediction error, expected error can be separated into noise that inputs cannot resolve, squared bias, and variance. More data cannot remove genuinely unpredictable noise.

Watch the tree fit the round points before the diamonds appear.

![Change tree depth on Iris petal measurements. Decision regions fit training points, then held-out diamonds appear; red crosses reveal errors the training fit concealed.](lab:demo)

Here, full depth fits every training point but makes more held-out errors than two levels. This illustrates a possible failure, not a rule that deeper models always lose. These cases are validation data because we use them to choose.

## What to check

Read learning curves. High, similar training and validation errors suggest underfitting: improve the features, model or optimization before simply collecting more of the same data. Low training error with much higher validation error suggests overfitting; more representative data or regularization can help.

Early stopping uses validation performance to stop before further training worsens generalization; its stopping point is another development choice.

These are diagnoses, not guarantees. Distribution changes and leakage can create misleading curves.

Test error need not rise after exact training fit. Some models improve again, called double descent. Measure the actual behavior.

Data: [Iris, R. A. Fisher, UCI](https://archive.ics.uci.edu/dataset/53/iris), CC BY 4.0, scikit-learn copy. Each fixed sample uses 16 training and 24 validation flowers; source row numbers accompany the data.
