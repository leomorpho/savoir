# Fixed workflow or agent

**If you already know the steps, write them into the program. Let a model choose the steps only when they depend on what turns up.**

## Two designs

A **model** here is a language model: a program that reads text and writes text.

In a **fixed workflow**, your code decides what happens next. A step may ask a model something, but the path is set.

An **agent** is a program in which the model picks the next step, again and again, using **tools**: actions the program offers, such as searching or saving.

## What freedom costs

An agent can handle a task nobody could plan in advance. In return:

- it may skip or reorder a step you needed
- it often makes more model calls, so it is slower and dearer
- two runs can take different paths, so it is harder to test
- every choice can go wrong, and over a long run small chances of error add up

Telling it "always do these checks" makes skipping rarer, not impossible.

## Mixing them

Most systems need little freedom. Keep the required parts fixed in code, and give the model room only in the open part: reading a messy request, or hunting for the cause of a fault.
