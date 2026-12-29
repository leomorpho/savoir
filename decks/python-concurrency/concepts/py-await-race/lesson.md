# One thread, still a race

**Async tasks take turns at await, so data can change while you wait. Keep a check and its change together with no await between them, or hold a lock across both.**

![Two buyers check, wait for payment and take a seat on separate lanes. A seat lane shows both claims when protection fails. Change reservation order and database enforcement; rounds specify one process or two, so a process lock has a visible limit.](lab:trace)

## The false comfort

Only one task runs at a time, and between two awaits no other task can cut in. That sounds as if races were impossible. But at an await that really waits, other tasks run.

    if seats > 0:
        await charge(user)
        seats -= 1

Two tasks can both see one seat, both wait for the charge, and both take it. This is a **race**: the result depends on who runs in between.

## Two fixes

Change first, with nothing in between:

    if seats > 0:
        seats -= 1       # claimed
        await charge(user)

If the charge fails, give the seat back.

Or hold one shared `asyncio.Lock` over the whole check, wait and change:

    async with seat_lock:
        ...

## Its limit

That lock lives in one process. A second copy of your program has its own, and they do not see each other. When the data is shared, let the place that stores it enforce the rule, for instance a database doing check and change in one step.
