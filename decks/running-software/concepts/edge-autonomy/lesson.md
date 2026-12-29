# Offline behavior is a contract

**Define which decisions remain valid without fresh shared state.** Disconnection removes information and authority, not merely a communication channel.

## How it works

Local sensing and a deterministic emergency shutdown may continue using local state. Spending a shared balance, accepting a revocable grant or coordinating a global quota needs a bounded offline policy. A previously valid permission can become stale. Reconnection cannot undo a physical action already taken.

Specify expiry, limits and reconciliation behavior before the outage. A local telemetry queue needs durable storage if data must survive restart, a retention horizon, a maximum size and a rule for overflow. Preserve critical events separately or reserve space; silently assuming the link returns in time is not a policy.

## What to check

Move computation near the source when response delay, privacy or offline operation justify local hardware and management costs. A nearby gateway can be a middle ground when a device lacks capacity and raw data must remain on site. Local inference trades immediate autonomy against model size, updates and fleet consistency.
