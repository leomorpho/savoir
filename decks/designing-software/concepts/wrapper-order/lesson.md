# Wrapping changes who gets to run

**An outer wrapper can stop inner code from running, or run it several times.** So the order of wrappers is part of what the code does.

## Short circuits

A **wrapper** is code that runs around another function. A **cache** wrapper can return a stored answer without calling what is inside it.

This page is for members only. Watch what the stranger gets after a member has visited.

![A member and a stranger ask for a protected page. Change which wrapper is outside: the cache or the access check.](lab:page)

With the cache outside, a hit skips the access check. The check must be on every path that can return protected data. If different callers may see different data, the cache key must include what decides that.

## Repeats and waits

A **retry** wrapper calls everything inside it again, so logging, charging or using up a quota can happen twice. A **transaction** wrapper decides what commits together. A **timeout** wrapper may stop waiting while the inner work goes on.

## Trace the paths

Read from the outside in. For each wrapper ask: can it return early, retry, change arguments or catch errors? Then trace a success, a cache hit and a failure. No single order is right for everything.
