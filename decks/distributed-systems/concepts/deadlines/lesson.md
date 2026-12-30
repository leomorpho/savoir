# Deadlines

**A limit on each call does not limit the whole request.** Calls that follow each other add up, and so do retries. A request needs one **deadline**, a moment by which it must be finished, shared by everything done for it.

## Why separate limits are not enough

A **retry** sends a failed call again. Each call can stay within its own limit while the whole request takes much longer. The user may leave while the calls below keep working.

![The user waits 10 s. Each service cancels at its limit and checks the time before a retry. Change Time limit to see how long each call gets.](lab:trace)

## Pass down what is left

The first service sets the time for the whole request. Each call gets only the **time remaining**, and may shorten it, never extend it.

Each service must stop when time runs out, cancel its own calls, and skip a try that cannot finish in time. Nothing stops by itself.

So there are two limits: one for **each try**, so a stuck try can be abandoned, and one for **the whole job**, so retries end.

![The calls share a 10 s deadline and skip any retry that cannot finish. Change At the limit to see whether work stops when the user leaves.](lab:stop)

## In Temporal

For an **activity** (a step doing outside work), **Start-To-Close** limits one attempt and **Schedule-To-Close** limits the whole activity, retries included. At least one must be set, and the docs strongly recommend Start-To-Close.
