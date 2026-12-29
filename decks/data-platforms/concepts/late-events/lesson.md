# Which hour gets the sale?

**Group sales by when they happened if the report describes the hour of sale.** A receipt can arrive after that hour ends.

## Two clocks

A till sells a coat at 10:58 and reconnects at 11:04. Its event time is 10:58. Its processing time is when the service handles the receipt. Counting by arrival puts the coat in the wrong hour.

## When to publish

A watermark estimates how far event time has progressed. A job that waits for the least advanced input can stall when one shop goes quiet. Marking that input idle lets the others advance, but the shop may return with older receipts.

Choose what happens then. For a sales report, issue a correction and make sure the replacement total replaces the earlier one. An estimate of progress cannot prove every receipt has arrived.
