---
title: Library and retention
summary: What the gateway keeps, for how long, and what deleting a creation does.
---

# Library and retention

Library shows the pictures, videos and audio made through the gateway. It builds each entry from jobs, files, receipts and app ownership.

An entry can show its model, workflow, time, size, source and how long it took, when those facts were recorded. An entry can stay in the list after its file is gone. An entry is not a backup of its file.

The file itself is on this computer, unless the owner keeps the Library on storage of their own. Then older files are only on that storage, and this computer keeps the files used last. Opening an older file brings it back. See [Keep the Library on your own storage](../operate/library-storage.md).

## What the gateway keeps

| Data | How long |
| --- | --- |
| Creations, jobs, job events and saved conversations | No automatic time limit. |
| Receipts | No time limit by default. The owner can set a limit, with a preview of what will be deleted. |
| Saved prompts | Depends on prompt settings. See [Prompt saving](prompt-saving.md). |
| Signed download links | Expire. The file stays. |

A saved prompt can expire or be erased without deleting the creation.

## What deleting a creation does

Deleting from Library works only on your own creations, for the owner too. It removes your saved prompt for that creation and records the deletion.

The gateway tries to delete the stored file. It keeps the file if its metadata lists more than one ownership key or more than one maker. Multiple keys can belong to the same app. Removing a creation from your Library does not always erase the stored file or other copies. When the gateway does delete the file, it also deletes the copy on the owner's storage, if one is connected. A copy that was given to the picture engine, for an edit or a video, goes too, unless a job is still using it.

Retention settings are not a backup plan. Disk space, engines and backups need their own care. If most files are only on the owner's storage, that storage needs a backup of its own: one copy is not a backup. See [Upgrade and back up](../operate/upgrade-and-backup.md) and [Keep the Library on your own storage](../operate/library-storage.md#backups-one-copy-is-not-a-backup).
