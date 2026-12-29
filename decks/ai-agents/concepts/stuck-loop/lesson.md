# Stuck loops

**Limit the whole run, not only each call. An agent can go round in circles while every single call succeeds.**

## How it happens

An **agent** is a program where a language **model** picks the next step, again and again. The steps use **tools**, actions such as searching.

A search returns an empty list. That is a success: no error, nothing to retry. The model searches again the same way, and gets the same list. Or a tool rejects an input, and the model sends it back unchanged.

A time limit on each call never fires, because each call is quick.

## Run limits

Your program, not the model, counts and stops:

- the number of steps
- the total **tokens** (the chunks of text a model reads and writes) or money spent
- the total time

It can also spot **no progress**: the same tool with the same inputs while nothing has changed. Then it can tell the model, or stop.

A stopped run should say what was done and why it stopped, rather than pose as finished.

Counting steps alone cannot tell a stuck run from a long, useful one. It only guarantees an end.

## Try the run

![The model sends the same call round a loop to a search box, and every lap leaves a mark of what came back: an empty one or a new clue. Change the stop rule and the closing message. A per-call timer never ends the loop, a step cap drops a bar after three laps, and a sameness check needs two equal marks. A flag then says what the user is told.](lab:flow)
