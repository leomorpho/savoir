# Model judges

**A model that grades answers can favour one for reasons that have nothing to do with quality, and do so every time. Swap the order and see whether the verdict follows.**

## Judges

A **model** is a program that reads and writes text. A **model judge** is one asked to score answers or pick the better of two. It is cheap and quick, so it is used to compare versions.

## Leanings

A judge may favour:

- the answer in a certain **position**, often the first
- the **longer** or more confident answer
- answers written **in its own style**

Getting the same verdict again shows it is consistent, not that it is right. A steady leaning gives steady verdicts.

## Testing the judge

- Show each pair in **both orders**. If the winner changes with the order, position is affecting the verdict. Repeat to distinguish a pattern from ordinary variation.
- Give it pairs that differ only in length.
- Compare its verdicts with those of **people** on a sample.

Passing the swap removes one worry. It does not prove the judge is right.

## Try the run

![A judge model weighs two answers; the pan that sinks wins, and a copy of the winner joins the verdict row. Change whether the pair is also swapped and what checks it. A position bias keeps sinking the first pan, a length bias follows the taller answer, repeating only copies the bias, and a human or equal-quality pair exposes it.](lab:flow)
