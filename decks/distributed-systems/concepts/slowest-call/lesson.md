# The slowest call decides

A page often makes many calls and waits for all of them. **It is then as slow as the slowest one, so calls that are rarely slow make pages that are often slow.**

![A page waiting for three calls, one of them optional. Change how the page waits and which call stalls, then watch when the page leaves.](lab:flow)

## Rare becomes common

Say a call is fast 99 times in 100. One page making one call is nearly always fine. A page that waits for 100 such calls will, more often than not, hit at least one slow one.

Making the calls at the same time shortens the wait, but does not help here: the page still waits for the last one.

An **average** hides this. Watch the slow end, such as the **99th percentile**: the time that 99 requests in 100 stay under.

## What helps

- Make fewer calls, or depend on fewer.
- Set a time limit and show the page without the optional parts.
- Send a **backup request**: if a call is slower than usual, ask a second copy of the service too, and take the first answer. Do this only where doing a thing twice is harmless, and stop when the service is overloaded.
