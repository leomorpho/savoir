# Stop calling what is down

**When calls keep failing, refuse them at once for a while, then let a few test calls through before allowing all of them again.** This is a **circuit breaker**.

## Why limiting retries is not enough

A retry limit caps how often **one** request tries. It does nothing about the next request, and the one after. Each new one still calls the broken service and may wait for the **timeout** (the longest it will wait). Meanwhile it holds a **worker**, such as a thread or a connection, and a server has only so many.

## Three states

- **Closed:** calls go through, and failures are counted. A call that times out is a failure.
- **Open:** too many failed. Calls are refused without being sent.
- **Half-open:** after a pause, a few calls go through as a test. If they succeed, the breaker closes. If they fail, it opens again.

## What it does and does not do

It protects the caller, because a refusal takes no waiting. It gives the other side room, because the calls stop arriving.

It repairs nothing. The caller must still decide what to tell the user while it is open.

Letting everyone back the moment the pause ends can knock over a service that has only just returned.

![Six workers, a hung service and a drawbridge between them. Change what happens while it is down, how calls return and what the probe finds, then run.](lab:trace)

## In Envoy

**Outlier detection** removes a server that keeps failing, for example with consecutive 5xx errors, from load balancing. It returns by itself after a time that grows with repeated removals. This acts on single servers, and a setting limits what share of them can be removed.
