# Idempotency keys

**Reuse the same ID on every try and save it with the work.** The ID, called an **idempotency key**, says "this is the same request as before".

## Saving them together

The service that does the work keeps a table of keys it has handled, each with its result.

A **transaction** is a group of changes that all happen or none do. Write the key and the effect, say the new order, in one transaction. Then "the key is there" means "the work was done".

With separate writes, a crash can leave just one. The shop always reuses the ID. How should the bank write so the order is charged once after a crash?

![The bank crashes while handling the first try. The shop retries with the same ID. Use Bank writes to see which changes survive the crash.](lab:crash)

Noting first is no better: the repeat is told the work is done, and it never was.

## The network does not do this for you

A reliable connection removes duplicates only within itself. A second click or a retry on a new connection looks new. The bank saves the ID and charge together. Can it spot the repeat when its reply is lost?

![The first reply gets lost, so the shop tries again. Change Order ID to see when the bank recognises the same payment.](lab:reply)

## Checking first is not enough

Two copies of a request can arrive together. Both look, find nothing, and both act.

Make the database refuse a second copy of the key: a **unique** column. Whoever writes it first does the work. The other fails and returns the first result, or says "in progress".

## On a repeat

Return the saved result, not a bare "already done": the caller still needs the order number. If the same key arrives with different contents, reject it as a mistake.
