# An untouched test is evidence

**Use validation to choose, and an untouched test to report. Repeated choices learn the validation set's luck.**

## How it works

A score estimates performance from a finite sample, so it is noisy. Among many candidates, the winner is more likely to have benefited from favorable noise. Trying more variants can raise the best score without improving the underlying system.

Cross-validation rotates held-out folds, training a separate model on the remaining folds. It uses limited data well, but each fit sees less than the full dataset. More folds cost more training and do not guarantee a more stable estimate because the training sets overlap.

## Which score goes in the report?

Three models do equally well in the long run. Watch which set supplies the winner's score.

![Rows of right and wrong answers for three models. Choose which set of cases is counted in the report for the winner.](lab:demo)

Here the winner got five right on the first set and three on the second. A fresh score can also be higher. What matters is keeping it out of the choice.

## What to check

Keep final evaluation cases outside every tuning decision, including feature selection and preprocessing choices. If a result causes another change, that set has become development data.

For close model comparisons, use the same cases and inspect paired outcomes. A small headline gap does not reveal its uncertainty or where failures moved. Check important subgroups too.

Benchmark labels can be wrong or ambiguous. Near that ceiling, tiny score differences may reflect the answer key or sampling noise rather than useful progress.
