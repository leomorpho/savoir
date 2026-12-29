# Hide the decision that will change

**A useful module hides a changeable decision behind a small, stable interface.** Splitting code into many files does little if every caller still knows the hidden details.

## Follow the knowledge

If input, processing and output code all know the record layout, changing the layout changes all three. Put knowledge of that layout behind one interface instead. Keep things together when they serve the same purpose or change for the same reason; a miscellaneous helpers module has no such boundary.

A deep module provides substantial behaviour through few concepts. A wrapper that exposes every driver option and exception hides little. Translate infrastructure failures into meaningful errors the caller can act on, while retaining the original cause for diagnosis.

## Control dependencies

Widely used policy should not depend directly on volatile details. Let the core define the interface it needs; an adapter implements it for a particular storage system. Execution can call outward while source-code dependencies point inward.

Subclassing can expose dependence on superclass internals; composition through a stable interface can hide more of those details.

Shared magic numbers and required call sequences also spread knowledge. Use named meanings, or an API that makes invalid call order impossible. Keep unavoidable tight coordination local. When one abstraction grows unrelated flags, separate its callers again before finding a better common idea.
