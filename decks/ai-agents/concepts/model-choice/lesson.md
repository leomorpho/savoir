# Model choice

**A stronger backup model helps only if something notices that the first answer is not good enough. A wrong answer that looks fine raises no alarm.**

## Cheap first, strong when needed

A **model** is a program that reads and writes text. Stronger ones usually cost more or answer more slowly. So a system may send each request to a smaller model first, and pass the hard ones on.

Everything depends on the **trigger**, what causes the second call:

- **The call fails** (service down, too busy). This covers outages, and no wrong answers.
- **A check in code fails:** a total does not add up, a required record does not exist.
- **A person or a test says the answer is bad.**

A model saying how sure it is makes a weak trigger: it can be confidently wrong.

## Where no check exists

If nothing can tell good from bad, the backup will not catch it. Then decide in advance which **kinds** of request go straight to the stronger model, based on testing both on real examples.

Test again whenever you change either model.

## Try the run

![A small model and a tall, strong one stand side by side, with coins for what each call costs. Change what triggers the stronger model and which model gets the request first. An error alarm lets a flawed answer through, a record check sends a bad lookup up to the strong model, and starting strong piles up coins.](lab:flow)
