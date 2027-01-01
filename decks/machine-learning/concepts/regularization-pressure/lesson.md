# Regularization changes the fit

**Regularization trades some training fit for a preference among possible rules. Too much can erase useful signal.**

## How it works

A penalty makes large weights costly, so training compromises between fitting labels and keeping weights small. Watch the line's slope, then its misses on new flowers.

![A line predicting petal width from petal length. A spring-like penalty pulls its slope toward flat, then new flowers show how far the line misses them.](lab:demo)

Here a mild penalty misses new flowers less than none, while a strong one misses them most. This small sample was picked to show the effect; a penalty does not always help.

An **L2** penalty uses squared weight sizes, as the model does. It usually shrinks weights without setting them exactly to zero. An **L1** penalty uses absolute sizes and can remove weak weights entirely. Read as probabilities, these are Gaussian and Laplace preferences, or priors, on the weights.

## What to check

Choose penalty strength on validation data, not by training error.

Units matter: a coefficient for kilometers must be larger than one for meters to express the same effect. Without comparable feature scales, the penalty treats equal effects differently.

With perfectly separated classes, unpenalized logistic regression can keep increasing weights to drive log loss toward zero, with no finite best set.

Data: [Iris, R. A. Fisher, UCI](https://archive.ics.uci.edu/dataset/53/iris), CC BY 4.0, scikit-learn copy.
