# Ready, alive and draining differ

**Readiness controls traffic; liveness controls restart; draining controls departure.** Mixing them turns ordinary startup and shutdown into failures.

## Replacing a copy

A new copy loads its data before it can serve, and then the old copy is told to stop. Watch which customers fail.

![Change Rule between Running, Ready and Restart. A new copy loads boxes while customers walk up to it and to the old copy.](lab:swap)

A running process is not yet a ready one, and a stopping one should get no new work. A slow start is not a fault: restarting it only starts the loading again.

## On shutdown

Stop taking new work, withdraw from discovery (the list of current copies) and finish what is in flight within the termination deadline. Callers may take a while to notice, so allow for that too. Work beyond the deadline can be killed, so it must be safe to interrupt.

A shared dependency outage is often a poor reason to restart every process: restarting adds work and repairs nothing.
