# Detection evidence

**An alert is evidence to investigate, not a verdict.** When incidents are rare, a small false-alarm rate across many ordinary events can still produce mostly benign alerts.

## The boundary

Write the detection's purpose, required telemetry, expected signals and blind spots. A rule that cannot observe an event cannot establish that it never happened. Missing or delayed telemetry should be visible rather than interpreted as safety.

## Apply it

Version detection rules, review changes, and test both representative incidents and benign behaviour. Keep rollback possible and validate after changes to the logging pipeline. Portable rules help reuse, but field meanings and data quality still vary across backends.

Correlating related events can strengthen evidence when each event alone is common. The relationship must have a reason: shared identity, resource and plausible ordering matter more than merely occurring close together. Track investigation outcomes so tuning reflects actual usefulness and manageable analyst workload, while preserving the stated detection goal.
