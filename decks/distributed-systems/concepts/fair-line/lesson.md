# Sharing a line fairly

**First come, first served lets whoever sends the most, or the longest, hold all the workers. Fairness needs a rule for who goes next.**

## One customer's burst

One customer sends thousands of jobs, and a moment later another sends one. In a single line, the one waits behind the thousands. Nobody broke a rule.

- Give each customer their own line, and take from the lines **in turn**.
- **Cap** how many of one customer's jobs run at once. This stops one taking every worker, but says nothing about who goes next.

## Long jobs

A running job is not interrupted. If every worker is busy with an hour-long export, a one-second job waits, even at the front of the line. Keep some workers for short jobs only.

## Priority

"Urgent always first" lets a steady flow of urgent jobs shut out the rest for ever, called **starvation**. Give the low class a guaranteed share, or let waiting jobs move up.

## In Temporal

**Task Queue Fairness** groups tasks by a **fairness key**, such as the customer, and hands them out from the keys in turn. A key with a larger weight gets more turns.
