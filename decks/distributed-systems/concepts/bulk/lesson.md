# Bulkheads

When services share one pool of workers, a single hanging dependency can take every worker and stop features that never use it. **Give some work its own limited pool**, so that one failure cannot use up the rest.

## How it works

A server has a limited number of **workers**, such as threads or connections. A worker that calls another service waits until the answer arrives. If that service hangs, the worker is stuck.

Payments hangs. All six workers are shared. Start the traffic and watch Search and Reviews.

![Interactive model: six workers call Payments, Search and Reviews, and one of them hangs. Its own pool, the timeout and the broken service can be changed.](lab:pool)

The stuck calls take every worker, so features that never touch the broken service fail too.

A **bulkhead** gives some work its own limited pool. A hanging service can then only use up that pool. Give Payments one and start again. There are two ways to use it:

- **Isolate the risk.** Put the one call that may hang in its own pool.
- **Isolate what matters.** When several calls may hang, give the critical feature its own pool instead.

The price is that a quiet pool sits idle while another is full. Bulkheads also need **timeouts**, because a timeout is what frees a stuck worker.

## How to spot it

Do not start with the feature that fails. Look for calls that go out and never come back.
