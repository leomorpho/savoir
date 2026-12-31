# RED and USE answer different questions

**Use RED to see how requests fare and USE to find the resource they wait for.** A calm CPU chart does not show that users are fine.

## How it works

**RED** means rate, errors and duration: how many requests arrive, how many fail and how long they take. It watches the service from outside, as a user would.

Five requests arrive at once. Each needs a moment of CPU and then a long read. Watch where they stand.

![Change Requests from 2 to 5. Each request uses the CPU briefly, then one of two disk lanes. With 5, three wait for the disk while the CPU is idle.](lab:rush)

The CPU was idle and users were still slow. **USE** would have found it: check each resource for utilization (how busy), saturation (work waiting) and errors.

## What to check

- Start from what users see, then follow the path of a slow request.
- Ask USE of CPU, memory, disk, network and connection pools.
- A busy resource is no fault by itself. A device that serves many requests at once can be busy and still have room.
- Averages hide a slow minority, so look at the spread of durations.
