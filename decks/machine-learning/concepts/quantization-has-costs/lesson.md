# Lower precision has costs

**Lower precision saves bytes. Its speedup and accuracy depend on what is quantized and what still limits execution.**

## How it works

Quantization allows only a few **levels**. Each real value snaps to the nearest one. Change <kbd>Largest value</kbd> and watch what happens to the five small values.

![Five small values snap to the nearest of eight levels on one scale. Choose an ordinary or a huge largest value and see whether small values merge.](lab:outlier)

One extreme value stretches the shared scale, so different small values can collapse into one. Finer scales or special handling of outliers reduce this, at a cost.

## What to check

**Weight-only** quantization shrinks the stored weights. It does not by itself shrink activations (values computed on the way) or the key-value cache (saved attention data).

Smaller weights can help a model that waits to read them from memory. Weights may be unpacked to higher precision before multiplication. When math, cache traffic or unpacking takes most of the time, the speedup is far below the size ratio.

Measure the exact scheme on representative tasks and workloads. Smaller files, lower memory use and faster replies are not interchangeable measurements.
