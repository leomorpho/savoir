# Rank causes without hiding catastrophe

**Examine failure structure and consequences before reducing risk to a score.** A convenient ranking can hide a rare catastrophic outcome behind a frequent minor one.

## How it works

Fault trees express combinations of failures that can produce a loss. A minimal cut set is a smallest sufficient combination; a set containing one event reveals a single point that deserves attention. Shared causes limit the benefit of extra replicas, and independently written software can still share assumptions and fail on the same input.

Voting also requires an explicit fault model. A trusted voter comparing redundant outputs is a different architecture from untrusted peers reaching agreement. Do not transfer replica counts between those models. Fail-silent units and arbitrarily wrong units need different protections.

## What to check

Requiring either sensor to trigger a shutdown favors detecting danger at the cost of more false trips; requiring both reverses that trade. Some processes have no safe stopped state and must remain operational after faults. For dormant protection, longer intervals between proof tests leave more time for an undetected failure. Test the actual protection chain.
