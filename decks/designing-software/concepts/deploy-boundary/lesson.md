# Separate processes can still move together

**A service is independent only when it can change and run without forcing its neighbours to change or wait.** A separate process alone does not give that.

## Look for shared fate

Orders and Billing are deployed apart, but both use one table. Orders renames a column in it. Watch Billing.

![Orders renames a column. Change whether the two services share a table, call each other or use a queue.](lab:shared)

A shared table is a hidden contract, so both must be released together. An interface or a message keeps the columns private, though shared libraries and a changed interface can still tie the two.

A required call also links availability: if Billing is down, Orders cannot finish. A queue removes the need for both to be up at once, at the price of later answers and recovery work that someone must own.

## Buy distribution on purpose

A modular monolith keeps strict boundaries inside one deployment, with local calls and transactions. That suits a small team still finding its domain. A few coarse services can come next. More services cost network and operating work and pay off only when teams need to scale or own parts separately. Split teams by complete capability, not by technical layer.
