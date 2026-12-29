# Precompute where the work is worth it

**Precomputation moves work from reading to writing and creates another result to keep current.** Choose it from the read and write pattern, not just the desired read latency.

## Count the fan-out

A feed can copy a new post into each follower's prepared list. That makes reads cheap but makes one popular author’s write enormous. Building a feed at read time avoids that fan-out while increasing reader work. A hybrid precomputes ordinary authors and merges very popular authors on demand.

Typeahead suggestions and reporting views make a similar trade: prepare common answers, store them and update them as source data changes. Readers need a stated freshness expectation.

## Separate independent work

Different notification channels can use separate queues and workers so a stalled email provider does not block urgent push delivery. Each channel still needs its own delivery and duplicate-handling rules.

Precomputation can shift a bottleneck to updates, memory or backlog. Measure total work, skewed producers and recovery after a burst. A low average follower count hides the author with millions of followers.
