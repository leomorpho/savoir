# Backfill must not overwrite the present

**A live copy must account for writes that race with the backfill.** Progress alone does not prove that the destination contains the newest data.

## Capture before copying

Start durable capture of new changes before filling historical data. Otherwise a write can fall between the history snapshot and the start of change capture. A shared log position or equivalent boundary must define where history ends and ongoing changes begin.

Application code that independently writes two stores can fail between them. Prefer a durable change log or outbox with replayable delivery. Repeats and delays still need explicit handling.

## Copy safely

Backfill in bounded, restartable chunks with throttling and progress records. Make retries idempotent. Protect current values with source versions or conditional writes: an older copied row must not replace a newer live update, and an old row must not resurrect a later deletion.

Validate counts, keys and values, comparing at a consistent point or allowing for measured replication lag. Counts alone miss wrong values and swapped records. Check representative samples and edge cases, then resolve discrepancies before switching reads.
