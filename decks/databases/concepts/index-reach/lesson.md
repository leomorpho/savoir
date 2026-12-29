# What an index is good at

**An index pays off when it leads to a small share of a table. For a large share, reading the whole table is often cheaper, and the database is right to skip the index.**

## What an index does

An **index** is a separate, sorted list of values, each with a note of where its row is. Because it is sorted, finding one entry takes only a few steps, even in a huge table.

## The hidden cost

The index finds where the rows are. It often does not hold the rows themselves. So each match can mean one more visit to the table, and those visits jump from place to place.

Reading the whole table goes straight through it in order, which is much cheaper per row. A few jumps beat reading everything. Millions of jumps lose to it.

## What follows

The same query can rightly use the index for one value and ignore it for another. A search for a rare value follows the index. A search for a value that most rows share reads the table.

When the index itself holds every column the query needs, many of those visits can be skipped, and the balance shifts.

So an ignored index is not proof of a fault. Ask first how many rows the query returns, compared with how many there are.


![A dark head reads twelve table blocks, directly or by shuttling from an index to each matching row. Change the read path and how many rows match, and compare how often it travels.](lab:trace)

## In PostgreSQL

The planner chooses between a sequential scan, an index scan and a bitmap scan. A bitmap scan first collects row locations from the index, sorts them into table order, then fetches them, which cuts down the jumping.
