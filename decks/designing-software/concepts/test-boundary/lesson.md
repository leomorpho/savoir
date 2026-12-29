# Test where the mistake can occur

**Choose a test boundary that includes the behaviour at risk.** A test cannot reveal a mismatch in a component it replaces with an assumption.

## Cover the connection

Pure calculations are cheap to test in isolation. A service that mostly translates requests into database operations needs tests of that translation with a real compatible database. Integration tests catch mismatched schemas, transaction behaviour and serialization that isolated tests can miss.

A stub supplies canned responses. A fake supplies a simplified working implementation. A mock verifies interactions. Each is useful for a different question. A fake's behaviour can drift from the real dependency, so verify the important contract against the real boundary too.

## Assert the promise

Tests tied to private calls often fail after a harmless refactor while missing a wrong final result. Assert observable behaviour unless the interaction itself is the promise, such as not charging after rejection.

A characterization test records existing behaviour before a change, including quirks; it does not declare that behaviour desirable.

End-to-end tests cover a broad path but are slower and harder to diagnose. Keep a deliberate mix based on likely failures; a pyramid or trophy is a guide, not a target count. Contract tests help providers preserve consumer expectations but do not prove every production interaction.
