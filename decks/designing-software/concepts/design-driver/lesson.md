# Choose what the design must protect

**A design needs a few decisive requirements and acceptable limits for the others.** Calling everything essential hides the tradeoff until someone else pays for it.

## Make a quality testable

“Fast” gives no basis for choosing. State the operation, load, acceptable delay and failure conditions. Translate “ship weekly” into the ability to test and deploy small changes safely. Security and recoverability still need minimum standards even when nobody requests them.

Work from operations and access patterns before choosing storage. State consistency needs per feature: a public count can lag; assigning the last seat cannot silently oversell. Examine the riskiest assumption first rather than giving every box equal attention.

## Keep the agreement alive

Record why one option wins and what it sacrifices. Turn measurable limits into automated checks: dependency rules, representative latency tests or recovery exercises. A passing check protects only what it measures. Tools remove needless work; they do not remove uncertainty about business rules.
