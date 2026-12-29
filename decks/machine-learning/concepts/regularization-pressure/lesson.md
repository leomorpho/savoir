# Regularization changes the fit

**Regularization trades some training fit for a preference among possible rules. Too much can erase useful signal.**

## How it works

Many sets of weights fit the examples. A penalty makes large or complicated weights costly, so training chooses a compromise between fitting labels and satisfying the preference.

An **L2** penalty uses squared weight sizes. It usually shrinks weights without setting them exactly to zero. An **L1** penalty uses absolute sizes and can remove weak weights entirely. In a probabilistic interpretation, these correspond to Gaussian and Laplace preferences, or priors, on the weights.

## What to check

Penalty strength is chosen on validation data, not by how little training error remains. A stronger penalty can reduce overfitting but eventually causes underfitting.

Units matter: a coefficient for kilometers must be larger than one for meters to express the same effect. Without comparable feature scales, the penalty treats equivalent effects differently.

Even an apparently easy classification problem can need a constraint. With perfectly separated classes, unpenalized logistic regression can keep increasing weight magnitudes to drive log loss toward zero, without a finite best set of weights.
