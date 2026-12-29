# Everything that changes the answer

**A cached answer may be reused only for a request that would get the same answer. So the key must include every input that changes it.**

## The key

A **cache** stores answers under a **key**, a label built from the request. Same key, same stored answer. The cache never checks whether it fits this caller.

Often the key is just the address asked for. But the answer may also depend on who is asking, what they are allowed to see, their language, the app version or a setting. Some of these travel out of sight, in the sign-in details or the browser's settings.

## Two ways to fail

**Too little in the key:** someone gets an answer meant for another, perhaps their private data. Tests with a single user never show it.

**Too much in the key:** things that do not change the answer, such as a tracking code, make every key new. The cache rarely hits.

## What to do

List what the code reads while building the answer. Put those in the key, and leave out the rest. Use the coarsest thing that decides the answer: the role rather than the person, if only the role matters. If you cannot tell, do not share that answer between users.


![Six visitors ask a cache for a page. Its pigeonholes are labelled by what the key includes: one hole hands everyone the first caller's page, one per colour serves each correctly, and six make the server build every page again. Change the key and what the page varies by.](lab:trace)

## In HTTP

The `Vary` response header names request headers that influenced the answer, so a cache reuses it only when those match. `Cache-Control: private` forbids shared caches from storing a response meant for one user.
