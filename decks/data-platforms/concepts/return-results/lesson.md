# Getting a score to the person who needs it

**Put a result where the decision happens, with enough identity and timing information to update it safely.**

## Back to the support desk

A warehouse estimates which customers may leave. A support agent works in a ticket tool. Watch what reaches the agent when an old copy arrives late.

![Change Job between Keep, Write all and Newer only. Scores are carried from the warehouse to a support agent.](lab:back)

A score left in the warehouse changes nothing, and arrival order is not the order of calculation. Copying analysis into an operational tool is often called reverse ETL (extract, transform, load). In ELT (extract, load, transform), the warehouse receives raw records and transforms them itself.

## Guard the destination

Match a stable customer identifier, not a display name. Send the score and its calculation time, and leave the agent's notes alone. Repeating an update should have no extra effect.
