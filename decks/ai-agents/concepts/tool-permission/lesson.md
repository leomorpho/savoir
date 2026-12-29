# Tool permissions

**Give an agent only the tools and access this task needs, not everything that you are allowed to do.**

## Why your own rights are too many

An **agent** is a program in which a language **model** picks actions, called **tools**, such as reading files or sending mail.

You can delete your files, yet you do not do it because a web page asked. A model can be steered by text it reads, or simply misunderstand, and then act at once. Whatever it holds can be used.

## Fit access to the task

- To review a document: read that document. No sending, no deleting.
- To fix one project: write inside that project only.
- Prefer access that **expires** when the task ends.

Be strictest when the agent reads material from outsiders.

## Keys stay with the program

A **credential** is a secret, such as a key or password, that proves who is asking. Keep it out of the model's text. The program adds it when it runs a tool.

Limits must be enforced by the program or the target system. An instruction saying "do not send" is not a limit.

## Try the run

![A model, some files, a fence around what it may reach, and one tool per right: eye reads, pencil writes, plane sends, bin deletes. Change the fence and the rights. A run does the task, then shows any extra file or action left exposed.](lab:flow)
