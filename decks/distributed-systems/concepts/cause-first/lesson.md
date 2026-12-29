# The answer before the question

**Copies that end up equal can still show things in an impossible order on the way. A system can promise that nobody sees an effect before its cause.**

## Equal in the end is not enough

Data is kept in several places, and changes travel between them by different routes. Someone posts a question. Another person reads it and replies. A third copy may receive the reply first.

For a while, its readers see an answer to nothing. Later both arrive and all copies match, but people have already seen the impossible.

## Keeping cause before effect

Let each change carry a note of what its writer had seen. A copy that receives a reply before the question holds the reply back until the question arrives. This promise is called **causal consistency**.

Changes that did not know of each other have no required order. Two unrelated posts may appear one way round to you and the other way round to me.

## What it costs

It is weaker than "always see the latest". A copy may be behind, as long as what it shows makes sense.

That weakness helps. A site cut off from the others can keep serving its users and still keep the promise: it shows what it has, in a sensible order. Waiting for the latest would mean stopping.

![A question and its reply, two sheets from two people, travel to one reader’s screen. The reply may arrive first. It can carry a small tag that names the question, and the reader’s side can have a waiting shelf. Only with both does an early reply rest on the shelf until its question is there. Otherwise it stands alone on the screen for a while and the reader is confused. The learner sets the arrival order, the tag and the shelf.](lab:trace)

## In MongoDB

In a **causally consistent client session**, MongoDB runs causally related operations in an order that respects that relationship, even across members of a replica set. For the full guarantees in all situations, including network partitions, use read concern `majority` and write concern `majority`.
