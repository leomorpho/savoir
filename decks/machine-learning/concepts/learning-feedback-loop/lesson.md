# Learning from your own decisions

**A deployed model changes which outcomes are observed. Retraining on those outcomes can reinforce its earlier choices.**

## How it works

A lender sees repayment only for approved applicants. A recommender sees clicks mainly for displayed items. Missing outcomes for rejected or unseen alternatives are not negative labels; they are unobserved.

Change <kbd>Approvals</kbd> and watch which outcomes reach the lower row.

![Applicants stand in score order. Choose loans for low scores, high scores or a sample from both. Only approved applicants step forward and get a result, which moves into the new training data. The other places stay empty.](lab:selection)

The new data keep the old policy's gaps. Sampling both ranges improves coverage but does not reveal every missing outcome.

## What to check

Logging the policy's probability of each chosen action, its **propensity**, can help evaluate a different policy. Outcomes are reweighted by how often the new policy would choose the action compared with how often the logging policy did.

This requires overlap: actions the new policy might take must have some chance under the old one. No weighting recovers outcomes for an action never observed. Very rare actions receive large weights and can make estimates unstable. Randomized exploration can improve coverage, where appropriate for the task.

Keep the observation process with the training data. Recency alone does not remove selection bias, and retraining on more of the same selected outcomes may deepen it. Validate important behavior after any change: jointly learned features mean even a small input change can alter predictions elsewhere.
