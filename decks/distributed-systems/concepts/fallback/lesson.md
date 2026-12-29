# When the backup plan fails too

**A fallback helps only if it does not need the thing that broke, is used often enough to be known to work, and gives an answer that is safe.** A **fallback** is what you do when the normal way fails.

## It may need what broke

A second way to get the data is no help if it goes through the same database, network or login service. Follow the whole path of the backup and look for the broken part.

## It may be broken already

Code that runs only in emergencies can stop working for months without anyone seeing. Settings change, passwords expire, the spare grows too small for today's traffic. Then it is first tried at the worst moment. Exercise it on purpose, regularly.

## Its answer may be dangerous

When a check cannot be made, decide whether to allow the action, refuse it or use a safe reduced service.

- **Fail closed:** refuse the protected action. Usually appropriate when uncertain permission could expose money or access.
- **Fail open:** let the action continue. Missing optional recommendations need not prevent shopping.

Saying yes to every payment because the fraud check is down keeps the shop open, and invites anyone who notices.

## Sometimes no fallback is better

A fallback adds code and new ways to fail. A clear error can be safer than a second path nobody trusts, or one that suddenly sends all the load somewhere unready.

![A caller has a main route and a backup route. Choose whether they share a database and whether the backup is exercised regularly. When the main database fails, requests either return through the independent backup or fail too. A separate uncertain payment or missing-recommendations request reaches a gate: choose refusal or permission and see whether that protects money or needlessly blocks shopping.](lab:trace)
