# Separate processes can still move together

**A service is independent only when it can change and operate without forcing its neighbours to change with it.** A separate process alone does not create that freedom.

## Look for shared fate

Services that directly read and write the same tables share a hidden contract. Renaming a column or changing its meaning can require coordinated releases. Separate schemas help ownership, but APIs and shared libraries can still couple changes.

A required synchronous call also links availability: a healthy caller cannot finish when its required dependency fails. Long call chains add waiting and failure opportunities. Queues can remove the need for simultaneous availability, while adding delayed results and harder workflow recovery.

## Buy distribution deliberately

A modular monolith keeps boundaries inside one deployment, with local calls and transactions. A few coarse services can be a useful intermediate choice. More services buy independent scaling or ownership only when their boundaries support it; they also buy network and operating costs.

Teams need the ability to own a complete capability. Splitting teams by technical layer can recreate cross-team coordination on every feature. A self-service platform can reduce repeated operational work without taking domain ownership away.
