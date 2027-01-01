# An attribute has a lookup rule

**An attribute read follows a lookup rule. An entry in the instance dictionary can override some class attributes, but a data descriptor can take priority over it.**

A bill has yesterday’s total in its instance dictionary. Watch the read fall through the lookup levels.

![Switch the class attribute between a property and a cached property. The read falls through three lookup levels and stops at the first one holding the name.](lab:demo)

The stored value can sit untouched even when the reader gets a different result.

## Managed access

A descriptor is an object on a class that customizes access through methods such as `__get__`. A data descriptor also defines `__set__` or `__delete__`. Properties use this machinery to enforce managed access.

Under ordinary attribute lookup, a data descriptor with a getter wins first. Next comes an instance dictionary entry. A non-data descriptor, such as an ordinary method, is considered after that entry. Custom `__getattribute__` can alter this behavior.

That distinction explains a useful cache pattern: a non-data descriptor computes a result and writes it into the instance dictionary. Later reads find the stored result first.

## Special operations

Implicit operations have another rule. Python normally looks up special methods such as `__len__` on the object's type. Setting an instance attribute called `__len__` does not generally change what `len(instance)` does.

## In Python

A property remains in control even when a conflicting entry is placed directly in the instance dictionary. `functools.cached_property` deliberately permits an instance entry to replace the computation. Choose the kind of access rule that matches whether overriding should be allowed.
