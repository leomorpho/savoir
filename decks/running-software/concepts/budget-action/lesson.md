# An error budget changes decisions

**Use the error budget to govern risk, and alert on actionable consumption.** The budget is the allowed amount of bad service during the objective's measurement period.

## How it works

A request-based budget limits failed requests, not a fixed number of outage minutes. A brief failure during peak traffic can consume a large fraction of it. A policy should say what changes when the budget runs low or is exhausted, such as prioritizing repairs and restricting optional risky releases.

Burn rate compares the pace of budget consumption with the pace the objective permits. Alerting whenever a short error-rate window crosses the objective can page on noise. A sustained bad rate can also be serious before a monthly aggregate visibly moves.

## What to check

A short and a long window together can require both current trouble and sustained consumption. Set thresholds and windows for the response time a human can use. A diagnostic signal without urgent human action belongs on a dashboard or a work queue rather than a pager.
