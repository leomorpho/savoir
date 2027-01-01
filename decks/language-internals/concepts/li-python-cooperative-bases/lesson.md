# Super follows an order

**`super` continues through the method resolution order of the actual object. In multiple inheritance, the next method can belong to a sibling class.**

## A shared route

The method resolution order, or MRO, is the sequence Python searches for methods. C3 linearization preserves the listed order of direct bases and does not reverse an inherited ordering. If those requirements conflict, Python rejects the class.

Inside a method, `super()` continues after the defining class in that object's MRO. It is not a fixed jump to one named parent. This lets several mixins each contribute work before passing control onward.

A and B both inherit from Root. The order here is A, B, Root. Watch which method bodies light up.

![Switch between a direct call to Root and super(). The call moves down the method order and each body that runs lights up.](lab:demo)

A direct call skips B. With `super()`, B runs before Root.

Cooperative methods need compatible calling conventions. Each participant calls onward once and consumes only the arguments it owns. Direct calls to a named base can skip another participant or repeat shared-base work.

## Construction hooks

For ordinary class creation, `__prepare__` supplies a namespace, the class body fills it, and `type.__new__` invokes descriptor `__set_name__` hooks before the parent `__init_subclass__` hook.

Use `__init_subclass__` to validate or register subclasses and `__set_name__` to initialize descriptors. A metaclass is needed when control must reach earlier namespace construction or the class object's own behavior. It is more machinery than ordinary subclass registration requires.
