# Recovery is a tested service path

**Set recovery targets for the whole user path and verify the work needed to meet them.** Recovery time limits interruption; recovery point limits how much recent data may be lost.

## How it works

Backup-and-restore generally trades lower standing cost for more recovery work. A pilot light keeps essential state and a minimal core ready; warm standby keeps a reduced but functioning service. Active-active can reduce switching delay but adds hard data consistency, conflict and operations problems.

Targets do not follow automatically from strategy names. Backup frequency and log coverage affect the recovery point. Dependency readiness, provisioning, transfer, validation and traffic switching affect recovery time. A dependency must recover early enough for its consumers to recover too.

## What to check

Failback is another migration. Bring the original site up to date, establish one authoritative write path, validate and move traffic deliberately. A fallback rarely exercised may have stale credentials, missing capacity or broken assumptions. Practice complete restoration, not only the ability to start a database.
