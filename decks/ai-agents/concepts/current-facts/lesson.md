# Finding current facts

**A model does not learn what changed after it was built. Fetch the fact when you need it, and check that it belongs to exactly the item asked about.**

## Look it up

A **model** is a program that reads text and writes text. It learned from a fixed collection of text, so it cannot know this morning's price.

**Retrieval** means your program searches a trusted source and puts what it finds into the **prompt**, the text sent to the model. Update the source and the next answer can use it.

**Fine-tuning** means training the model further. It is good for teaching a tone or a format. It is a slow and unreliable way to teach facts that change.

## Near is not the same

Search by **meaning** finds text that is similar, which helps when people use other words. But two part numbers one letter apart are very similar and are different things.

For codes, names and IDs, also match the **exact** characters, and check the record found carries the one asked for.

## Only as fresh as the source

A search over last month's copy returns last month's price. Keep track of how old the source is.

## Try the run

![Model memory, an old catalogue and a live catalogue each hold the asked part (square mark) and a look-alike (round mark); bars show a price date. Change the source and whether the ID must match exactly. The fetched card turns green or red against the asked one.](lab:flow)
