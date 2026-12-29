# Permission ceilings

**A permission grant works only inside the applicable limits.** A grant gives authority; a boundary caps authority. A cap alone grants nothing. In a policy system with explicit-deny precedence, adding an allow cannot override a matching explicit deny.

## The boundary

Keep the evaluation model explicit. Different systems combine identity grants, resource grants and organisation limits differently. Do not generalise one provider's exceptions to another. For access across administrative domains, establish both the caller's authority and the resource owner's trust using the system's documented rules.

## Apply it

Start with the requested identity, action, resource and context. Find the applicable grants and restrictions. A missing grant and an explicit prohibition both deny access, but require different fixes. Narrow the precise rule responsible; broadening unrelated permissions adds risk without resolving the prohibition.
