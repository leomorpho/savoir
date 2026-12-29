# Cost per call

**You pay for everything the model reads and writes in a call, not only the answer you see.**

## What is counted

A **model** is a program that reads text and writes text. It counts text in **tokens**, chunks about the size of a short word. The **prompt** is everything sent in one call.

What goes in:

- your instructions and any documents
- the descriptions of every **tool** (an action the model may ask for), used or not
- the whole conversation so far

What comes out:

- the visible answer
- with some models, hidden **reasoning**: working text written before the answer, which you may not see but are billed for

Input and output usually have different prices.

## It grows

The model keeps no memory between calls, so each new message is sent with all the earlier ones. A long chat therefore costs far more per message at the end than at the start, and the total grows faster than the chat.

## Look, do not guess

Services usually report the tokens used by each call. Those figures show where the money goes.

## Try the run

![A chat history, a model and a billing column that grows one block for each 10 units. Change which history is sent and whether hidden reasoning is counted. Resent old messages raise the bill; uncounted reasoning stays behind a screen as a red gap; trimming too far leaves the evidence out.](lab:flow)
