# Choose what the design must protect

**Pick the few requirements that decide the design, and set acceptable limits for the rest.** If everything is essential, someone else pays for the hidden trade.

## Two qualities that pull apart

A shop keeps copies of its data close to buyers, so answers are fast. The copies update each other a moment later. Watch the last seat.

![Two buyers ask for the last seat. Change whether the data lives in one place or in two copies.](lab:seat)

Copies give speed and give up exactness at that moment. One database is exact and makes far buyers wait. Neither is best: a public like count may lag, but a last seat may not be sold twice. So say for each feature what must be true.

## Make a quality testable

"Fast" gives nothing to choose by. State the operation, the load, the delay you accept and what happens on failure. Turn "ship weekly" into making small changes easy to test and deploy. Security and recovery need minimums even if nobody asks.

List the reads and writes before picking storage, and test the riskiest assumption first. Record why one option won and what it gave up. Automate checks for the limits you can measure, such as which parts may import which. A passing check protects only what it measures.
