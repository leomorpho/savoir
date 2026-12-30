# Write skew

Two transactions can each check a rule, each find that it holds, and together break it. They change different rows, so the database sees no conflict. **Checking first is not enough** if the facts can change before you write.

## How it works

A **transaction** groups database steps so that they succeed or fail as one. Many databases give each transaction a **snapshot**, a fixed view of the data from when it started.

One doctor on ward A must stay on call. Ann and Ben ask to go home at once, with no shared row. Which lock keeps one there?

![Ann and Ben each count the doctors on call before leaving. Change Lock to see who can go home.](lab:gone)

This is **write skew**: both read the same facts, then write **different rows**. The database looks for two writes to one row and finds none. The conflict is between what one read and what the other wrote.

## How to prevent it

- **Serializable isolation** makes the result match some one-at-a-time order. The database aborts one of the two, and you retry it.
- **Lock what you read**, not only what you write.
- **Make them collide**: have both write one shared row, so the ordinary check catches them. Share it only among those the rule covers, or unrelated work collides too.

Ann and Ben still ask at once and lock only their own rows. Who has to try again?

![Change Shared row to see whether Ben must check again and whether Cal on ward B has to compete too.](lab:own)
