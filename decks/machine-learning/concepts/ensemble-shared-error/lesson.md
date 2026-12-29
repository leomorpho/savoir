# Averaging cannot erase shared error

**Averaging helps when models make different errors. The error they share survives the vote.**

## How it works

Models fitted to different samples can fluctuate around a useful rule. Averaging their predictions can cancel some of those fluctuations and reduce variance.

## What to check

But if all predictors miss the same feature or learn the same misleading pattern, adding more of them repeats the mistake. For equally variable predictions with a fixed positive pairwise correlation, average variance approaches a nonzero floor determined by that shared correlation.

Diversity must matter to the task. Training the same model many times may change little. Different samples, randomized feature choices or complementary model families can reduce shared errors, but diversity alone does not make a weak predictor useful.

Evaluate the ensemble on new cases and important slices. A consensus can be stable and wrong, particularly when every member learned from the same biased data. More votes establish agreement, not truth.
