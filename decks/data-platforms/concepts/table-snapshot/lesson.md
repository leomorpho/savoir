# Publishing a table in one step

**Publish a complete list of files in one step so a reader sees one version of a table.** Writing the files themselves can take much longer.

## A stable view

A job replaces two regional files. A reader listing the folder halfway through could mix the new east with the old west. Instead, write new files under fresh names, then atomically change the reference to the list that names both. A reader keeps using the list it started with.

An old list can reproduce yesterday’s report only while its files remain available.

## Names can change

A table format can also assign each field a stable number. Renaming a field keeps its number. Deleting it and adding an unrelated field with the old name should give the new field a fresh number. Otherwise a reader could silently combine two meanings.
