# Test where the mistake can occur

**Choose a test boundary that includes the part at risk.** A test cannot find a mismatch with something it replaced by a guess.

## Stand-ins only repeat your guess

A **stub** is a stand-in that returns prepared answers. The database has renamed a column, and the code did not follow. Watch what the test sees.

![A test runs code with an old column name. Change whether it uses a stub or a real database.](lab:stubbed)

The stub never looks at the query, so a hundred such tests stay green while the program fails. A test against a real compatible database catches names, constraints, transaction behaviour and data formats.

Pure calculations need none of that. Test them in isolation, where a run takes a second.

## Other stand-ins

A **fake** is a simple working version. A **mock** checks which calls were made. Each answers a different question, and a fake can drift from the real thing, so check important behaviour against the real one.

## Assert the promise

Check the result that was promised, not private helper calls, unless the call itself is the promise. A characterization test records what old code does now, quirks included. End-to-end tests are broad but slow and hard to diagnose. Keep a mix that follows the likely mistakes.
