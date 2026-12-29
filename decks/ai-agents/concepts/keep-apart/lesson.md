# Keeping customers apart

**Remove other customers' data before it reaches the model. Once it is in the prompt, an instruction cannot reliably keep it there.**

## Filter at the source

A **model** is a program that reads and writes text. The **prompt** is everything it is given for one reply, including records your program searched for.

If a shared search returns someone else's record, the model can repeat it, mix it into an answer, or be talked into revealing it. "Keep other customers' data private" lowers the chance and no more.

So the search itself must only return what this user may see.

## Who sets the limit

The customer's identity comes from the login, and **the program** adds it to the search. If the model fills in "which customer", then anyone who can influence its text can ask for another one.

## Other shared places

The same rule covers anything reused between customers: a store of past answers, a **memory** of earlier chats, a working folder. Label each entry with its owner, or keep them separate, and check on the way out.

## Try the run

![Two tenants' records share one shelf. Change where the filter stands and whether the answer cache has one bin or one per owner. Running carries records and a cached answer onto the prompt tray: another tenant's item turns red there. A filter placed behind the model removes the copied record from the answer, but the tray was already exposed and a trace still slips through. With login filtering and owner-scoped bins, only the asker's items arrive.](lab:flow)
