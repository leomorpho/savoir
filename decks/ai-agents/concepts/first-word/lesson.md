# Time to first word

**A slow first word does not prove the model is slow. The request may be waiting its turn, or a long prompt is still being read. Time each part.**

## Three parts

A **model** is a program that reads and writes text. A request to it goes through:

1. **Waiting** for a free machine. Grows when demand is high.
2. **Reading the prompt**, the text sent in. Grows with its length.
3. **Writing** the answer, one small chunk (a **token**) after another. Grows with its length.

The first word appears only after 1 and 2 are done and its first chunk is written. A faster writer does nothing for a queue.

## Streaming

**Streaming** shows each chunk as soon as it is written, instead of all at the end. The user sees something much earlier in a long answer.

It does not shorten the waiting or the reading, or much change the time to the last word. Some models also generate hidden reasoning before visible words; streaming does not reveal that work.

## Fix the part that is slow

Waiting needs more capacity or fewer requests. Reading needs a shorter or reused prompt. Writing needs shorter answers or a faster model.

## Try the run

![The road is the time one request takes: a queue, the pages of the prompt, then writing, each as long as it lasts. A flag stands where the first chunk reaches the reader. Change the fix and whether chunks stream. Each fix shortens only its own stretch; streaming plants the flag after the first chunk is written, while waiting for everything plants it at the end of the road.](lab:flow)
