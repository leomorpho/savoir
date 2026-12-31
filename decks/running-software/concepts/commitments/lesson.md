# Discounts require a stable baseline

**Commit only to demand you can keep using.** A discounted promise costs more than flexible capacity when much of it stands idle.

## How it works

A **commitment** is a promise to pay every hour, for a lower price: here 1 coin instead of 2. Work needs one machine at night and in the evening, and five at noon. Watch the empty places.

![Change the number of committed machines between none, one and five. Three rows show night, noon and evening, and coins pile up for the bill.](lab:base)

The steady part, the **baseline**, is worth committing to. Rent the peaks.

## What to check

- Right-size first and remove idle machines, or the commitment locks the waste in.
- Right-sizing must respect peaks and memory. Low average CPU does not mean memory is free.
- Broader commitments are less likely to be stranded, but still need enough use every period.
- **Utilization** is how much of the promise you use. **Coverage** is how much of your use a promise covers.
- Count evictions and repeated work in the price of interruptible capacity.
