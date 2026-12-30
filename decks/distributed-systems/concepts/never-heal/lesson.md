# Errors that never heal

**Trying again only helps if something can be different next time.** A dropped connection may work a second later. A request with a missing field will fail the same way forever.

## Two kinds of failure

A **transient** failure passes by itself: a lost connection, a restarting server, "too busy, come back later".

A **permanent** failure stays until someone changes something: bad input, no permission, an account out of credit. Waiting changes nothing.

Look at what caused the failure. Here the busy server gets another try and the request without permission is set aside. Can retrying a bad address help?

![Change Bad address between Retry and Set aside. Server busy gets a retry and No permission is set aside. Watch whether the good orders get through.](lab:all)

## Useless retries still cost

Each one takes time, uses capacity others need, and delays the moment a person hears about the problem.

Giving up too early costs too. The bad address and missing permission are set aside. Could you still save the request to the busy server?

![Change Server busy between Retry and Set aside. Bad address and No permission stay set aside. Watch where the busy server's request goes.](lab:none)

Retries can also block. If messages must be handled in order, one that always fails holds up every message behind it. After a few tries, move it to a **dead-letter queue**: a separate place where failed messages wait for a person. Someone must actually look there.

If you cannot tell which kind it is, retry a limited number of times, then report it.

## In Temporal

By default an **activity** (a step that does outside work) is retried with no limit on attempts. To stop for a permanent failure, raise an error marked **non-retryable**, or list its type as non-retryable in the retry policy.
