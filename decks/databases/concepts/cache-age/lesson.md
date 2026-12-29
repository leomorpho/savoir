# Expiry is not freshness

**An expiry time limits how old a copy may get. It does not make the copy right: it can be wrong from the first second.** Caches stacked on each other can add up.

## One cache

A **cache** keeps a copy of an answer, to save asking the source again. The **expiry time** says how long the copy may be reused.

The source knows nothing about that clock. It can change right after the copy is made, and the cache goes on handing out the old answer until the time runs out. "Not expired" means only "not yet too old to use".

## Layers

Often there is a cache near the source, another nearer the user, and one in the user's device. A later cache may copy an answer that is already nearly expired, then start a full clock of its own. The answer can then live far longer than any single setting suggests.

To prevent this, pass along how old the copy already is, or the moment it must end.

## Choosing

Pick the time by asking how long a wrong answer is acceptable. If a change must be seen at once, expiry alone will not do it.


![A nearly expired page is copied to an outer cache, each with a bar of time left. Change whether the outer clock restarts, carries the age or revalidates, and when the source changes, then watch what survives the original deadline.](lab:trace)

## In HTTP

`Cache-Control: max-age` says for how many seconds a response counts as fresh. A cache adds an `Age` header saying how old the response already is, so the next one counts that time against `max-age`.
