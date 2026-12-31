# Address space is capacity

**A workload needs a free address, not only free CPU and memory.** Plan addresses as unique names and as a limited supply.

## How it works

Six tasks want to start. Two machines have room for eight, and the subnet has four addresses. Watch what stops the others, then try adding something.

![Change Add to give the cluster a third machine or more addresses. Six tasks need a seat and an address each. Only more addresses let them all start.](lab:full)

A scheduler places a task only where everything it needs is free. In many container networks every task gets its own routable address.

## Plan for the peak

- Nodes, reserved spares and rolling updates use addresses too. An update that starts new tasks before stopping old ones needs both sets for a while.
- Leave room to grow. Record which ranges are taken.

## Keep ranges apart

Networks that may later connect need ranges that do not overlap, or one address means two places. A different prefix length does not prove this: a small range can sit inside a large one. When ranges already overlap, expose a single service through an endpoint, or translate addresses. Both add their own cost.
