# Searching by something else

**When data is split by one field, an index on another field makes you choose: keep it beside the data and ask every part when searching, or split it by that field and update several places when writing.**

![Three shards of orders with a local index in each, or one shared index. Change the index and the search route, then watch which matching orders are found.](lab:flow)

## The problem

Large data is cut into **partitions**, slices on different machines. The **partition key**, say the customer, decides where a record goes. A search by customer goes to one partition. A search by product does not know where to look.

An **index** is a second, sorted list that finds records by another field.

## Beside the data

Each partition indexes only its own records. A write stays in one place. A search by product must ask **every** partition, because any of them may hold matches. Each answers quickly, but more partitions mean more to ask, and the search waits for the slowest.

## Split by the searched field

The index is cut by product. A search goes to the index partition for that product. But saving one order now touches the data partition and, often elsewhere, the index partition. Doing both at once costs coordination, so many systems update the index afterwards. It then **lags**: a new record is saved yet briefly not found.

## Which to choose

It depends on which is more common, and whether a search may be slightly out of date.

## In DynamoDB

A **global secondary index** has its own partition key and is updated asynchronously, so reads from it are eventually consistent. A **local secondary index** keeps the table's partition key with a different sort key, so it helps only searches that name that partition key.
