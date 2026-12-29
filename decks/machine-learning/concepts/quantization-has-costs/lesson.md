# Lower precision has costs

**Lower precision saves bytes. Its speedup and accuracy depend on what is quantized and what still limits execution.**

## How it works

Quantization maps many real values to a smaller set of levels. Weight-only quantization reduces stored weight bytes, which can help a bandwidth-limited decoder. It does not automatically shrink activations or the key-value cache.

## What to check

The weights may be unpacked into a higher precision before multiplication. When arithmetic, cache traffic or unpacking dominates, reducing weight storage gives much less speedup than its size ratio suggests. Compute-bound prompt processing may gain little from this weight-only scheme.

Accuracy can change too. If one extreme activation sets the scale for a whole tensor, nearby small values may collapse to the same quantized level. Per-channel scales or special handling of outliers can reduce that problem, with their own costs.

Measure the exact precision scheme on representative tasks and workloads. A smaller checkpoint, lower memory use and faster generation are related possibilities, not interchangeable measurements.
