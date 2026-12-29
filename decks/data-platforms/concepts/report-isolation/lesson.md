# When a report slows checkout

**A report can slow checkout even when it changes nothing.** A large scan competes with short transactions for memory, processor time and access to storage.

## Two shapes of work

A cashier looks up one order, takes payment and updates a few records. This is transactional work. A regional report scans millions of orders to find a trend. This is analytical work. Both can read the same sales table while needing very different amounts of work per request.

## Give the report a separate budget

Run large scans on a separate copy with its own resources. Changes take time to arrive there. Show the last complete update on the report, and keep decisions that need the latest state, such as whether an order is paid, on a current source.
