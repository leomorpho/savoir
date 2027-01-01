# Threat boundaries

**Model what you protect and where trust changes before choosing controls.** Two controls that trust the same thing can fail together.

## Model first

Describe the **assets** (what you protect), the **actors**, the data flows and your assumptions. A **trust boundary** is where a component takes input or authority from somewhere with different guarantees. Then ask what can go wrong, what you will do, and how you will check it.

## Count failures, not controls

Two gates guard some records. Follow the wires to see what each gate trusts, then watch the login server get taken over.

![Change what gate 2 trusts, then see how far a thief gets after taking over the login server.](lab:gates)

A second gate helps only when it can survive what broke the first. **Defence in depth** means layers that fail for different reasons, and that assumption needs testing.

## Choose a response

For each plausible harm, reduce the risk, accept it explicitly, transfer part of its consequences, or avoid the activity. Give it an owner and a review date, so that accepting is a decision rather than neglect.

Consider confidentiality, integrity, availability and accountability. Without reliable records of actions, you may never know who did a disputed operation. Those records need access control and integrity protection too.
