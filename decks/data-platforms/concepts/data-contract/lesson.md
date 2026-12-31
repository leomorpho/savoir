# A field changes under a report

**Test the promises downstream readers rely on before changing the data they receive.** A data contract records those promises and who maintains them.

## A valid number with the wrong meaning

A checkout team changes an amount from dollars to cents. Watch what each plan lets through to the report that reads it.

![Change Plan between Writer test, Known sale and Add beside. A record travels from checkout through a check to a report. A line shows what the check looks at.](lab:release)

Both versions are numbers, and checkout writes both without trouble, so even a type check would pass. Only a known purchase with its expected result shows that the meaning changed.

## Give readers time to switch

Stopping the change leaves checkout stuck. So publish a new field with an explicit unit beside the existing one. Compare the two on real examples, move readers over, and check that nobody needs the old field before removing it. A rename needs the same steps.
