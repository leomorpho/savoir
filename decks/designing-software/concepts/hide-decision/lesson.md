# Hide the decision that will change

**A useful module hides a decision that may change behind a small, stable interface.** More files do little if every caller still knows the hidden details.

## Follow the knowledge

Screen, invoice and export code all read records. Each has its own small wrapper, but the wrapper hands the layout straight through. Watch what a new layout costs.

![The record layout changes. Change between thin wrappers around it and one module that knows it.](lab:layout)

Wrappers added files and hid nothing: the knowledge stayed in three places. One module that owns the layout changes alone. A deep module does a lot behind few concepts.

The opposite mistake also happens. When a shared formatter gains flags because callers now follow different rules, a change for one reaches all. Separate them again, then extract only what is truly common.

## Point dependencies inward

Core policy should not import a changing detail such as a database driver. The core defines the interface it needs, and an adapter implements it. Turn low-level failures into errors the caller can act on, keeping the cause.

Shared magic numbers and required call orders spread knowledge too. Name the meaning, or make the wrong order impossible.
