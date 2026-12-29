# Locking what is not there

**Locking the rows you found cannot stop someone adding a new row that breaks your rule.** Make the database enforce the rule itself, or make both sides lock the same thing.

## The empty search

A rule says one room, one booking at a time. Your program searches for bookings that overlap 2 to 3 o'clock, finds none, and inserts one. Someone else does the same at the same moment.

Even a search that locks its results does not help: it found no rows, so there was nothing to lock. Both inserts succeed. The room is **double booked**.

The same happens when rows are found: locking three bookings does not stop a fourth.

## Three ways out

- **A constraint:** a rule the database checks on every write, such as "no two rows may have the same seat". The second insert fails. Some databases can also forbid overlapping time ranges.
- **A shared thing to lock:** before searching, both lock the room's own row, then search. The second waits, then sees the first booking. Every code path that books must do this.
- **The strictest isolation level** (the setting for how much transactions are kept apart), if it is truly serializable: it rejects one of them, and you retry.

![Two booking writers target the same noon calendar slot. Change whether they lock found bookings, a shared room row, or use a database constraint. Let the importer follow or bypass the lock agreement and inspect the conflicting inserts.](lab:main)

## In PostgreSQL

An **exclusion constraint** can reject two bookings for the same room whose times overlap: `EXCLUDE USING GIST (room WITH =, during WITH &&)`. Comparing the room this way needs the `btree_gist` extension.
