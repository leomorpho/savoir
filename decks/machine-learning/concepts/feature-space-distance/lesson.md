# Feature geometry matters

**An input's representation changes which cases look close and which patterns are easy to learn. More columns can make learning harder.**

## How it works

A nearest-neighbor model predicts from the closest known example, with distance measured over all columns. Watch which flower is closest when a meaningless column joins.

![Flowers placed by petal width, then also by a random sticker number. A circle around a new flower grows to its nearest neighbor.](lab:demo)

Here the sticker changes the guess, as written and after scaling. Nearest neighbor cannot ignore a column. Large numbers count for more, so changing a unit changes distances. **Scaling** puts columns on an equal spread, which also gives a useless column an equal say.

## What to check

Adding independent, unhelpful dimensions spreads examples thinly. To find the same share of the data, a neighborhood must cover more of each dimension, so nearest examples may no longer be local.

A decision tree splits one column at a time. Rescaling a column without changing its order usually leaves the available splits unchanged. Trees handle named columns and irregular thresholds naturally, which helps explain why tree ensembles are strong baselines on many medium-sized tables. No model family wins every dataset.

A **kernel** computes similarity as an inner product in an implicit feature space. It avoids listing that space's coordinates, but pairwise similarities get expensive as examples grow.

Data: [Iris, R. A. Fisher, UCI](https://archive.ics.uci.edu/dataset/53/iris), CC BY 4.0, scikit-learn copy. Sticker numbers are made up, and these small samples were picked to show the effect.
