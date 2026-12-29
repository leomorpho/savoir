# Crashed or lying

Before counting votes, decide what can go wrong with a voter. **An ordinary majority protects against machines that stay silent or tell the truth, not against one that lies.**

## Silent machines

The usual assumption: a machine may stop, be slow, or come back with what it had saved. What it does say is honest. Then a **majority**, more than half, is enough, because any two majorities share a machine, and that machine will not say yes to two clashing things.

## Lying machines

Now suppose the shared machine says yes to both sides, or says "saved" and saves nothing. Each side sees a proper majority. Nobody was outvoted, because the two sides heard different answers and never compared them.

A bug or an intruder can cause this. A machine that may behave in any way at all is called **Byzantine**.

## What to choose

Protection is possible, but it needs more machines and more messages, so that enough honest ones compare what was said. It is mostly for groups that do not trust each other.

Inside one company people usually choose the simple assumption. They add **checksums**, short fingerprints that reveal damaged data, and **access control**, which limits who can reach the machines. These lower the risk without making a majority proof against liars.
