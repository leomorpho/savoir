# A tool turn

**Before asking the model to continue, give it one result for every tool it asked for. A failure is a result too.**

## The loop

A **model** is a program that reads text and writes text. A **tool** is an action your program offers, and a tool call is the model's request to use it.

The model keeps no memory between calls. Each time, your program sends the conversation so far. One reply may ask for several tools, each request with its own ID.

So the program:

1. handles every request
2. attaches each result to its request's ID
3. sends them all back, then lets the model go on

Every request must be answered. Many services reject a conversation with a request left open.

## Bad news

If a tool fails, times out or is refused, return a result that says so, clearly: "file not found", not an empty success. The model can then fix its input, try another way or tell the user.

## When the turn ends

Each reply carries a **stop reason**, saying why the model stopped: it wants tools, it has finished, or it was cut off at a length limit. A cut-off reply is not a finished one.

## Try the run

![Tool A failed and tool B worked or was too slow. The next turn has a square and a round socket for their results. Change how A's failure is returned and what is sent for B. The turn goes on only when both sockets are honestly filled.](lab:flow)
