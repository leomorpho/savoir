# Outbound boundary

**A server fetching a user's link uses its own network access for them.** Check every destination it connects to, including each new one it is sent to.

## Two links that moved

A preview server fetches two public links, and both sites answer "I moved" (a redirect). Watch where the server is willing to go next.

![Choose what the server does with a new address. Watch which pages reach the user.](lab:fetch)

A check on the first link says nothing about the second stop. Checking each stop keeps useful moves working.

## In a real service

- Prefer a list of allowed destinations, schemes and ports.
- Apply the rule to the address actually connected to. A name can resolve differently later.
- Block private addresses in the network too, outside the application code.
- A fetcher for any public page belongs on a separate machine with no internal access or secrets.
- Limit response size, time and number of redirects.
