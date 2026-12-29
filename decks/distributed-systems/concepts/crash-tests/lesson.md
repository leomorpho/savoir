# Crash it on purpose

**Passing tests show that the code works when nothing goes wrong, unless the tests make something go wrong.** A system is only known to survive the failures you have tried.

## Break it between steps

Around every outside effect there are moments to crash at: **before** it, **after** it but before it is recorded, and **after** recording. The middle one finds the most bugs.

Also deliver a message twice, at the same time. Freeze a worker, let another take over, then wake the first. Make an outside call slow, refused or broken off.

## Check what must always hold

After each test, check rules that no failure may break: one charge per order, no order lost, nothing stuck forever.

## Old records against new code

To test a change to replayed code, replay **saved histories** of real runs through the new version. Fresh test runs cannot find this: they have no old decisions.

A pass covers only the histories you tried.

## Be able to repeat it

A failure you cannot reproduce is hard to fix. Control the random choices, the clock and the order of events, and note the **seed**, the number that generated them.

![A run over two stepping stones, a crash wedge, the outside effects and an old history. Change the three settings, then run.](lab:trace)

## In Temporal

The Python testing docs recommend replaying histories of recent open and closed **workflows** (long runs) in the automated checks, and failing on any error.
