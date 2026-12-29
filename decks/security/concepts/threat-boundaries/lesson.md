# Threat boundaries

**Model what you protect and where trust changes before choosing controls.** Describe the assets, actors, data flows and assumptions. Ask what can go wrong, what you will do about it, and how you will check the result.

## The boundary

Trust boundaries deserve special attention: a trusted component receives input or authority from somewhere with different guarantees. Consider confidentiality, integrity, availability and accountability. Without reliable action records, a disputed operation may be impossible to attribute. Records need access controls and integrity protection too.

## Apply it

Prioritise plausible harm, then decide whether to reduce a risk, accept it explicitly, transfer part of its consequences, or avoid the activity. Ownership and review dates make acceptance a decision rather than neglect.

Defence in depth depends on failure independence. Two checks backed by the same compromised identity source may fail together. Choose layers that constrain different paths, and test the assumption that one survives when another fails.
