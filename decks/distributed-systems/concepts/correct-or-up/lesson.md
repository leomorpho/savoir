# Correct or available

**While the network is split, a machine that is cut off must either refuse a request or answer without knowing the latest changes.** Refusing keeps answers correct. Answering keeps the service **available**.

## Not "pick two of three"

This is often told as the CAP theorem: consistency, availability, partition tolerance, pick two. A **partition** is a network split, and you do not get to choose whether one happens. The real choice is what to do during one.

It is also not one choice for a whole system. Each operation can differ:

- Selling the last seat: refuse when unsure.
- Showing a like count: answer with what you have.
- Adding to a shopping cart: accept now and merge later.

## When nothing is broken

Without a split you can have both. But an answer that is certainly up to date still needs machines to check with each other, which takes time, especially across continents. So there is a second, everyday trade: speed against freshness.
