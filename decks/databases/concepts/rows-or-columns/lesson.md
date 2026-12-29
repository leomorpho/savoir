# Rows together or columns together

**Storing each row together suits fetching and changing single records. Storing each column together suits totals over many rows. Choose by the questions you ask.**

## Two layouts

Disks are read in blocks, so what sits together is read together.

A **row store** keeps all the values of one record side by side. Fetching or changing that record touches one spot.

A **column store** keeps all the values of one column side by side. Adding up prices reads the prices and nothing else. Similar values next to each other also **compress** well, meaning they take less space.

## Where each hurts

In a row store, a total over one column drags every other column along. An index cannot save much when the total really needs most rows.

In a column store, one record is spread over many places. Fetching it whole, and above all changing it, costs much more. New data is best added in large batches.

Neither is simply faster. Many systems keep both: a row store runs the application, and a copy in a column store answers reports, a little behind.

![A six-by-six table shows records and fields. A requested column total or full-record operation lights the required cells green. Extra cells read from the same disk blocks turn amber. Switch the physical grouping between row blocks and column blocks.](lab:main)

## In ClickHouse

In larger data parts, the MergeTree family stores each column in its own file. Changing existing rows with `ALTER TABLE ... UPDATE` is a heavy operation, not designed for frequent use.
