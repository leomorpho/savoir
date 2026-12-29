# Tokens are pieces of text

**A language model reads tokens, which can be whole words, fragments or bytes. Visible characters and model steps are different units.**

## How it works

A tokenizer converts text into integer IDs. One common method begins with small pieces and repeatedly merges frequently adjacent pairs to build a vocabulary. Different languages, spellings and code can split very differently.

## What to check

An embedding table maps each ID to a learned vector. Looking up a row has the same effect as multiplying a one-hot vector by that table, without constructing the mostly empty vector.

The model sees those vectors rather than a neat list of letters. A fluent model can therefore miscount characters or mishandle a small spelling change. For an exact character task, use an explicit character operation or verify the result with code.

Tokenization also affects cost and limits. Two equally long strings on a screen need not consume the same number of tokens. Measure with the intended tokenizer instead of estimating from word count alone.
