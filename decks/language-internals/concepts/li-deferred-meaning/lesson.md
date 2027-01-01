# Keeping structure changes when work happens

**Keeping structure can postpone interpretation, but not necessarily evaluation. A template string computes its values at once and only combines them later.**

Watch when `get_name()` runs, and whether the value stays separate.

![Choose an f-string or a template rendered with or without escaping. The value lands in one fused string or in its own part before the page is built.](lab:demo)

Separate parts give a renderer the chance to treat a value as data. It still has to do so, using the destination's rules.

## Reading can run code

Type annotations can also be stored for later interpretation. A forward reference may be accepted at definition time but still fail if a tool resolves it before the named class exists. Deferral moves the failure point; it does not remove it.

## In Python

Python 3.14's deferred annotations are evaluated on demand. Annotation-reading tools can request formats that tolerate unresolved references.

A template string retains literal parts and interpolation objects. Interpolation expressions are evaluated when the template is created. A processor must still parameterize query values or encode rendered values for its output context.
