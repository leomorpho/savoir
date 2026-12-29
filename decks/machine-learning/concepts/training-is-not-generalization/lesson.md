# Training fit and new cases

**Judge a model on new cases. Training error shows what it fitted, not whether it learned a rule that travels.**

## How it works

A simple model may miss a real pattern even in training. This is **bias**: a systematic limitation. A highly flexible model may follow accidental details and change greatly with a different training sample. This is **variance**.

For squared prediction error, expected error can be separated into noise that inputs cannot resolve, squared bias, and variance. More data cannot remove genuinely unpredictable noise.

## What to check

Read learning curves. High, similar training and validation errors suggest underfitting: improve the features, model or optimization before simply collecting more of the same data. Low training error with much higher validation error suggests overfitting; more representative data or regularization can help.

Early stopping uses validation performance to stop before further training worsens generalization; its stopping point is another development choice.

These are diagnoses, not guarantees. Distribution changes and leakage can create misleading curves.

Nor does test error always rise once training becomes perfect. Some large models improve again beyond that point, called double descent. Test the actual model and data instead of treating model size as a universal rule.
