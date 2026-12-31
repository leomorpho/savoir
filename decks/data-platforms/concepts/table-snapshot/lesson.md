# Publishing a table in one step

**Publish a complete list of files in one step so a reader sees one version of a table.** Writing the files themselves can take much longer.

## A stable view

A job replaces two regional files. A report reads both halfway through. Watch which files it ends up with.

![Change Rule between Folder, List delete and List keep. A job adds new files while a report takes one file for each region.](lab:mix)

Each file was complete, yet the folder gave a mix. So write new files under fresh names, then atomically (all at once) switch the published list to them. A reader keeps the list it started with, so keep old files until it is done. An old list can reproduce yesterday's report only while its files remain.

## Names can change

A table format can give each field a stable number. Renaming a field keeps its number. A new field that reuses a deleted name should get a fresh number, or a reader could merge two meanings.
