# Sharing a line fairly

**First come, first served lets whoever sends the most, or the longest, hold all the workers. Fairness needs a rule for who goes next.**

## One customer's burst

Customer A sends twelve jobs, and a moment later B sends one. Send them, then change the line.

![Interactive model: customer A's burst and customer B's one short job go to three workers. One line or turns, short or long jobs, and a kept worker can be changed.](lab:burst)

In a single line, B waits behind them all. Nobody broke a rule.

- Give each customer their own line, and take from the lines **in turn**.
- **Cap** how many of one customer's jobs run at once. This stops one taking every worker, but says nothing about who goes next.

## Long jobs

A running job is not interrupted. Now A's jobs are long, and customers already take turns. Send them.

![Interactive model: the same three workers, where A's long jobs take them all and B waits although lines take turns. Keeping worker 3 for short jobs frees B.](lab:long)

Turns do not help while every worker is busy. **Keep some workers for short jobs only.**

## Priority

"Urgent always first" lets a steady flow of urgent jobs shut out the rest for ever, called **starvation**. Give the low class a guaranteed share, or let waiting jobs move up.

## In Temporal

**Task Queue Fairness** groups tasks by a **fairness key**, such as the customer, and hands them out from the keys in turn. A key with a larger weight gets more turns.
