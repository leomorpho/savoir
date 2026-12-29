# Damage that says nothing

**A disk can hold bad data for months without telling anyone; you find out when you read it.** Check all data regularly, while a good copy still exists.

## Silent faults

A working disk can return data that differs from what was written, or fail to read one small area. Data that nobody reads can stay broken unnoticed.

The bad moment is a **rebuild**, when a failed drive is replaced and its data is recreated from the others. Now the rest is read in full, old damage appears, and the spare copy it needed is the one that just died.

## Detect and repair

A **checksum** is a short fingerprint stored for a block of data. On reading, it is computed again. A mismatch means damage. A checksum only detects: repair needs another good copy.

A **scrub** reads everything on purpose, checks it, and repairs from a good copy while there is one.

## Copies inherit damage

Mirroring and backups faithfully copy whatever they are given. If damaged data is copied unchecked, the copy is damaged too, and may in time replace your last good backup. Verify backups by restoring them, and keep older ones.

![Two mirror disks hold matching blocks, with one corrupt block in red. Scan while the healthy copy exists to repair it, or wait until the second disk fails. Compare repair before the failure with detection during rebuild.](lab:main)

## In ZFS

ZFS checksums its blocks. `zpool scrub` reads all data in a pool and verifies each block; on mirrored or raidz devices it repairs damage it finds. `zpool status` shows the result.
