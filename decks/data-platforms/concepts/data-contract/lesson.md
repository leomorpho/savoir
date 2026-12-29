# A field changes under a report

**Test the promises downstream readers rely on before changing the data they receive.** A data contract records those promises and who maintains them.

## A valid number with the wrong meaning

A checkout team changes an amount from dollars to cents. Both versions are numbers. A type check passes while the report shows a hundred times the revenue. Record units and test a known purchase as well as checking names and types.

## Give readers time to switch

Publish a new field with an explicit unit beside the existing one. Compare the two on real examples, move readers to the new field and check that nobody still needs the old one before removing it. A rename can require the same transition.
