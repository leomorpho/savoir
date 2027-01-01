# Unreachable is not returned

**Deleting a name removes one reference. It does not prove an object is unreachable, and reclaiming an object does not prove its memory has returned to the operating system.**

Watch the purple object after deleting its name. This allocator returns every empty page.

![Add another reference, another object or neither. See which object survives collection and whether the page goes back.](lab:demo)

The second object can keep the page occupied without keeping the first object alive. Real allocators can also keep empty pages.

## Three different events

An object becomes unreachable when no live path leads to it. CPython reference counting handles many lifetimes promptly, while its cycle collector handles unreachable groups that still refer to one another.

A traceback can retain frames and their local variables. Saving an exception can therefore retain much more than its message. Python clears an exception handler's target name to help avoid such cycles; an application can still retain the exception elsewhere.

A weak reference does not own its target. In particular, a temporary bound-method object can disappear even while its instance remains alive. Use a weak-method mechanism when tracking that relationship matters.

## Memory after collection

Allocators often keep freed storage for reuse. A partly occupied small-object arena may remain allocated even after many objects disappear. Native libraries may also allocate outside the memory tracked by Python tools.

## In Python

Compare live-object retention, `tracemalloc` data and process resident memory. Flat traced allocation with rising RSS does not prove a reference leak in Python objects; native allocation and allocator retention need separate investigation. Use explicit cleanup for resources rather than waiting for object collection.
