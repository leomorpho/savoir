# RED and USE answer different questions

**Use RED to see request outcomes and USE to investigate resource limits.** These views complement one another rather than compete.

## How it works

RED means rate, errors and duration. It treats a service as a boundary: how much work arrives, how often it fails and how long it takes. Inspect distributions and affected groups when aggregate values hide a slow minority.

USE means utilization, saturation and errors for each resource. Utilization asks how busy it is. Saturation asks whether work is waiting beyond immediate capacity. Errors ask whether the resource fails operations. Apply the checklist to CPU, memory, storage, connections and other constrained resources, choosing signals that match their behavior.

## What to check

High utilization is not automatically a problem, and low utilization does not exclude waiting elsewhere. A device can process concurrent work, so busy time alone may not show its remaining capacity. Start with the user symptom, identify the constrained path, and connect resource evidence to that symptom before changing capacity.
