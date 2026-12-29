# Drift is a signal, not a verdict

**Monitor inputs and predictions before labels arrive, but use outcomes to establish accuracy. Drift can exist without obvious input changes.**

## How it works

Production labels may arrive weeks later. Missing-value rates, feature distributions and output-score distributions can flag changes immediately. Compare against an appropriate reference and investigate; a change may be harmless, seasonal or a broken pipeline.

## What to check

**Concept drift** changes the relationship between inputs and outcomes. A fraud pattern can change while the measured input distribution stays similar. Conversely, an input distribution can shift while the model remains accurate.

Once labels arrive, check performance on recent data and important slices. A stable unlabeled dashboard cannot certify quality.

Also compare training and serving features. Different parsing, defaults or transformations can make the deployed input differ from what the model learned. Logging the feature values actually used at serving time and constructing point-in-time training rows helps expose this skew. It does not replace checks for missing data, late updates and transformation consistency.
