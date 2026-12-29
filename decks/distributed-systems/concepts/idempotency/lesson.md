# Idempotency keys

**An ID makes a repeated request safe only if the ID and the effect are saved together.** The ID, called an **idempotency key**, says "this is the same request as before".

## Saving them together

The service that does the work keeps a table of keys it has handled, each with its result.

A **transaction** is a group of changes that all happen or none do. Write the key and the effect, say the new order, in one transaction. Then "the key is there" means "the work was done".

Save them separately and a crash between leaves a lie. Here the bank charges, then crashes before noting the ID. Pay, then tap the bank's records until both are saved in one step.

![Interactive model: a shop pays a bank and repeats the request with the same ID. The bank charges, crashes, and charges again. You set the ID, how the bank saves ID and charge, and what goes wrong.](lab:crash)

Noting first is no better: the repeat is told the work is done, and it never was.

## The network does not do this for you

A reliable connection removes duplicates only within itself. A second click, or a retry on a new connection, is a new request to it. Only the service that does the work can recognise the repeat, and only if the caller sends the same ID. Here it makes a new one for each try. Pay, then tap the shop.

![Interactive model: the reply to a payment gets lost and the shop tries again with a new ID, so the bank charges twice. With the same ID on every try, it charges once.](lab:reply)

## Checking first is not enough

Two copies of a request can arrive together. Both look, find nothing, and both act.

Make the database refuse a second copy of the key: a **unique** column. Whoever writes it first does the work. The other fails and returns the first result, or says "in progress".

## On a repeat

Return the saved result, not a bare "already done": the caller still needs the order number. If the same key arrives with different contents, reject it as a mistake.
