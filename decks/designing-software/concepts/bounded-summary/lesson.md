# Small summaries answer narrower questions

**A bounded summary saves memory by giving up some information.** Decide which question and error are acceptable before choosing it.

## Match the summary to the question

A distinct-count sketch estimates how many different items appeared; it cannot list them. A frequent-item summary tracks candidates for common items and may need error bounds or verification. Score buckets can estimate rank by counting higher buckets, but lose exact ordering within one bucket.

These are different questions. A unique-view count does not tell you which item is most popular, and an approximate rank is not evidence for resolving an exact tie.

## Distribution changes cost

For a viral item, incrementing one database row on every view makes that row a coordination hotspot. Shard or buffer counters and combine them later when delayed totals are acceptable. The displayed count may lag while exact settlement follows a different path.

Keep exact accounting for decisions that cannot tolerate approximation. State the error and freshness promise to callers. More memory or occasional exact validation can improve accuracy, but cannot restore information the summary never retained.
