# Using retrieved evidence

**Give the model the passages that answer the question, not all that looks related. Extra text can bury the one that matters.**

## Why more is not safer

A **model** is a program that reads and writes text. In a search-and-answer system, a program finds passages and puts them in the **context**, the text the model reads with the question.

A model does not weigh all of it equally or perfectly. Loosely related passages can distract it, and some contradict the right one. In long contexts, what sits in the **middle** tends to be used less reliably. Every passage also costs money and time.

## Choosing well

- Search widely, then **rerank**: take a second, closer look and keep the best few.
- Cut documents into passages of a sensible size. Too large, and one useful line drowns. Too small, and a rule loses its exception.
- Put the key material where it is easy to find.

Keeping too little fails as well: a passage that was cut cannot help. So test with real questions, and check whether the right passage reached the model before blaming the model.

## Try the run

![The prompt is a row of pages that ends at the question. Change which pages go in and whether the key page sits buried in the middle or next to the question. Loose matches crowd the row and turn amber, a cut exception leaves an empty frame and a red answer, and a buried page fades among the rest.](lab:flow)
