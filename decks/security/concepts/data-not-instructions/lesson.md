# Data and instructions

**Keep user values separate from instructions.** An interpreter follows instructions written in its own language. A word that is ordinary text in one place can be an order in another.

## One poster

Imagine a printer that reads one line: a command, a copy count and a box for the title. Watch what happens to the title “Two copies”.

![Paste the title among the orders, put it in its box or leave it out. Watch the copy count change and what gets printed.](lab:printer)

Only the title box preserves both the title and the original job.

## Where the distinction matters

- **Queries.** Write a fixed query and supply values separately as parameters. A search term belongs in a parameter.
- **Templates.** Put user text in a variable. Compiling it as template source lets the engine interpret it. Escaping the output afterwards comes too late.
- **Browser output.** HTML text, attributes, URLs and scripts have different rules. Use a maintained template system that handles each context. Keep user data out of executable source. Check allowed URL schemes separately.
- **Stored objects.** Some formats can rebuild objects that run code. For untrusted input, use a data-only format, specify the allowed types and check the structure and size.
