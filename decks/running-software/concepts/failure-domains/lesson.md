# Redundancy needs independence

**Extra copies help only against failures that do not take them all out.** Count what the copies share before you count the copies.

## Shared parts

Two copies of a service run in zone A, a zone being a group of machines with its own power and network. Both ask one login service, and that service is about to fail. Watch what each addition does for the users.

![Two copies share one login service, which fails. Change what was added: more copies, copies in zone B, or a second login service.](lab:shared)

Copies that share a part fail together when it fails. This shared part can be a zone, a login, a database or one bad release sent everywhere at once. Sums that treat failures as unrelated are then far too hopeful.

## Cover the right failure

Spread every needed part across the failures you want to survive, including the parts beside the request path. Two zones do not cover the loss of a whole region. The survivors also need spare capacity, or they are overloaded as soon as they take over.

## Cells

**Cells** split customers into slices that run separately. A fault inside one cell then reaches only its customers, as long as the cells do not share the control service or data. A release sent to all cells at once still breaks all of them.
