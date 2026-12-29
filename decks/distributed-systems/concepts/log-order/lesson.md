# Order in a log

A **log** is a list of messages that only grows at the end. A large one is cut into **partitions**, each its own list. **Order holds only within one partition, and only if its reader finishes each message before starting the next.**

## Which partition

The sender gives a message a **key**, such as an account number. The same key goes to the same partition, so one account's messages stay in order. Two keys have no order between them.

Readers form a group, and each partition goes to **one** reader in it. More readers than partitions leaves some idle.

## Stored in order, handled out of order

- A reader hands messages to several threads, and a later one finishes first.
- A failed message is put aside to retry, and the ones behind it go ahead.
- The number of partitions changes, so a key moves while older messages still wait elsewhere.

If order matters, either handle one key strictly in turn, holding back what follows a failure, or make the handler cope with any order, for example by ignoring an older version.

![Three events of one account, marked with one, two and three dots, wait in two lines among other traffic. Workers take them to the account book, where they should arrive as one, two, three. The first event always fails once. The learner chooses which line an event joins, whether one worker or several handle an account, and whether a failure holds the ones behind it. Events that arrive out of turn turn red in the book.](lab:trace)
