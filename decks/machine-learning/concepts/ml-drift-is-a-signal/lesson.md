# Drift is a signal, not a verdict

**Monitor inputs and predictions before labels arrive, but use outcomes to establish accuracy. Drift can exist without obvious input changes.**

## How it works

Production labels may arrive weeks later. Missing-value rates, feature distributions and output-score distributions can flag changes immediately. Compare against an appropriate reference and investigate; a change may be harmless, seasonal or a broken pipeline.

Set <kbd>What changes</kbd> and watch whether the payments leave last month's rings, and which ones turn red.

![Payments stacked by size fill rings left by last month. Choose what changes: nothing, the inputs, or the true fraud rule. Labels later show which payments the model judges wrong.](lab:drift)

When only the rule moves, the inputs look the same and only outcomes show the damage.

## What to check

**Concept drift** changes the relationship between inputs and outcomes. A fraud pattern can change while the measured input distribution stays similar. Conversely, an input distribution can shift while the model remains accurate.

Once labels arrive, check performance on recent data and important slices. A stable unlabeled dashboard cannot certify quality.

Also compare training and serving features. Different parsing, defaults or transformations can make the deployed input differ from what the model learned. Log the feature values actually used in production, and build training rows from what was known at that moment. Still check for missing data and late updates.
