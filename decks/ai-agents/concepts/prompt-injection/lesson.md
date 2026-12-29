# Prompt injection

**Text a model reads can steer what it does: a web page, a file, a tool's result or its description. Telling it to ignore such text is not enough, so limit what can happen.**

## One stream of text

A **model** reads one stream of text and cannot reliably tell your instructions from instructions planted in the material. An **agent** is a program where the model picks actions, called **tools**. Planted text that sways it can sway those actions. This is **prompt injection**.

It can hide anywhere the model reads. A tool's **description** is read as soon as the tool is offered, before it is ever run.

## What does not settle it

Warnings in your instructions and filters for suspicious phrases lower the odds. They give no guarantee: the wording can always change.

## What holds

Treat outside text as **untrusted**, and decide in code what the run can do. Theft needs three things together:

- access to private data
- untrusted text to read
- a way to send something out

Remove one, or require a person's approval at that step.

## Try the run

![The model reads a web page carrying a planted order to send secrets. Change whether it can reach a private file and how the way out is guarded: open, waiting for your approval, or walled off. On a run, the file or public result travels to the exit and gets out, waits or stops.](lab:flow)
