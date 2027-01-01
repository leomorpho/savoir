# Offline evidence and live behavior

**Offline results test recorded cases. A release also needs evidence about live behavior, important slices and the systems that consume the predictions.**

## How it works

Recorded examples reflect how data was collected and decided before. The offline score is a stand-in for the real outcome, so a model can win the score and lose with users.

A **shadow** deployment runs on real requests without showing its outputs or allowing its side effects. It can test latency, failures and output differences. It cannot show how people respond to those outputs.

## What to check

Change <kbd>Release</kbd> and watch which faces change.

![The new model has a better offline score. Choose a shadow run, a few live users or everyone. Only answers that reach users change their faces, and a small group is hurt.](lab:release)

Only exposed users show how people respond, and they also carry the risk.

A **canary** exposes a small, monitored share of live traffic. It can reveal user effects while limiting exposure; it still requires clear stop conditions and a way back. Comparing randomly chosen groups helps separate the model's effect from changes in traffic.

Break results down by meaningful conditions. A better average can conceal serious regressions in a small group. Document intended uses, excluded uses, evaluation data and known limitations.

Other systems often read the predictions. Record which ones and what they expect. A shifted score can break their thresholds even when the model's own score improves.
