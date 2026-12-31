# Which hour gets the sale?

**Group sales by when they happened if the report describes the hour of sale.** A receipt can arrive after that hour ends.

## Two clocks

A sale's event time is when it happened. Its processing time is when the service handles the receipt. A shop's line is down during a sale. Watch which hour gets it.

![Change Rule between Arrival, Drop and Replace. A receipt waits in a shop, then reaches the report after its hour was published.](lab:clocks)

Counting by arrival picks the wrong hour. Sale time picks the right one, but that total is already out, so publish a new total that replaces it. An extra row beside the old one would be read wrongly.

## When to publish

A watermark estimates how far event time has progressed. A job that waits for the slowest input stalls when one shop goes quiet. Marking it idle lets the others advance, but it may return with older receipts. An estimate cannot prove every receipt has arrived.
