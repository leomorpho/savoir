# Shared rate limits

A provider may allow only so many calls a second. **Workers that each behave can still break a shared limit, so count it in one place or give out shares that add up to it.**

![Workers and a provider that takes four calls. Change how the budget is split and the traffic, then run.](lab:flow)

## Local limits add up

Each worker limits itself to 10 calls a second. Ten workers make 100. Start more workers and the total rises, though no setting changed.

- **Fixed shares** are simple. But the number of workers must be known, and a busy worker cannot use an idle one's share.
- **A shared counter** that all ask is accurate. It adds a delay to each call and can fail, so decide what happens then, for example a small local limit.

## Bursts

A common limiter is the **token bucket**. Tokens drip in at a steady rate, up to a maximum, and each call takes one. After a quiet spell the bucket is full, so many calls can leave at once. The steady rate holds only over time.

## When refused

"Too many requests" means wait, for as long as the provider says if it says. A retry is another call: it needs a token too.

## In Temporal

A **task queue** can limit how fast its **activity** tasks (units of outside work) are handed out, for all its workers together. It counts tasks, not the calls each one makes.
