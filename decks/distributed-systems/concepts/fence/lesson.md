# Fencing tokens

A worker that stalls can lose its lock without noticing, then save over newer work. The worker cannot detect this itself. **The storage has to reject old saves**, using a number that goes up each time the lock is granted.

## How it works

A **lock** lets one worker at a time change something. Locks usually expire, so that a crashed worker does not block everyone forever. That creates a gap:

- Blue takes the lock and then stalls, for example during a long memory cleanup.
- The lock expires. Red takes it and saves newer work.
- Blue resumes, still believes it holds the lock, and saves over Red.

Checking the lock again just before saving makes the gap smaller but does not close it. Blue can stall between the check and the save.

A **fencing token** closes it. Each time the lock is granted, the lock service hands out a higher number. The worker sends that number with every save. Storage remembers the highest number it has accepted and **rejects anything lower**.

Delay grant 7 until after 8. Predict which value survives. Deliver the saves, then change the storage rule and replay the same delay.

![Three packets start in grant order. Delay one and switch the store between accepting every save and rejecting older grants. Watch the stored number after each delivery.](lab:delay)

## What to remember

- An equal token is fine: the same holder is saving again.
- A skipped number is fine: some holder never saved.
- If the storage cannot check tokens, a lock alone does not protect it.
