# Errors that never heal

**Trying again only helps if something can be different next time.** A dropped connection may work a second later. A request with a missing field will fail the same way forever.

## Two kinds of failure

A **transient** failure passes by itself: a lost connection, a restarting server, "too busy, come back later".

A **permanent** failure stays until someone changes something: bad input, no permission, an account out of credit. Waiting changes nothing.

Sort by the cause, not by how serious it looks. Here all three failing requests are retried. Work through the line, then set aside the ones that can never work.

![Interactive model: a worker handles three failing requests and then three good orders, in order. You choose for each failing request to retry it or set it aside. Retrying a permanent failure leaves the line stuck.](lab:all)

## Useless retries still cost

Each one takes time, uses capacity others need, and delays the moment a person hears about the problem.

Giving up too early costs too. Here everything is set aside at once. Run it, and see which request would have worked.

![Interactive model: the same line with every failing request set aside. The line moves, but the busy server's request is handed to a person although a retry would have saved it.](lab:none)

Retries can also block. If messages must be handled in order, one that always fails holds up every message behind it. After a few tries, move it to a **dead-letter queue**: a separate place where failed messages wait for a person. Someone must actually look there.

If you cannot tell which kind it is, retry a limited number of times, then report it.

## In Temporal

By default an **activity** (a step that does outside work) is retried with no limit on attempts. To stop for a permanent failure, raise an error marked **non-retryable**, or list its type as non-retryable in the retry policy.
