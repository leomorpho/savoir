# Reliability begins at the user boundary

**Measure the outcome users need at the boundary where they experience it.** A service-level indicator describes that outcome; a service-level objective sets its target over a defined period.

## How it works

CPU utilization explains resource behavior but is not an API success measure. A backend can report success while a proxy drops the response. Measure at a suitable outer boundary and include correctness and response time when users depend on them. A wrong answer with a successful transport status is still a failed outcome.

Choose the denominator deliberately. Request-based indicators weight busy periods more heavily. Time-window indicators give each window equal weight and need an explicit definition of a good window. Neither is inherently the same measure as the other.

## What to check

An internal objective should leave room before contractual promises are breached. Perfect availability is rarely achievable or worth its marginal cost. Availability asks whether service works now; durability asks whether stored data survives. Neither alone certifies the other.

A good-event ratio needs an explicit valid-event denominator so excluded traffic does not silently inflate health.
