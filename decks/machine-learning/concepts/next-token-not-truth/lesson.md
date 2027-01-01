# Next-token probability is not truth

**A language model predicts plausible next tokens. That objective does not guarantee a true statement or the best whole answer.**

## How it works

A text's probability factors into successive next-token probabilities, each conditioned on earlier tokens. The model turns its current representation into vocabulary scores and uses softmax to form a distribution.

## Counted, not checked

Suppose a tiny model saw ten sentences naming a capital. Each sentence widens one branch. The ball takes the widest branch.

![Training sentences flow into two branches, which widen with their number, and a ball takes the widest. Choose which city the sentences name more often.](lab:demo)

The model follows what was written most often. Nothing in that step asks whether it is true.

## What to check

Next-token targets come from the text itself, a form of self-supervised learning. No person must label each next word.

Generation chooses from that distribution and repeats. Greedy decoding always takes the locally most likely token; it need not find the most probable whole sequence. Nor is the most probable sequence necessarily the most helpful or natural open-ended response.

Sampling permits variety. Changing the sampling rule changes outputs, not the learned facts. A rarer fact may have weak training evidence, yet the model can still produce fluent, confident text about it. Verify factual claims against evidence.

Temperature rescales token scores before softmax: lower values concentrate probability. Top-p sampling keeps a high-probability set reaching a chosen cumulative mass before sampling.

Examples in the prompt can change behavior through **in-context learning** while weights stay fixed. Intermediate generated steps can give later predictions useful working context, but they can also contain errors. A long explanation or a confident probability is not a correctness certificate.
