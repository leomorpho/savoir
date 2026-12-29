# A profile shows what was sampled

**Match the measurement to the time you want to explain.** A CPU profile shows where sampled execution occurs, not where all wall-clock time goes.

## How it works

In a CPU flame graph, width represents accumulated sample weight for a stack, not the duration of one call. A wide box may be called often rather than be slow each time. A service waiting on a lock, disk or network can be slow while its CPU graph looks unremarkable. Off-CPU analysis captures blocked time and the paths leading into waits.

Sampling at a fixed frequency can repeatedly hit the same phase of a periodic workload and miss others. Varying sampling or using other measurements helps test that bias. Check workload representativeness and collection overhead before treating a profile as a full explanation.

## What to check

Kernel instrumentation can expose otherwise hidden behavior. A verifier can restrict a supplied program so it satisfies safety rules, but acceptance does not certify that the measurement answers the right question. Interpretation, permissions, overhead and data quality remain separate responsibilities.
