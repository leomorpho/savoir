# Grounded answers

**A citation shows where an answer points, not that it is right. Check that the evidence was there, was used, and really says what is claimed.**

## Three ways to fail

A **model** is a program that reads and writes text. In many systems, a program first searches your documents and puts passages into the **prompt**, the text the model reads. The answer then cites them.

- **Missing:** the passage that settles the question was never in the prompt. Fix the search.
- **Ignored:** it was there, but the model answered from what it had learned before, or guessed.
- **Contradicted:** the model cites it and says something it does not say. A rule is quoted and its exception skipped.

The last one looks most trustworthy, because a reader sees a real, relevant source.

## Checking

Compare the claim with the cited words, including conditions and exceptions. Code can confirm that a quoted sentence exists. Whether it supports the claim takes a person, or a second check that you have tested.

Let the model say "the sources do not say". Without that way out, it is pushed to produce something.

## Try the run

![The model's claim is a beam that must rest on the passages it was given. Change what was retrieved (nothing, the general rule, or also its exception) and whether the model guesses, follows the evidence or claims everyone is eligible. Without support the claim topples.](lab:flow)
