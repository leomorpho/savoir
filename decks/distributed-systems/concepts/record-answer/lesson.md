# Answers you cannot repeat

A **model** is an AI program that writes an answer to a prompt. **Ask it again with the same prompt and you may get a different answer. So record the answer, and read the record instead of asking again.**

## Why "the same question" is not enough

Models usually choose words with some chance. Setting that chance to zero narrows the variation but does not promise identical text. The provider can also change the model behind the same name.

So an answer is an outside result, like a price fetched from a shop.

## What to record

Save the **whole, finished answer** before acting on it. That includes any plan it made and any action it asked for, with the details.

A run rebuilt after a crash reads them back. Asking again could give another plan, while half of the first plan is already done.

![A worker crashes. A repeat with a new ID is harmless here. Change What is saved and watch which plan runs.](lab:flow)

An answer that was cut off, because the connection dropped or a length limit was hit, is not an answer. Do not act on it.

Text already shown on screen while the model was writing is not the record. A retry writes new text, which should replace the old.

## In Temporal

Model calls belong in **activities**, the steps that do outside work. When a **workflow** is replayed, a completed activity is not run again: the recorded result is used.
