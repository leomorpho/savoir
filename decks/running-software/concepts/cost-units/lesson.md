# A bill follows its charging units

**Trace the quantity charged before changing the resource.** A bill follows allocated time, executions, bytes, operations or commitments; useful work is a separate measurement.

## How it works

An idle allocated machine can still incur its full compute charge. Scheduling a development resource off during unused hours may save more than tuning code. Function charges often combine invocation count and allocated memory-time, so a faster run can offset a larger memory allocation. Verify rounding and other charges when estimating actual bills.

Storage charges include retained bytes, requests and retrieval, not merely capacity. Cold tiers can add minimum retention, object overhead and transition charges. Moving many small objects may cost more than leaving them hot. Network routing can incur transfer and processing charges across zones, regions and internet paths.

## What to check

At steady high volume, reserved throughput or an always-on worker can spread fixed cost over more work. Compare full cost per successful business unit, including failures, storage, telemetry and transfer. A rising total bill can coexist with falling cost per request.

Provisioned storage capacity and performance can be charged even when unused. Retained historical object versions continue consuming billable storage until explicitly expired.
