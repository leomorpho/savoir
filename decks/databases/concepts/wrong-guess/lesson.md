# The plan rests on a guess

**The database chooses how to run a query by guessing how many rows each step will meet. When a query turns slow, compare the guess with what really happens.**

## The plan

Before running a query, the database picks a **plan**: which indexes to use, and how to combine tables. It judges this from **statistics**, a summary of the data collected from time to time. It has not yet run anything, so the row counts are estimates.

A plan that suits ten rows can be terrible for a million. Looking up matches one at a time is fine ten times, and painful a million times.

## Why guesses go wrong

- **Old:** a large load or delete changed the data since the statistics were collected.
- **Too simple:** columns that go together, such as city and postcode, may be treated as unrelated.
- **Uneven data:** one huge customer looks nothing like the typical one.

## What to do

Ask the database for the plan with both estimated and actual row counts. Find the first step where they differ widely. Then fix the guess: refresh the statistics or make them more detailed. Add an index only if the plan still needs one.

![Two horizontal rows show estimated and actual groups on the same scale. Change old, fresh or joint statistics and compare the lengths. The plan below chooses repeated lookups for a tiny estimate, or a bulk join when the estimate is accurate.](lab:main)

## In PostgreSQL

`EXPLAIN ANALYZE` shows estimated and actual rows for each step. It really runs the statement, so take care with changes. `ANALYZE` refreshes statistics, which autovacuum also does automatically, and `CREATE STATISTICS` describes related columns.
