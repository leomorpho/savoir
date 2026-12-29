# How learning signals travel

**A gradient gives a local direction, not a safe step size. Learning also depends on how that signal reaches each weight.**

## How it works

Gradient descent adjusts weights against the loss's slope. A step that is too large can overshoot a minimum and diverge, especially where curvature is steep. A smaller learning rate can restore stable progress.

## What to check

**Backpropagation** applies the chain rule backward through the model. It reuses gradients at each layer instead of separately recomputing every weight's effect. Signals along multiple paths add; along a single path their factors multiply.

Repeated small factors can make an early layer's signal almost vanish. Adding depth does not automatically make all layers learn equally well. An additive shortcut can give gradients a less obstructed route, although it does not guarantee stable training.

Training also differs from prediction. Dropout randomly removes activations during training; inverted dropout scales the survivors to preserve their expected size, then disables the removal at inference. Batch normalization usually uses current-batch statistics in training and stored statistics in inference. The same input can therefore produce different outputs if the model is left in the wrong mode.
