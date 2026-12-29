# Designing Software

The Software subdeck for architecture, code boundaries, APIs, migrations, design building blocks, delivery and correctness. Each concept teaches a common mistake through a short lesson and three varied reviews.

**Status:** 25 concepts in `text/1`; all exercises work without a model. Animation ideas are recorded for later work. Product-specific syntax and specialist recipes are deliberately outside these concept lessons.

## Boundaries

| Concept | Idea | Common mistake |
|---|---|---|
| [Choose what the design must protect](concepts/design-driver/lesson.md) | A design needs a few decisive requirements and acceptable limits for the others. | Every desirable quality can be the top priority. |
| [Separate processes can still move together](concepts/deploy-boundary/lesson.md) | A service is independent only when it can change and operate without forcing its neighbours to change with it. | Splitting code into services automatically creates independence. |
| [Hide the decision that will change](concepts/hide-decision/lesson.md) | A useful module hides a changeable decision behind a small, stable interface. | More small wrappers always mean better modularity. |
| [The same word can mean different things](concepts/domain-border/lesson.md) | Share a model only where its meaning and rules agree. | Every team should share one universal business entity. |
| [Group what must stay true together](concepts/invariant-boundary/lesson.md) | Put data in one consistency boundary when a rule must hold across it at every committed change. | Objects belong in one transaction because they are related. |

## Code and Contracts

| Concept | Idea | Common mistake |
|---|---|---|
| [Separate deciding from doing](concepts/pure-decision/lesson.md) | Make decisions from explicit values, then perform their effects at the edge. | A decision must call live dependencies to be realistic. |
| [A reference extends a lifetime](concepts/dependency-lifetime/lesson.md) | An object retained by a long-lived owner lives as long as that reference does. | A short-lived dependency stays short-lived when a singleton stores it. |
| [Wrapping changes who gets to run](concepts/wrapper-order/lesson.md) | An outer wrapper can prevent inner code from running or run it several times. | Middleware order changes organization but not behaviour. |
| [A status is a set of allowed moves](concepts/explicit-state/lesson.md) | Model a lifecycle through allowed transitions and their rules. | A status field documents a lifecycle even if any caller can assign it. |

## APIs

| Concept | Idea | Common mistake |
|---|---|---|
| [Clients need a stable contract](concepts/api-contract/lesson.md) | An API promises behaviour that clients can depend on, including failures and repeated requests. | An API is just a convenient view of internal fields. |
| [One request can hide a lot of work](concepts/remote-shape/lesson.md) | Design a remote operation around the work it causes, not just its request count. | Fewer client requests automatically mean less server work. |
| [Compatibility lasts until callers move](concepts/api-evolution/lesson.md) | A replacement is complete only when the old callers have moved. | Publishing a replacement makes the old contract safe to remove. |

## Migrations

| Concept | Idea | Common mistake |
|---|---|---|
| [Replace one slice at a time](concepts/migration-path/lesson.md) | Reduce migration risk by switching small, observable slices while the old path still works. | A clean rewrite is safer because the old system is messy. |
| [Backfill must not overwrite the present](concepts/migration-copy/lesson.md) | A live copy must account for writes that race with the backfill. | Copying history and mirroring new writes will eventually sort themselves out. |
| [Rollback needs current data too](concepts/migration-authority/lesson.md) | Keep one clear source of truth, and make rollback preserve every accepted write. | Rollback means flipping the read flag back. |

## Design Building Blocks

| Concept | Idea | Common mistake |
|---|---|---|
| [Precompute where the work is worth it](concepts/materialize-read/lesson.md) | Precomputation moves work from reading to writing and creates another result to keep current. | Precomputing a result is always faster overall. |
| [Small summaries answer narrower questions](concepts/bounded-summary/lesson.md) | A bounded summary saves memory by giving up some information. | An approximate summary is a smaller exact database. |
| [Find candidates, then verify the answer](concepts/search-candidates/lesson.md) | An index narrows the candidates; the application must still enforce the actual query meaning. | An index bucket is the same thing as the exact result. |
| [Reconnect from a durable position](concepts/resumable-stream/lesson.md) | A connection is temporary; a recoverable stream needs an ordered history and a client position. | A live connection tells you which events a client received. |

## Delivery and Tests

| Concept | Idea | Common mistake |
|---|---|---|
| [Test where the mistake can occur](concepts/test-boundary/lesson.md) | Choose a test boundary that includes the behaviour at risk. | A large number of isolated unit tests proves the integrated system works. |
| [A flaky alarm loses its meaning](concepts/trustworthy-test/lesson.md) | A test gate is useful only when its failures deserve attention. | Rerunning until green is a harmless way to handle flaky tests. |
| [Small batches reduce the return journey](concepts/small-change/lesson.md) | Small, compatible changes are easier to review, integrate and recover than a long accumulation of work. | Rare large releases are safer because production changes less often. |

## Correctness

| Concept | Idea | Common mistake |
|---|---|---|
| [Nothing bad is only half a promise](concepts/safety-progress/lesson.md) | Correctness needs both safety and progress. | A system is correct if it never reaches a bad state. |
| [A checker sees only the steps you model](concepts/model-interleaving/lesson.md) | A model can expose only the interleavings allowed by its action boundaries. | Exhaustive exploration can find a race even if the model makes it atomic. |
| [Passing can mean the case never happened](concepts/meaningful-model/lesson.md) | A check is meaningful only when the relevant situations are reachable and the model matches the system. | A passing model check proves the intended system and implementation are correct. |

Builds on Distributed Systems for retries, leases, ordering and failure recovery, and Databases for transactions, indexes and caches. Learn boundaries and contracts before migration and correctness reviews. No model is required for this deck.
