# Reliability begins at the user boundary

**Measure what users need, at the place where they get it.** A healthy server or a success code does not prove that the user was served.

## Indicator and objective

A **service-level indicator** measures the outcome, such as the share of orders answered correctly. A **service-level objective** sets its target over a period.

The server is making mistakes in its totals. Watch which measure turns the dashboard red.

![A server answers three orders through a proxy to a user. Change what the dashboard counts as good: low CPU, a reply that arrives, or the right total.](lab:seen)

Only a check of the answer sees a wrong total. It would miss a reply lost after the check. So measure far out, and include correctness and response time when users depend on them.

## Count with care

Say which requests count. Traffic that is left out can make health look better than it is.

A share of requests gives busy periods more weight. A share of good minutes gives every minute the same weight, and needs a definition of a good minute.

## What to check

Set the internal objective stricter than what you promise customers, so there is room to act. A target of 100% is rarely possible or worth its cost. **Availability** asks whether the service works now. **Durability** asks whether stored data survives. One does not prove the other.
