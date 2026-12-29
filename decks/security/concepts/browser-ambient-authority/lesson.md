# Browser ambient authority

**A browser may send authenticated requests even when another site cannot read the response.** Cookies can be attached automatically. A response-reading policy therefore does not replace protection for state-changing operations.

## The boundary

Use the framework's request-forgery protections, suitable cookie settings and origin checks for the application's supported flows. Keep safe navigation methods free of state changes. A cookie withheld from many cross-site requests reduces risk, but allowed navigations and legitimate cross-site login flows still need careful design.

## Apply it

A token attached explicitly by application code is different from a cookie automatically attached by the browser. This changes request-forgery exposure, but script-readable token storage introduces exposure if untrusted script runs. There is no universally safe storage label independent of the whole design.

Embedding is another boundary. Restrict which origins may frame sensitive pages, so an unrelated page cannot wrap a real action inside misleading surroundings. Response access, authenticated actions and framing require separate controls.
