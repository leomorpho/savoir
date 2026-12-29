# Feature geometry matters

**An input's representation changes which cases look close and which patterns are easy to learn. More columns can make learning harder.**

## How it works

A nearest-neighbor model predicts using nearby examples. If income is measured in thousands and age in years, changing income's units changes distances unless the features are scaled appropriately.

## What to check

Adding independent, unhelpful dimensions spreads examples thinly. To find the same share of the data, a neighborhood must cover more of each dimension. Nearest examples may no longer be meaningfully local.

A decision tree splits one column at a time. Rescaling a column without changing its order usually leaves the available splits unchanged. Trees can naturally use named columns and irregular thresholds, which helps explain why tree ensembles are strong baselines on many medium-sized tables. No model family wins every dataset.

A kernel is another representation choice: it computes similarity as an inner product in an implicit feature space. It avoids explicitly listing that space's coordinates, but handling pairwise similarities can become expensive as the number of examples grows.
