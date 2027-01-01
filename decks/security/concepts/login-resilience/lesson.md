# Login resilience

**A lock on each account misses attempts spread across many accounts.** Combine controls, and keep a way in for the real owner.

## One try per door

Strangers each try one account with a common password, which one account happens to use. Then another owner mistypes once and tries again.

![Four accounts, each with its own miss counter. Choose the limit and watch which accounts open and whether the owner gets in.](lab:doors)

Each account sees at most one miss, so a lock after several misses never fills. A count across all accounts sees the pattern and asks for an extra check, such as a second proof of identity. A weak password tried early would still get through, so screen passwords too.

## In a real service

- Allow long passwords and reject known leaked ones.
- Store passwords with an established password library.
- Limit by account, source and overall pattern. This slows attempts but does not stop all of them.
- Prefer passkeys: they only work on the genuine site.
- Make recovery answer alike for known and unknown accounts, including timing.
- Signing in grants no extra rights.
