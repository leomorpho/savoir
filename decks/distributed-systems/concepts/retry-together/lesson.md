# Retries that arrive together

Clients that fail together and wait by the same rule come back together. Waiting longer only moves the crowd. **Make every wait random**, so each client returns at its own moment. This is called **jitter**.

![Six failed clients retry onto a time line with room for two at once. Change the wait and the random seed, then run.](lab:flow)

## Waiting longer moves the wave

A service restarts, and all its clients fail at once. It can take only a few calls at a time. If each client waits one second, they all return one second later. Most fail again, and wait the same time again.

Waiting longer after each failure is called **backoff**. It gives a failing service room, but spreads nobody out. The waves only move further apart: the service sits idle, then gets too many calls at once, and some clients use up their tries.

With jitter, the limit on the wait still grows, but each client picks a random time below it. Now the calls land at different moments, and far more of them fit.

Each client must draw **its own** numbers. A random generator starts from a number called a seed, and the same seed gives the same "random" waits. Clients that seed with the time of the failure still move as one.

## A limit per request is not enough

"At most 3 tries" sounds safe, and it is while only a few requests fail. When everything fails, every request uses all its tries, so the load triples just when the service is weakest.

A **retry budget** limits retries to a small share of all traffic, say one retry for every ten requests. Once that share is used up, a failed request just fails.

## In Temporal

By default, Temporal retries a failed **activity** (its name for an outside call) after 1 second, then doubles each wait, up to 100 seconds. The number of attempts is unlimited.
