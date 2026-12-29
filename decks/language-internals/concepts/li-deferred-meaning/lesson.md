# Keeping structure changes when work happens

**Keeping an expression in structured form can postpone interpretation, but it does not necessarily postpone evaluating its values. Ask exactly which step is deferred.**

## Two stages

A template can retain fixed text and inserted values separately. A processor can then treat a value as data instead of accidentally treating it as output syntax. That benefit depends on the processor using the destination's rules; merely having a template is not protection.

A finished string has already lost those boundaries. A later processor cannot reliably recover which characters came from a user value and which were intended markup or query syntax.

## Reading can run code

Type annotations can also be stored for later interpretation. A forward reference may be accepted at definition time but still fail if a tool resolves it before the named class exists. Moving evaluation later moves the failure point; it does not eliminate it.

## In Python

Python 3.14's normal deferred annotations are evaluated on demand. Annotation-reading tools can request formats that tolerate unresolved references rather than forcing every name to exist immediately.

A template string retains literal parts and interpolation objects. Its interpolation expressions are evaluated when the template is created; combining them into a destination representation happens later. A processor must still parameterize query values or encode rendered values for its actual output context.
