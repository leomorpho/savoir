# Finished but wrong

**A run that completed, with output in the right format, can still be completely wrong. Neither says anything about whether the result is true.**

## What each check covers

An **agent** is a program where a language **model** (a program that reads and writes text) picks the steps.

- **Completed** means the program reached its end without crashing.
- **Valid format** means the reply has the expected fields and types, say an order number and an amount.

A refund can have both and name the wrong order.

## Check against the world

Code can ask: does this order exist? Is it this customer's? Is the amount no more than was paid? When a check fails, reject the result. You may send the reason back to the model, a limited number of times.

Some things no rule can check, such as whether a summary is fair. For those, have people review a sample.

## Hidden failures

If a failed look-up is turned into an empty list, the run sails on and reports "you have no orders". Keep errors as errors.

Count wrong results, not only crashed runs.

## Try the run

![The run shows green, then its result meets a check and a publish gate on the way to the customer. Change what is checked (shape, owner and amount, or a kept lookup error) and whether publishing waits for it. Wrong results arrive red or are held.](lab:flow)
