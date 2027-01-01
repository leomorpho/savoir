# Security

Twenty interactive lessons about defensive engineering. Learn identity and authority before application boundaries, then risk, data protection and operational containment. Exercises test decisions rather than attack procedures or product trivia.

| Concept | Common mistake |
|---|---|
| [Grants and ceilings](concepts/permission-ceilings/lesson.md) | Any allow overrides a restriction. |
| [Small and temporary authority](concepts/credential-scope/lesson.md) | A shared permanent credential is operationally simpler and equally safe. |
| [Tokens have recipients](concepts/token-purpose/lesson.md) | A valid signed token is acceptable to every service. |
| [Ending token authority](concepts/token-lifecycle/lesson.md) | Locally verified tokens can always be revoked immediately. |
| [Check the caller and the object](concepts/tenant-authority/lesson.md) | Being logged in authorises any object reachable by ID. |
| [Permissions change with content](concepts/authorization-freshness/lesson.md) | A once-correct cached permission remains correct for new content. |
| [Keep data out of instructions](concepts/data-not-instructions/lesson.md) | Escaping once makes input safe in every interpreter. |
| [Fetching lends network authority](concepts/outbound-boundary/lesson.md) | A public-looking URL proves the connection is safe. |
| [Browsers send authority automatically](concepts/browser-ambient-authority/lesson.md) | Blocking cross-origin reads blocks cross-origin actions. |
| [Protect the whole login flow](concepts/login-resilience/lesson.md) | Locking each account after failures defeats distributed login abuse. |
| [Threat models guide controls](concepts/threat-boundaries/lesson.md) | Adding controls without a system model guarantees depth. |
| [Verify what was built](concepts/release-trust/lesson.md) | Any valid artifact signature proves an approved release. |
| [Contain before cleanup](concepts/security-response/lesson.md) | Removing a leaked credential from source removes its authority. |
| [Protect data by keeping less](concepts/data-lifetime/lesson.md) | Replacing names makes retained records anonymous. |
| [Separate data and key authority](concepts/key-custody/lesson.md) | Encrypting a database protects it even when every reader can obtain its keys. |
| [Manage cryptography as a lifecycle](concepts/crypto-operations/lesson.md) | Choosing a sound algorithm completes cryptographic engineering. |
| [Alerts are uncertain evidence](concepts/detection-evidence/lesson.md) | A detector with few false positives makes every alert credible. |
| [Deployment rights are authority](concepts/workload-boundaries/lesson.md) | A container boundary makes broad runtime permissions harmless. |
| [Use the resource you validated](concepts/file-capabilities/lesson.md) | A safe-looking path remains safe until it is opened. |
| [Bound the work input creates](concepts/input-work-budgets/lesson.md) | A small request always creates a small amount of work. |

Cryptographic operations use established libraries and lifecycle controls. Algorithm weaknesses, attack derivations, protocol construction and jurisdiction-specific legal guidance are outside this deck. Each lesson includes a diagram with one setting, two hands-on exercises and four text questions.
