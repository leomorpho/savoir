# Retry storms

A **retry** sends a failed call again. One layer of retries saves orders. Several layers multiply, and hit the database hardest when it is already failing. **Retry in one layer only.**

## One retry saves the order

The database drops one call, and nobody tries again. Send an order: it is lost. Each block is one call, green if it worked and red if it failed. Give Billing more tries, then send again.

![Interactive model: an order goes from Website to Orders to Billing to Database. Each call is a block, green if it worked and red if it failed. You set how often each service tries, and whether the database is healthy, drops one call or is down.](lab:one)

## Retries in several layers multiply

Now the database is down and every service tries 3 times. Guess how many calls the database gets, then send.

![Interactive model: the same chain with 3 tries in each service and the database down. The calls pile up as 1, 3, 9 and 27. With only one service retrying, the database gets 3.](lab:storm)

Each try repeats all the tries below it: 3 × 3 × 3 = 27. This is a **retry storm**. Set the tries so that only one service retries, and the database gets 3.

## A retry repeats everything below it

Billing charges the card and Website retries. When the database drops one call, the customer pays twice. Move the retry to Billing and send again.

![Interactive model: the same chain, where Billing charges the card. With the retry in Website, one dropped call charges the card twice. With the retry in Billing, it is charged once.](lab:twice)

Retry at or below the step that must not repeat. If the retry has to sit above it, use an **idempotency key**: an ID that lets the receiver recognise a request it has already handled.

## How to spot it

Compare the calls a service receives with the calls it sends. The one that sends more is retrying.

## In Temporal

Temporal runs outside calls as **activities**. It retries a failed activity by default, with no limit on attempts. So that is your one layer: turn off retries inside the client libraries the activity uses.

An attempt that timed out may still have charged the card, so give the payment an idempotency key.
