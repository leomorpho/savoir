# Data not instructions

**Keep untrusted values separate from the instructions an interpreter executes.** A parameterised query fixes the query structure and supplies values separately. Joining user text into query source discards that boundary.

## The boundary

The same distinction applies to templates: trusted templates receive untrusted data as variables. Compiling user text as a template gives it the authority of template source. Escaping output afterwards cannot undo server-side interpretation that already happened.

## Apply it

Browser output also has contexts. HTML text, an attribute, a URL and script source obey different rules. Use a maintained context-aware template system, avoid injecting data into executable contexts, and validate permitted URL schemes separately from encoding.

Some object-serialization formats reconstruct executable objects. Do not load them from untrusted sources. Choose a data-only format with schema validation, size limits and explicitly permitted types. A parser being part of the standard library does not make all of its inputs safe.
