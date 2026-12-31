# Recovery is a tested service path

**Set recovery targets for the whole user path, then prove the work fits.** A label or a number of copies does not set your recovery time.

## Two targets

The **recovery time** target limits how long the service is down. The **recovery point** target limits how much recent data may be lost.

Login, database and app return in that order. From cold, the database takes an hour. A warm part is already running as a standby. Watch the time add up.

![Login, database and app come back in order on a time line with a 60 minute target. Change which one part is kept warm.](lab:chain)

Parts that wait for each other add their times. A standby for a quick part leaves the slow one on the path. Provisioning, data transfer, checks and switching traffic count too.

## Common strategies

**Backup and restore** costs least while idle and needs most work later. A **pilot light** keeps the data and a small core ready. **Warm standby** runs a smaller working copy. **Active-active** runs both sites at once, which shortens switching but needs rules for conflicting writes.

None of these names fixes your targets. Backup and log frequency decide how much data you lose.

## What to check

Rehearse the whole restore. Going back afterwards is another migration: copy new data back, keep one site as the only place for writes, check, then move traffic.
