# Getting a score to the person who needs it

**Put a result where the decision happens, with enough identity and timing information to update it safely.**

## Back to the support desk

A warehouse estimates which customers may leave. A support agent works in a ticket tool. A scheduled job copies each score back to the matching customer record. This direction, from analysis into an operational tool, is often called reverse ETL. ETL stands for extract, transform and load. In the other common order, extract, load and transform (ELT), the warehouse receives raw records and does the transformation there.

## Guard the destination

Match a stable customer identifier, not a display name. Send the score and its calculation time, leaving the agent’s notes alone. Repeating the same update should have no extra effect. Reject an older version that arrives after a newer one, and show when the score was calculated so the agent can judge its age.
