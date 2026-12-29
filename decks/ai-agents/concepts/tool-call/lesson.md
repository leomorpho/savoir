# Tool calls

**A model cannot act. It writes a request to use a tool, and your program decides whether to carry it out.**

## The exchange

A **model** is a program that reads text and writes text. A **tool** is an action your program offers, such as "send email", described to the model by its name and inputs.

1. The model writes a **tool call**: which tool, with which inputs.
2. Your program reads it. It may check it, refuse it, ask a person, or run it.
3. The program sends the model the result.

Only step 2 changes anything in the world.

## Words are not actions

A reply saying "I have sent it" is just more text. The model may write that without making any call, or when its call was refused or failed. To know what happened, look at what the program ran and what the target system records.

## Where control lives

Since the program runs every call, it is the place for limits: who may do what, how large a payment may be, which files may be touched. A line in the instructions only asks the model to behave. A check in code holds whatever the model writes.

## Try the run

![A model, your program's gate with a barrier, and a mailbox. Change whether the model writes a send call or only says "sent", and whether the gate allows calls. Words go to you and the mailbox stays empty. A call reaches the gate: refused there, or passed, and an email lands in the mailbox.](lab:flow)
