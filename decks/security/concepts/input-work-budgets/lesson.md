# Input work budgets

**Limit what parsing produces, not just the bytes received.** A small input can claim a huge size, unpack into far more, or nest very deeply.

## What does a small upload cost?

An upload is tiny on the wire. It is unpacked into memory, which other jobs share.

![Choose what each job is limited by, then watch the unpacked blocks fill the memory grid.](lab:example)

The limit on upload bytes never sees the unpacked size. Only a limit on the output stops the job while there is still room.

Check a declared size against your limit before reserving memory. Read in bounded pieces and count the real output. Give unpacked bytes, item counts, nesting depth and processing time their own limits, and stop cleanly when one is reached.

## Apply it

A regular expression can match correctly and still take far too long on some text. For input you do not trust, prefer engines with predictable cost, or bound input and run time. Compiling once does not bound matching.

A per-request limit needs a companion limit on how many requests run together. Release partial work on failure, and count rejections without logging sensitive input.
