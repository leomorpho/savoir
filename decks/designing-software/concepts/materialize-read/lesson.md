# Precompute where the work is worth it

**Precomputing moves work from reading to writing.** It pays off only if the prepared result is read often enough, and it must be kept current.

## Count the fan-out

A feed can copy each new post into every follower's ready list, or build a follower's feed when they open the app. **Fan-out** is how many places one write goes to. Here four followers get a post, and only one opens the app, once.

![Change Feed to compare copying a post to four lists with building a feed for the one follower who opens.](lab:quiet)

Copies made for people who never come are wasted. Now all four open the app three times a day.

![Change Feed to compare copying the post once per follower with building a feed on every visit.](lab:keen)

Now one copy serves every visit. An author with millions of followers makes one post enormous work, even when the average author has few. A **hybrid** copies for ordinary authors and merges very popular ones when a reader asks.

## The prepared copy

Search suggestions and report views make the same trade. Readers need to know how old the answer may be, and you need a way to rebuild it after missed updates.

Separate queues for email and push can stop one slow channel from blocking the other. They do not guarantee that a message arrives, and each channel still has to handle repeats.
