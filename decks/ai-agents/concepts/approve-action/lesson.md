# Approving an action

**Approve the exact action that will run, with its real inputs. A summary is the model's own account, and it can be wrong.**

## What the person sees

An **agent** is a program where a language **model** picks actions, called **tools**. For risky ones, the program can stop and ask a person first.

The model may describe the action as "send the report to your manager". What will actually run is a **tool call** with inputs: an address, a subject, an attachment. The description and the call are written separately and need not match.

So the program builds the approval screen from the call itself: who receives it, how much, which file.

## Then run exactly that

What runs must be what was shown. If an input changes, or the model proposes a new call, ask again.

## Ask when it counts

Ask before actions that are costly, leave your control or are hard to undo. If people must approve every small step, they soon approve without reading.

## Try the run

![The parcel is the call that will run, its coloured tag the real address. The person stamps what the screen shows: the parcel itself, or only the model's note. Change the screen and what happens after approval. An edit swaps the tag to a stranger's colour while the seal keeps the old one; the program then holds the parcel for a new look or lets it through. Unsealed or wrongly sealed parcels arrive red.](lab:flow)
