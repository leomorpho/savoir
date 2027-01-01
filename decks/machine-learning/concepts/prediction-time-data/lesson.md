# Only information available then

**Evaluate using only information available at the moment a prediction would be made. Split data to match the cases the deployed model will face.**

## How it works

A cancellation predictor at signup cannot use a survey completed after cancellation. Such a feature leaks the answer, even if it lives in a legitimate database column.

Rows can leak across a split too. If many records belong to the same patient, a random split lets the model recognize people seen in training. To predict for new patients, keep each patient's records in one split.

## Replaying a delivery

At 10:00 a shop predicts a late delivery. Watch which records the live system can read.

![Select a record for the replay. A clock marks prediction time and a later record reaches an empty place in the live view.](lab:demo)

A record can describe an earlier event yet reach the database too late. Use the time it became available.

## What to check

For future predictions, train on the past and evaluate on later periods. Randomly mixing dates can give the model information from the future.

Fit preprocessing, including scaling, missing-value rules and feature selection, using training data alone within each split. Validation values must not influence the fitted transformation.

For text benchmarks, exact duplicate removal is not enough: translated or paraphrased test questions may still have appeared in training. Audit meaning and provenance as well as matching words.
