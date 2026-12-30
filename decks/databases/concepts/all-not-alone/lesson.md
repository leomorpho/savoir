# All or nothing is not alone

**A transaction being all or nothing says nothing about what others may change while it runs.** At common default settings, two reads in one transaction can see different moments.

## Two separate promises

A **transaction** is a group of steps that all happen or none do. That is about its own changes: no half-done result is left behind.

What it sees of others is a different promise, set by the **isolation level**.

## A total that never existed

Accounts A and B hold 10 coins together. The report reads A, then B. Two coins move from A to B between reads unless the transfer has to wait.

![Change View to see what the report adds up. Can it get 10 without making the transfer wait?](lab:twice)

With <kbd>Newest</kbd>, the report looks at two moments. The transfer still commits all at once.

## What to do

- Ask for a **snapshot**: one fixed view of the data for the whole transaction. A report then adds up a state that really existed.
- Or fetch everything in a single query, which in many databases sees one moment.
- Locking the accounts also works, but the transfer has to wait.
- A snapshot is for seeing consistently. It does not by itself make decisions safe: what you read may have changed by the time you write.

## In PostgreSQL

The default is **Read Committed**: each query sees what was committed before that query began. At **Repeatable Read**, all queries in a transaction see the snapshot taken at its first statement. A transaction that writes may then fail with a serialization error and need a retry.
