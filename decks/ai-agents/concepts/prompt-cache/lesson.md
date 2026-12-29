# Prompt caching

**A model service can reuse its work only for a beginning that is exactly as before. One changed character ends the reuse from that point on.**

## What is reused

The **prompt** is all the text sent to a **model** (a program that reads and writes text) in one call. Before answering, the model has to process it.

Many services keep that work for a while and reuse it when a later prompt **starts** the same way. The shared start is the **prefix**. Reused input is usually cheaper and faster.

Each part is processed in the light of everything before it. So identical instructions after a different line do not match.

## Order matters

- Put what stays the same first: instructions, tool descriptions, shared documents.
- Put what changes last: the time, the user's details, the new question.

A timestamp on the first line spoils reuse for everything after it. So does a list that comes out in a different order each time.

## What it is not

It reuses work on the input, not old answers. The model still writes a new reply.

Kept work expires if it is not used, so reuse is never guaranteed.

## Try the run

![Two requests are two rows of blocks: rules, tools and a changing time. Change which comes first and whether request 1's work is still cached. Matching blocks turn green from the left until the first difference; everything after turns amber and goes through the model.](lab:flow)
