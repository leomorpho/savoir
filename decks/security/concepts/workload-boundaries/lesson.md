# Workload boundaries

**A workload can exercise the authority granted by its runtime, not just the functions in its source code.** Review deployment permissions, identities, mounted secrets and host access as one authority path.

## The boundary

A container with broad administration capabilities or host mounts may undo the boundary people expect from containerisation. Drop unnecessary capabilities, run with a restricted identity, limit writable paths, and enforce resource limits. Keep these controls outside the workload's own ability to remove them.

## Apply it

Permission to create workloads can indirectly grant access to identities and secrets those workloads may use. Admission rules and separate trust domains should restrict which service identities, mounts and privileges a deployer can select. A namespace name alone is not an authority barrier.

Apply the same reasoning to automation runners. Executing untrusted code inside a job gives it the job's available authority. Avoid attaching secrets merely because later steps are trusted; isolate untrusted execution from release and production credentials.
