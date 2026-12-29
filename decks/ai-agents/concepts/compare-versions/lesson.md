# Comparing versions

**Fixing the examples you worked on proves little. Run the old and new versions on many saved cases you did not tune on, and look at what got worse.**

## Why demos mislead

A **model** is a program that reads and writes text, steered by a **prompt**, the text you give it. A change to the prompt, the model or its settings makes a new version.

You change it until two bad examples come out right. The same change also affects requests you were not looking at.

## A test set

Keep a set of real requests, each with what a good answer must do. Include past failures and ordinary cases.

- Run old and new on all of them.
- Compare **case by case**. An equal average can hide ten that broke and ten that got fixed.
- Keep some cases **held out**: never used while tuning. Once you adjust the prompt to pass a case, it no longer shows how you do on new ones.

Answers vary from run to run, so run doubtful cases several times.

Then decide: some losses may be worth the gains, but you should know them first.

## Try the run

![Each column is one test case, the old answer behind the new one, with the two averages as pillars at the right. Change which cases are run and whether you see each case or only the average. Tuned demos leave the other cases grey. On untouched or saved cases the pillars stay level while two cases turn red and two green.](lab:flow)
