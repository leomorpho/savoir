# Offline evidence and live behavior

**Offline results test recorded cases. A release also needs evidence about live behavior, important slices and the systems that consume the predictions.**

## How it works

Historical examples reflect earlier collection and decision policies. The offline metric is a proxy for the real outcome, so a model can win the proxy and lose with users.

A **shadow** deployment runs on real requests without showing its outputs or allowing its side effects. It can test latency, failures and output differences. It cannot show how people respond to those outputs.

## What to check

A **canary** exposes a small, monitored share of live traffic. It can reveal user effects while limiting exposure; it still requires clear stop conditions and a way back. Randomized online comparisons help separate model effects from changes in traffic.

Break results down by meaningful conditions. A better average can conceal serious regressions in a small group. Document intended uses, excluded uses, evaluation data and known limitations.

Predictions often become inputs to other systems. Record those consumers and output contracts. A score change can break a downstream threshold even when the new model's own metric improves.
