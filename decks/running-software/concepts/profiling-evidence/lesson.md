# A profile shows what was sampled

**Match the measurement to the time you want to explain.** A CPU profile records only while code runs, so it says nothing about the time a request spends waiting.

## Running or waiting

A **profile** is a record of what a program was doing, collected while it runs. This request spends most of its time waiting for a lock. Watch which time the profile keeps.

![A request runs, waits for a lock, then runs again. Change whether the profile records CPU samples or waits.](lab:wait)

With <kbd>CPU samples</kbd>, the long wait leaves no trace. A quiet CPU graph can belong to a very slow request. **Off-CPU analysis** records the blocked time and the code that led into the wait.

## Reading a CPU flame graph

A **flame graph** draws sampled call stacks as boxes. The width of a box is its share of all samples. It is not the duration of one call: a wide box may be fast but called very often.

## Other traps

Sampling at a fixed rate can hit the same moment of a repeating job every time and never see the rest. Vary the rate or measure another way.

Kernel tools can show hidden behaviour. A safety check on a tracing program means it may run, not that it answers your question.
