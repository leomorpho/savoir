# Handing off work

**A helper you call returns its findings, and you decide what happens next. A handover gives the other agent the job. Know which one you built.**

## Two shapes

An **agent** is a program where a language **model** (a program that reads and writes text) picks the steps. It can use a second agent in two ways.

- **As a helper:** the caller sends a task, waits, and gets a report back. The caller stays in charge. To it, the helper is like any other **tool**, an action it can ask for.
- **As a handover:** the other agent takes over the conversation and answers the user from then on.

## What a helper sees

Usually only what it is given. The text a model can see in one go is its **context**. A helper with its own context does not know what the user said earlier unless the task says so.

That separation is useful. The helper's long searching stays out of the caller's context, and the helper can have fewer permissions, such as reading without booking.

## What comes back

A report is a model's claim. Check what matters before acting on it. And the duty to finish the user's task stays with the caller.

## Try the run

![The Model sends a specialist a card with the job, with or without the customer's no-overnight chip. Change whether findings return or the baton passes, and what the card carries. Without the chip the specialist brings the red night fare. The baton shows who acts next and turns red when the wrong one holds it.](lab:flow)
