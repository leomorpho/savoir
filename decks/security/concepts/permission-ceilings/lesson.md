# Permission ceilings

**A grant works only inside the limits that apply.** A grant gives authority, a limit caps it, and a deny rule forbids it.

## Three gates

In this system a delete must pass every gate. The limit includes deleting, but a deny rule matches. Watch whether more grants help.

![A delete request meets three gates: grant, limit and deny rule. A deny rule matches. Change the number of grants.](lab:stack)

No number of grants beats a matching deny, where deny takes priority. And a limit alone grants nothing: with no grant, the request stops at the first gate.

## Know your system's rules

Systems combine identity grants, resource grants and organisation limits in different ways. Do not carry one provider's exceptions over to another. Across two organisations, check both that the caller may act and that the owner of the resource trusts them.

## Fix the right thing

Start from who asks, which action, which resource and in what context. A missing grant and a matching deny both refuse, but need different fixes. Change the one rule responsible. Widening other permissions adds risk and solves nothing.
