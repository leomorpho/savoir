# Workload boundaries

**A workload can use all the authority its runtime grants, not just what its source code does.** Review deployment permissions, identities, mounted secrets and host access together.

## What does the mount expose?

A mount makes host files visible inside a container. Here, the process identity can read the files it sees. Watch whether the mount includes the secret folder.

![Change the mounted folder and watch which parts of the host folder tree appear inside the container. A read-only whole-disk mount still exposes the secret files.](lab:example)

Read-only prevents writes, not reads. A restricted mount exposes only the subtree the job needs. The scene shows file access, not every part of container isolation.

## Apply it

Broad administration rights or host mounts can undo the protection expected from a container. Drop unneeded capabilities, use a restricted identity, limit writable paths and set resource limits. Enforce these controls outside the workload's ability to remove them.

Permission to create workloads can indirectly grant the identities and secrets those workloads may select. Admission rules, checks before deployment, must constrain these choices. A namespace name alone is not an authority barrier.

Automation runners work the same way. Unreviewed code has the job's available authority, so isolate it from release and production credentials.
