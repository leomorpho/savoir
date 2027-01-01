# Scheduling prompt work and decoding

**Refill finished request slots and limit how much new-prompt work interrupts existing decodes. Throughput and response delay can pull in different directions.**

## How it works

Requests finish at different lengths. A fixed batch that waits for the longest leaves completed slots idle. Continuous batching schedules at iteration boundaries, removing finished requests and admitting new ones while others continue.

Attention still depends on each sequence's individual history and cache length. Common token-wise operations can be grouped more easily; treating every request as identical wastes work or requires careful padding and scheduling.

Here, a new prompt takes two turns to read. Compare the spacing of output tokens with the time spent reading the prompt.

![A time trace records two turns on a busy server. Pick a scheduling rule and watch the gaps between the reader’s tokens and how much of the new prompt gets processed.](lab:compare)

Refilling an empty slot and deciding how much prompt work to run at once are separate decisions.

## What to check

A long incoming prompt also needs substantial **prefill**, the processing before generation starts. Running all of it at once can delay the next tokens for users already receiving answers.

Chunked prefill spreads a long prompt over bounded pieces alongside decode work. Smaller chunks can protect the gaps between output tokens, but the long prompt may wait longer for its first token.

Separating prefill and decode onto different worker pools reduces interference but requires transferring the cache. Measure queueing, first-token delay and gaps between tokens as well as total throughput.
