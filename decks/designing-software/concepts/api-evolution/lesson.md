# Compatibility lasts until callers move

**A replacement is complete only when the old callers have moved.** Version labels and deprecation notices do not provide that evidence.

## Move every caller

Choose <kbd>Migrate first</kbd> and watch which parcel hits the retired entrance.

![The Web app and Payroll use an old API. Change which callers migrate before its doorway closes; remaining old callers fail while migrated callers use the replacement.](lab:doors)

The replacement helps only callers that have actually moved to it.

## Change in compatible stages

For a new field, deploy readers that tolerate it before writers rely on it. When removing a field, stop readers depending on it before writers stop providing it. “Additive” changes still need checking: strict decoders, exhaustive enum handling and changed meanings can break clients.

A new major version permits a separate contract, but creates two supported systems until migration finishes. Generated clients and shared schemas help describe a contract; they do not prove real consumers still work. Consumer contract tests capture the expectations consumers actually use and verify the provider against them.

## Observe the exit

Announce the change, give a migration path and measure remaining usage over a meaningful period. Look for infrequent clients and scheduled work, not only yesterday's traffic. A controlled temporary failure can reveal forgotten callers when appropriate, but it requires an explicit plan.

Remove the old path only with evidence that its obligations have ended. Track shrinking old usage and code, rather than only new traffic.
