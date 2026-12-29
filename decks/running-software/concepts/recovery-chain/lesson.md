# Bootstrap recovery without its failed dependencies

**Break recovery dependency cycles before an incident.** A plan cannot rebuild its prerequisites using only the service those prerequisites require.

## How it works

Draw the recovery tasks and their prerequisites. If the pipeline needs credentials from a secrets service that only the pipeline can restore, something external must start the process. Keep a small tested bootstrap path with independently reachable tools, artifacts and credentials.

Emergency access hidden behind the same unavailable sign-in system does not provide independence. Bound its permissions, protect it and test access under the intended failure scenario. The goal is controlled recovery, not routine bypass.

## What to check

Tasks that can run together do not all add to elapsed time. The longest dependency chain determines the earliest completion, with resource contention and retries adding delay. Moving a large backup has a lower bound set by bytes and usable transfer capacity. Include constrained links, cold data reads, provisioning and validation rather than estimating recovery from command execution alone.

Prepare failover paths that use already-running serving mechanisms rather than requiring a complex control plane to create resources during the outage. Rebuilding a definition may produce a new provider identity that must regain access.
