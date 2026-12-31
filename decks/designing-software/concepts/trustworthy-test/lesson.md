# A flaky alarm loses its meaning

**A test gate is useful only when its failures deserve attention.** A **flaky** test passes and fails without a code change, and teaches people to ignore red.

## Rerun until green

Change 1 is good, but a flaky test fails on it. Change 2 has a real **race**: a bug that depends on timing, so its test fails only sometimes.

![Change what happens on a red test, rerun or read it, and watch which changes reach users.](lab:gate)

A rerun can help to study a failure. Accepting the first green result hides the evidence. A flaky failure may also be a real race.

## Repair the gate

Record each failure. **Quarantine** a known flaky test: it still runs and reports, but no longer blocks. Give it an owner and a deadline. Its protection is gone meanwhile.

The usual causes are state left over from an earlier test, real clocks, fixed sleeps, random values and shared resources. Reset state, control time and seeds, and wait for a real condition with a time limit.

In a large suite, many small failure chances add up, because one failure turns the whole run red.
