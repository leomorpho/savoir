# A flaky alarm loses its meaning

**A test gate is useful only when its failures deserve attention.** Frequent false alarms train people to ignore real defects.

## Find the nondeterminism

A test that passes alone but fails after another often inherits leaked state. Other common causes are real clocks, fixed sleeps, uncontrolled randomness and shared resources. Reset state, control time and seeds, and wait for a meaningful condition with a bound rather than guessing a delay.

Adding many independently flaky tests makes the whole suite more likely to fail spuriously: any one failure can turn the run red. A low per-test failure rate is not enough when the suite is large.

## Repair the gate

Record the failure and investigate it. Quarantine a known flaky test from the blocking gate with a named owner and a deadline while preserving visibility of its result. Quarantine is temporary loss of coverage, not a fix.

Reruns can help diagnose intermittency, but silently accepting the first green result hides evidence. A flaky failure can also reveal a real race. Keep enough logs and reproduction inputs to tell the difference.
