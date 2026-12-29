# Serving can be limited by bytes

**A model can spend more time moving weights than doing arithmetic. Optimize the resource that limits the actual workload.**

## How it works

A graphics processor has both an arithmetic rate and a memory bandwidth. Arithmetic intensity is the amount of computation done per byte moved. A low-intensity operation can finish no faster than its data can arrive.

## What to check

During small-batch decoding, a dense language model reads large weights to produce only a few tokens. Its ideal bandwidth ceiling is bounded by bandwidth divided by weight bytes read per step; other work makes actual speed lower.

Batching uses the same loaded weights for several requests, increasing work per weight byte. Enough batching can shift the bottleneck toward compute. A kernel that accelerates multiplication may help little before that shift.

Prompt processing often has more parallel work than single-stream token generation. Benchmark both phases and representative batch sizes. Hardware peak arithmetic alone cannot predict latency, and high total throughput does not imply a fast response for each user.
