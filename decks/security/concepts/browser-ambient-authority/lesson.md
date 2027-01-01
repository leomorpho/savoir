# Browser ambient authority

**A browser can attach your login cookie to a request that another site started.** Stopping that site from reading the reply does not stop the change.

## Two transfer forms

You are signed in to your bank. Your own page sends a payment, and another site quietly submits a form of its own. Here the cookie is one the browser also sends across sites.

![Two browser pages each send a payment to the bank. Choose what the bank asks for and watch which coins move.](lab:forms)

The bank cannot tell your wish from a cookie alone. A page token is a secret value that only your own page holds.

## In a real service

- Use the framework's request-forgery protection, and check the request's origin.
- Set cookies so browsers send them across sites only when needed. This helps, but not in every flow.
- Never change anything on a plain page visit.
- A token your code attaches itself avoids automatic sending, but a harmful script on your page may read it.
- Separately, limit which sites may show your pages inside a frame.
