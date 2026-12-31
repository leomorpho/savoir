# Small batches reduce the return journey

**Small, compatible changes are easier to review, integrate and recover than a long accumulation of work.** Frequency helps when it comes from controlling batch size and risk.

Three independent changes ship. Search fails. Watch which changes come back when its whole package rolls back.

![Compare one package with three. The red page shows the failed search change. See which working pages stay live.](lab:ship)

Smaller packages let you undo less. They cost more deployments, and each version still has to work with its neighbours.

## Keep divergence short

On a long-lived branch, both your work and other people's work keep changing. Their interactions accumulate, so integration grows harder than merely applying one old patch. Integrate working slices often, using an inactive path or feature switch when unfinished behaviour must stay hidden.

Large reviews also wait for large blocks of reviewer time. That delay extends branches and encourages still larger batches. Separate mechanical edits from behaviour changes when it makes the review easier to understand.

## Coordination still matters

One shared repository can make a source change atomic across projects. It does not make separately deployed versions roll out atomically. Separate repositories need compatible contracts and explicit dependency upgrades.

If two libraries require incompatible versions of a shared dependency, choosing a version is not enough: reconcile the constraints and verify compatibility. A supported platform path reduces repeated work when it is the easiest useful default, rather than a mandate that hides unmet needs.
