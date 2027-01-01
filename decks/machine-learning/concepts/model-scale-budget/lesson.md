# Training scale and lifetime cost

**Choose model size, training data and serving cost together. The cheapest model to train for a quality target may be expensive to use repeatedly.**

## How it works

Empirical scaling laws often describe loss improving roughly as a power law in model size, data or compute over a measured range. Returns diminish; these are observed trends, not promises for every task or data source.

Both models pass the same test. Watch the bills after training and again after serving.

![Trace the two bills as more batches arrive. Purple starts lower but rises twice as fast. Move the workload marker between one, two and four batches to see the lines cross.](lab:compare)

Only compare costs after both models meet the target. Use the expected traffic over their whole life.

## What to check

A training budget must buy both parameters and enough useful examples. Making a model larger while starving it of data can spend compute badly. Good data, deduplication and filtering can matter as much as raw token count; repeated low-quality text is not equivalent to new useful evidence.

Heavy serving changes the optimum. A smaller model trained longer may reach a needed quality level and use fewer resources on every later request. Repeated savings can repay extra training work.

Measure the full workload: expected demand, required quality, prompt and output lengths, hardware and latency. Do not transplant one published compute optimum into a different lifetime-cost problem.
