# How far to trust a clock

A clock cannot name the exact moment. **Even a well-kept clock only gives a range that holds the true time. If two ranges overlap, the timestamps cannot say which event came first.**

## Close is not exact

Machines keep correcting their clocks against better ones. Afterwards they agree closely, and it is tempting to sort events by **timestamp**, the time the clock showed.

But each clock is still a little off, in its own direction. Two events can be closer together than that error. Then the one that happened second can carry the earlier stamp.

So read a stamp as "somewhere between this and this". Ranges that do not touch give a sure order. Ranges that overlap give none.

## Waiting out the doubt

A system that needs the real order can pay with time. It stamps a change with the latest end of its range, then waits until its clock is sure that moment has passed. Only then does it confirm the change.

Anything that starts after the confirmation now gets a later stamp. Better clocks give narrower ranges, so the wait is shorter. It never reaches zero.

Some systems instead pair the clock with a counter, so that a cause never gets a later stamp than its effect.

![Two clock ranges share one horizontal time scale and grid. Their red overlap marks times compatible with either event order. Narrower error or a larger event gap can separate them. A third bar shows whether confirmation waits until the uncertainty bound has passed instead of confirming while its timestamp might still be future.](lab:trace)

## In Google Cloud Spanner

Spanner's clock, **TrueTime**, reports time with a small, bounded uncertainty. Before a transaction's commit becomes visible, Spanner waits until that uncertainty has passed, so its timestamp is in the past on every server. This **commit wait** typically takes a few milliseconds.
