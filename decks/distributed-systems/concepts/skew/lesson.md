# Write skew

Two transactions can each check a rule, each find that it holds, and together break it. They change different rows, so the database sees no conflict. **Checking first is not enough** if the facts can change before you write.

## How it works

A **transaction** groups database steps so that they succeed or fail as one. Many databases give each transaction a **snapshot**, a fixed view of the data from when it started.

The rule here: one doctor on ward A stays on call. Ann and Ben ask to go home at once. Send them off, then try a lock.

![Interactive model: Ann and Ben on ward A each check the other, then leave. You set the timing, what is locked, and a shared row. With no guard, nobody stays.](lab:gone)

This is **write skew**: both read the same facts, then write **different rows**. The database looks for two writes to one row and finds none. The conflict is between what one read and what the other wrote.

## Lock the right rows

Now each transaction locks the row it is going to change. Guess, then run it.

![Interactive model: the same ward, where Ann and Ben each lock only their own row. Both still leave. Locking the rows that were read stops the second one.](lab:own)

## How to prevent it

- **Serializable isolation** makes the result match some one-at-a-time order. The database aborts one of the two, and you retry it.
- **Lock what you read**, not only what you write.
- **Make them collide**: have both write one shared row, so the ordinary check catches them. Share it only among those the rule covers, or unrelated work collides too.
