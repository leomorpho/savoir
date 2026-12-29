# Intent needs fresh confirmation

**Keep requested state separate from fresh evidence of achieved state.** An operator's desired configuration is intent; a device report is an observation with a time and version.

## How it works

A mismatch means convergence is unconfirmed. It does not prove that the command failed: the report may predate the change. A match also does not prove continuing health if reporting has stopped. Track expected check-ins and freshness alongside values.

Updates need a local recovery path when the candidate breaks communication. Preserve a known-good image, write the candidate separately, attempt a bounded trial boot and confirm only after essential health checks pass. Boot-selection metadata must survive power loss. Persistent-data incompatibility still needs its own plan.

## What to check

Hardware-protected credentials make copying a key harder, but successful authentication proves key use rather than healthy software. Compromised code may still invoke the protected key. Firmware verification, update integrity, authorization and operational health provide separate evidence. Trust conclusions must stay within what each observation actually establishes.
