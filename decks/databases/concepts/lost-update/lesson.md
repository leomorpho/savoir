# Lost updates

**When two people read a value, work out a new one and save it, the second save can silently wipe out the first.** Both saves report success, yet one change is gone.

## How it happens

A counter says 10. Ann reads 10 and so does Ben. Ann adds one and saves 11. Ben adds one and saves 11. The counter should say 12. This is a **lost update**.

A **transaction** is a group of steps that all happen or none do. Putting read and save inside one does not by itself stop this. How much transactions are kept apart is a setting, the **isolation level**, and many defaults allow it.

## Three ways out

- **One step:** tell the database "add one", not "set it to 11". It applies changes to the same row one after another.
- **Lock before reading:** mark the row as yours when you read it. Others who want to change it wait, then read your result.
- **Check the version:** each row carries a number that rises on every change. Save only if it is still the number you read. If nothing was saved, read again and redo.

Some stricter levels detect the clash and reject one transaction, which you must then run again.

Use the version check when a person is editing for minutes: holding a lock that long blocks everyone.


![Ann and Ben add to a stored counter of ten, one block each. Change the save rule and read timing: overlapping replacements knock one block off, while atomic addition or a version check with retry keeps both.](lab:trace)

## In PostgreSQL

At the default level, **Read Committed**, `SET views = views + 1` works on the newest version of the row. `SELECT ... FOR UPDATE` locks what you read. At **Repeatable Read**, the second writer of a row gets a serialization error and must retry.
