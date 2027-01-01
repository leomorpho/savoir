# Fine-tuning can forget

**Fine-tuning changes shared behavior. Protect and retest the abilities you want to keep, not only the new task.**

## How it works

Training on a narrow dataset moves shared weights toward that dataset's loss. Nothing automatically preserves an old skill absent from the objective. This is catastrophic forgetting when the loss of earlier ability is substantial.

Mixing representative old tasks into training, using smaller updates and limiting trainable parameters can reduce the risk. None guarantees preservation: evaluate both the target task and important retained abilities.

Imagine just one shared weight. Each skill works over a range of values. Watch which range the weight leaves as the training mix changes.

![A single pointer moves across two test ranges. Code passes on the left, invoices on the right. Switch the training mix and see whether the pointer lands inside one range or both.](lab:compare)

These are example results. Mixing in old tasks can help, but only a fresh test tells you what survived.

## What to check

A **low-rank adapter** freezes a large weight matrix and adds an update represented by two thin factors. It trains far fewer numbers when the rank is small, but constrains the possible update. Raising rank increases flexibility and parameter cost.

Frozen weights still occupy memory and must be used for the forward pass. Keeping the base weights at low precision while training small higher-precision adapters saves storage, but activations and training state still consume memory.

A trained adapter can often be merged by adding its update to the base matrix, avoiding a separate adapter step during serving.

Preference training also optimizes a chosen signal, often a model fitted to human comparisons. Improving that proxy does not by itself prove every behavior improved.
