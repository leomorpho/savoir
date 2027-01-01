# Authorization freshness

**A permission check must include changes that matter to the content it protects.** Yesterday’s decision to let someone read a folder can be wrong for a new document.

## A change between two reads

Jo could read the folder, so the app saved an approval. Watch what happens to a page published after Jo leaves.

![Change whether the app checks again or reuses its saved decision. Watch whether the new page reaches the former member.](lab:folder)

The saved answer can still be within its time limit when it becomes wrong. A short lifetime reduces that gap without closing it.

## Which changes count?

A rule might let a folder member read every document in it. A broad job title cannot tell you who belongs to that particular folder. You need the membership list and a guarantee about how current it is.

One design records a minimum permission version with each new document. The check must include at least that version. Another design discards affected decisions when permissions change, before they can be reused.

A central policy service makes rules easier to test and audit. Asking it takes time and it can be unavailable. Decide how to handle a missing answer. Usually, keep protected data back until access is confirmed. Test both new access and removal.
