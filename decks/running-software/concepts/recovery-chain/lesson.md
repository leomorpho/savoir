# Bootstrap recovery without its failed dependencies

**Break recovery dependency cycles before an incident.** A step cannot rebuild what it needs in order to run.

## A plan that cannot start

A recovery pipeline gets its passwords from a secrets service, and only that pipeline can restore the service. Neither can start: a **dependency cycle**. Something outside has to begin.

Here the vault and the company login are both down. Watch whether the spare key can be reached.

![A person must rebuild a lost secrets vault with a spare key. Change whether the key is kept in the vault, behind the login or in storage.](lab:keep)

Keep a small **bootstrap path**: tools, files and credentials that are reachable without the failed systems. Emergency access behind the same broken sign-in gives no independence. Limit what it can do, protect it, and test it with those systems switched off.

## How long it takes

Draw the tasks and what each waits for. Tasks that run together do not add up. The longest chain of waiting tasks sets the earliest finish, and shared resources and retries add to it. Moving a large backup takes at least its size divided by the usable transfer speed.

Prefer failover that uses things already running over creating new ones during the outage. A resource rebuilt from its definition may get a new identity that must be given access again.
