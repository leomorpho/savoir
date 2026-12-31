# Clients need a stable contract

**An API promises behaviour that clients depend on, including its errors and repeated requests.** Whatever a client reads, it may rely on.

## Errors a client can use

An **API** is the set of operations a program offers to other programs. Here the server is busy, and its team has changed only the wording of an error. Watch the line the client tests.

![The code of a client next to a server reply before and after its error message was reworded. Change what the client reads and see which branch runs.](lab:desk)

So give errors stable codes that machines read. Words are for people and can change or be translated. Tell a throttled client when to retry, and say whether its own limit or a general overload stopped it.

## The rest of the contract

- An **idempotent** operation has the same intended effect when repeated, though the reply may differ. Operations that create things need a rule for duplicates.
- Make an update conditional on the version the client read, so a stale write is refused.
- A replacement must accept at least what was allowed before and deliver at least what was promised.
- Reject malformed input and unknown filters. Every quirk or query option you accept must be supported for a long time.
