# Write skew

Two transactions can each check a rule, each find that it holds, and together break it. They change different rows, so the database sees no conflict. **Checking first is not enough** if the facts can change before you write.

## How it works

A **transaction** groups database steps so that they succeed or fail as one. Many databases give each transaction a **snapshot**, a fixed view of the data from when it started.

**Write skew** happens when two transactions read the same facts, each decide that a rule still holds, and then write **different rows**. The database looks for two writes to the same row. It finds none, so both commit and the rule is broken.

The conflict is between what one read and what the other wrote.

## How to prevent it

- **Serializable isolation** makes the result match some one-at-a-time order. The database aborts one of the two, and you retry it.
- **Lock what you read**, not only what you write.
- **Make them collide**: have both transactions write one shared row, so the ordinary check catches them.

Checking the rule once at the start is not enough, because the answer can change before you write.
