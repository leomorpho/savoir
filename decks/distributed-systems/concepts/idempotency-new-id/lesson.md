# A new ID on every try protects nothing

A service can only recognise a repeat by its ID. **Make the ID once for the thing you want done, and send that same ID on every try.**

## Name the intention, not the attempt

"Charge order 77" is one intention, however many times it is sent. If the code makes a fresh random ID inside the retry loop, the service sees unrelated requests and charges each one.

The same happens with anything that differs between tries: the current time, an attempt number.

## It must survive a restart

A random ID kept only in memory is lost in a crash. The restarted program makes a new one.

So either save the ID before the first try, or build it from things that will be the same again: the order number plus the step, "77-charge".

## Not too wide either

Two different intentions need two different IDs. A customer may really buy the same thing twice. An ID made from the contents alone, item and price, would drop the second purchase. A customer number alone would allow only one, ever.

![Numbered blocks show whether successive attempts carry equal or different IDs. The charge ledger counts effects when the service recognizes a repeat or treats it as new. A final purchase row distinguishes a genuinely new order: an overly broad customer ID suppresses it, while an order-and-step ID permits it.](lab:trace)

## In Temporal

Temporal's docs suggest the **Workflow Run ID** plus the **Activity ID** (one run of a program, and one step in it). It stays the same across retries of that step, and differs between runs.
