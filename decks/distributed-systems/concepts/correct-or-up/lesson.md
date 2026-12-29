# Correct or available

**During a network split, a site that cannot verify the latest changes must either refuse a request or answer from a possibly old copy.** Refusing uncertain requests preserves **strong consistency**: answers respect completed changes. Answering every request keeps the service **available**.

## Not "pick two of three"

This is often told as the CAP theorem: consistency, availability, partition tolerance, pick two. A **partition** is a network split, and you do not get to choose whether one happens. The real choice is what to do during one.

It is also not one choice for a whole system. Each operation can differ:

- Selling the last seat: refuse when unsure.
- Showing a like count: answer with what you have.
- Adding to a shopping cart: accept now and merge later.

## When nothing is broken

Without a split you can have both. But keeping copies strongly consistent requires communication, on reads, writes or both. That takes time, especially across continents. A local read may be fast because the write already paid that cost.

![Two shops lose their connecting link after one sells the last seat or changes a like count. Choose refusal or a local answer: the other shop either turns a customer away, sells the seat twice, or shows an old count. After the link returns, choose a freshness check or a local answer and watch the extra trip needed for the check.](lab:trace)
