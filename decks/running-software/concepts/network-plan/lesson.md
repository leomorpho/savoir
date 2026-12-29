# Address space is capacity

**Plan addresses as both unique names and a finite resource.** Two isolated networks can reuse addresses until a connection makes one destination ambiguous. A workload also needs an available address even when CPU and memory are plentiful.

## How it works

Choose non-overlapping ranges for networks that may later communicate. Record allocations centrally and leave growth space. Different prefix lengths do not prove that ranges are disjoint: a smaller range may sit entirely inside a larger one.

Some container networks give every workload a routable address. Nodes, spare reservations and rolling replacements can consume addresses too. Plan peak deployment capacity, not only today's running count. Adding machines cannot fix a subnet with no usable addresses.

## What to check

When overlap already exists, exposing one service through an endpoint or translating addresses may avoid joining whole networks. These are narrower solutions with their own routing and operations costs.
