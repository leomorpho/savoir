# Bulkheads

When services share one pool of workers, one service that stops answering can take every worker and stop features that never use it. **Give some work its own limited pool**, so that one failure cannot use up the rest.

## How it works

A server has a limited number of **workers**, such as threads or connections. A worker that calls another service waits until the answer arrives. If that service hangs, the worker is stuck.

Payments hangs. There is no **timeout** to make workers give up after a set wait. In the diagram below, all six workers are shared. Press play and watch Search and Reviews.

![Payments hangs and calls have no timeout. Change Own workers to see which services still get answers.](lab:pool)

The stuck calls take every worker, so features that never touch the broken service fail too.

A **bulkhead** gives some work its own limited pool. A hanging service can then only use up that pool. To see it, go back to the diagram above, set <kbd>Own workers</kbd> to <kbd>Payments</kbd> and press play again.

There are two ways to use a bulkhead:

- **Isolate the risk.** Put the one call that may hang in its own pool.
- **Isolate what matters.** When several calls may hang, give the critical feature its own pool instead.

A quiet pool can sit idle while another is full. A timeout frees a stuck worker so it can take new calls.

## How to spot it

Do not start with the feature that fails. Look for calls that go out and never come back.
