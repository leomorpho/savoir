# Copies and lost writes

Data is copied to several machines, so that one can die. **A confirmed write is only as safe as the number of copies that had it when it was confirmed.**

## When is it confirmed?

Often a **leader** takes writes and sends them to **followers**. It can say "saved" at different moments:

- **After saving it itself.** Fast. If its machine is lost before the followers receive the write, the write is gone, though the writer was told it was saved.
- **After some followers have it too.** The write survives losing the leader, if one of those followers takes over.
- **After all followers have it.** Safest, but one slow or dead follower stops all writes.

A common middle way waits for a **majority**, more than half of the copies.

## The price

Waiting for more copies makes each write slower. And if too few copies can be reached, writes must be refused. Confirming anyway would break the promise.

"We keep three copies" says where data ends up, not what was true when you were told it was saved.
