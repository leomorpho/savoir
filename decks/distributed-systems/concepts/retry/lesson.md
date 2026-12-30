# Retry storms

A **retry** sends a failed call again. One layer of retries saves orders. Several layers multiply, and hit the database hardest when it is already failing. **Retry in one layer only.**

## One retry saves the order

The database drops one call. Send an order with one Billing try, then give Billing a second try. Does it go through?

![Change Billing tries. Website and Orders try once. Each block shows a call, green if it worked and red if it failed.](lab:one)

## Retries in several layers multiply

The database is down. Each layer that retries tries 3 times. How many calls reach it?

![Change Layers that retry. Billing retries at 1, Orders joins at 2, and Website joins at 3.](lab:storm)

Each try repeats all the tries below it. With three layers, the database gets 3 × 3 × 3 = 27 calls. This is a **retry storm**. With one layer, it gets 3.

## A retry repeats everything below it

Billing charges the card and the database drops one call. Website gets up to 3 tries and the customer pays twice. What if Billing retries?

![Choose which service gets up to 3 tries. Watch how many times Billing charges the card.](lab:twice)

Retry at or below the step that must not repeat. If the retry has to sit above it, use an **idempotency key**: an ID that lets the receiver recognise a request it has already handled.

## How to spot it

Compare the calls a service receives with the calls it sends. The one that sends more is retrying.

## In Temporal

Temporal runs outside calls as **activities**. It retries a failed activity by default, with no limit on attempts. So that is your one layer: turn off retries inside the client libraries the activity uses.

An attempt that timed out may still have charged the card, so give the payment an idempotency key.
