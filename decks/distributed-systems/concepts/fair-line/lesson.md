# Sharing a line fairly

**First come, first served lets whoever sends the most, or the longest, hold all the workers. Fairness needs a rule for who goes next.**

## One customer's burst

A sends twelve short jobs. A second later, B sends one. All three workers take any job. Who gets the next free worker?

![Change Next job from First come to Turns. All jobs are short, and no worker is held back. Watch how long B waits.](lab:burst)

In a single line, B waits behind them all. Nobody broke a rule.

- Give each customer their own line, and take from the lines **in turn**.
- **Cap** how many of one customer's jobs run at once. This stops one taking every worker, but says nothing about who goes next.

## Long jobs

A running job keeps its worker. A now sends five long jobs, and customers already take turns. Can B's short job start at once?

![Change Worker 3 to Short jobs only. A sends long jobs and Next job stays on Turns. Watch B's wait.](lab:long)

Turns do not help while every worker is busy. **Keep some workers for short jobs only.**

## Priority

"Urgent always first" lets a steady flow of urgent jobs shut out the rest for ever, called **starvation**. Give the low class a guaranteed share, or let waiting jobs move up.

## In Temporal

**Task Queue Fairness** groups tasks by a **fairness key**, such as the customer, and hands them out from the keys in turn. A key with a larger weight gets more turns.
