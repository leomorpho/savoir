# Which change knew about which

Two versions of the same data turn up. May one replace the other? **Only if it was made after seeing the other. A higher number or a later time does not show that.**

![A laptop and a phone, each with a pile of edits per writer. Change who had seen whose edit and the conflict rule, then watch which copies stay.](lab:flow)

## One number is not enough

Say every save gets the next number. A laptop and a phone both read version 4. The laptop saves and gets 5. The phone, which never saw 5, saves and gets 6. Replacing 5 with 6 looks right and silently loses the laptop's change.

The number tells which arrived later. It says nothing about what the writer had seen.

## A note of what was seen

Give each **writer** its own counter. Each version carries a note: for every writer, the latest change of theirs that it includes.

Compare two notes:

- One covers everything in the other, and more: it was made after seeing it. Replacing is safe.
- Each has something the other lacks: they were made without knowing of each other. This is a **conflict**, to be settled by merging or asking.

One shared number or one timestamp cannot tell these two cases apart.

## The price

The note has an entry for each writer. With few writers it stays small. With very many it grows, and every version carries it.

## In Riak

Riak KV attaches a **causal context** to each stored value; you read it and send it back with your update. With `allow_mult` set to true, concurrent writes are kept side by side as **siblings**. Riak recommends **dotted version vectors** as the form of this context.
