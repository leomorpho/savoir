# File capabilities

**Bind file operations to the file actually opened, not to an earlier check of its name.** Folder entries and links can change in between.

## Which file does the name mean now?

A worker may read a public report. While it works, somebody makes the same name point to a private file.

![Choose how the worker reads. The name can be pointed elsewhere between the check and the read.](lab:example)

A name is looked up again each time it is used. An open file stays the same object, whatever the name points to later.

Joining strings and comparing a prefix proves little about what the system will open. Separators, links and concurrent changes all affect the result. Prefer maintained folder-scoped operations that enforce containment while opening, with guarantees that fit the platform.

## Apply it

Once a file is open, check it through its **handle**, the reference to that open file, and work through the same handle. Some operations need their own atomic calls, since a handle does not solve every file race.

Give the worker least privilege and its own storage folder. Set rules for links, file types and overwrites. Containment limits which files can be reached; it does not decide whether this caller may read one of them.
