# File capabilities

**Bind file operations to the resource actually opened, not to an earlier name check.** Directory entries and symbolic links can change between checking a path and using it.

## The boundary

Joining strings and checking a prefix proves little about what the operating system will resolve. Path separators, normalisation, links and concurrent changes all affect the resulting object. Prefer maintained directory-scoped APIs that enforce containment during resolution, with guarantees suited to the operation and platform.

## Apply it

Once a file is open, check relevant properties on the handle and perform the operation through that handle. This avoids silently switching to a different named object between validation and use. Some operations still need specialised atomic APIs; do not pretend a handle solves every filesystem race.

Apply least privilege to the worker and choose a dedicated storage root. Define policies for links, file types, overwrites and permissions. Correct containment limits reachable files; it does not decide whether a caller is authorised to read an in-root file.
