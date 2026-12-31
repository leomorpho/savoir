# Replace one slice at a time

**Reduce migration risk by switching small, observable slices while the old path still works.** A new implementation has to prove its behaviour before it owns production results.

## Make a seam

A strangler migration routes some operations to the replacement and leaves the rest on the original. Branch by abstraction places an interface around an in-process dependency so implementations can be exchanged without one long code branch.

A shadow or parallel run sends the same input to both implementations and compares results while only the original is authoritative. Keep the new path's external effects disabled or safely isolated. Running both payment paths is not merely a comparison.

Choose <kbd>Who charges?</kbd> and watch the real coins, not only the printed results.

![Both engines calculate the same bill and print matching results. Choose which engines may charge; the original can act alone, the trial can take over, or both can send real payments.](lab:billing)

Two matching calculations can still create two real charges.

## Switch a stable group

Roll out by a stable tenant or user cohort when a workflow needs a consistent path across requests. Randomly choosing every request can send one workflow through incompatible versions. Define the health measures and stopping conditions before expansion.

Migration progress means old traffic, ownership and code are retiring. Adding a replacement that never displaces the original creates another permanent system.
