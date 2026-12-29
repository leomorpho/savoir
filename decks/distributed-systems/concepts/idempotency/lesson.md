# Idempotency keys

**An ID makes a repeated request safe only if the ID and the effect are saved together.** The ID, called an **idempotency key**, says "this is the same request as before".

## Saving them together

The service that does the work keeps a table of keys it has handled, each with its result.

A **transaction** is a group of changes that all happen or none do. Write the key and the effect, say the new order, in one transaction. Then "the key is there" means "the work was done".

Save them separately and a crash between leaves a lie: an effect with no key, so the repeat acts again, or a key with no effect, so the work is never done.

## The network does not do this for you

A reliable connection removes duplicates only within itself. A second click, or a retry on a new connection, is a new request to it. Only the service that does the work can recognise the repeat.

## Checking first is not enough

Two copies of a request can arrive together. Both look, find nothing, and both act.

Make the database refuse a second copy of the key: a **unique** column. Whoever writes it first does the work. The other fails and returns the first result, or says "in progress".

## On a repeat

Return the saved result, not a bare "already done": the caller still needs the order number. If the same key arrives with different contents, reject it as a mistake.
