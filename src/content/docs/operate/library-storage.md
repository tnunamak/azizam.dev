---
title: Keep the Library on your own storage
summary: Connect a NAS or S3-compatible storage, choose how much stays on this computer, and know what happens when the storage is off or full.
---

# Keep the Library on your own storage

The Library can live on storage you own, such as a NAS or any S3-compatible server. Every picture, song, video and 3D file is made on this computer first. Azizam then copies it to your storage by itself. This computer keeps the files you used last, up to a size you choose. The others open from your storage when somebody wants them.

Only the owner can connect or disconnect storage. Members do not see this setting.

## What you need

- S3-compatible storage, such as Garage, SeaweedFS, Backblaze B2, Cloudflare R2 or Amazon S3.
- A bucket on that storage. Create it there first.
- An access key and a secret key for that bucket. The keys must be allowed to read, write and delete in the bucket.
- Room on the storage for the whole Library. The screen shows how large the Library is now.

Give Azizam its own bucket, or its own folder in a bucket. Two Azizam gateways cannot share one place. If the place already holds another gateway's Library, Azizam refuses it and changes nothing.

## Connect it

1. Open **Settings**. Find **Where files are kept**.
2. Under **Your own storage**, select **Connect**.
3. Enter the **Address** of the storage, such as `https://s3.example.com`. The address has no path after the host name.
4. Enter the **Bucket**. Enter a **Folder (optional)** if Azizam should use one folder inside the bucket.
5. Enter a **Region (optional)** only if your storage asks for one.
6. Enter the **Access key** and the **Secret key**.
7. Select **Test and connect**.

Azizam tests the storage before it connects it. It writes a small test file, reads it back and deletes it. If a step fails, the message says what to fix, and nothing is connected. For example, there is no such bucket, the keys were refused, or nothing answers at the address.

The keys are kept in the gateway's encrypted secret store. They are never shown again. To use new keys, select **Change keys** and enter them again.

## Watch the copying

After connecting, Azizam copies every Library file to your storage. The screen shows how much is still to copy, and then **All files are there** with the number of files and their size.

Making things never waits for the storage. A new file is made here first and copied after. If the storage is off, new files stay safe on this computer and are copied when it answers again.

A copy counts only when Azizam has checked it. The storage must report the right checksum for the file, or Azizam reads the copy back and checks it. A file is removed from this computer only after its stored copy has been read back whole.

Two kinds of file stay on this computer and are not copied:

- A file larger than 5 GB. The screen says how many such files there are.
- A damaged file whose prompt cannot be removed from inside it. The screen says how many there are. Azizam tries such a file again later.

Before a file is copied, Azizam removes the prompt and other details from inside it, as it does for a download. No copy on your storage holds a prompt.

## Choose how much stays here

Under **This computer**, choose **Keep on this computer**:

- **Up to 10 GB** is the starting choice. You can choose another size, from 1 GB to 250 GB.
- **Everything** keeps a copy of every file on this computer as well.

With a size chosen, this computer keeps the files you used last, up to that size. When it holds more than that, Azizam removes the file that was not used for longest. A file that somebody used in the last day stays. Opening an older file brings it back to this computer, and it then counts as used.

Uploaded model files always stay on this computer, because engines open them from here. They do not count towards the size. The small records of who made each file, and the previews, also stay here.

The screen says how many files are only on your storage. Those files exist in one place only. See [Backups](#backups-one-copy-is-not-a-backup).

## When the storage is off or full

If your storage does not answer, the screen says so, and since when. New files are safe on this computer. Copying goes on by itself when the storage answers again.

An older file that is only on the storage cannot be opened while the storage is off. Azizam says that the file is on your storage and the storage does not answer. It does not say the file is gone, and the entry stays in the Library. Try again when the storage is back. The rest of Azizam keeps working.

If the storage is full, the screen says so. Deleting files still works: a deleted file is removed from the storage too, which makes room again. Copying goes on by itself when there is room.

If the keys stop working, the screen says the storage refuses the access key. Select **Change keys** and enter keys that may read, write and delete.

## Delete a file

Deleting a creation works as before. When the gateway deletes the stored file, it deletes the copy on your storage too. A copy you downloaded yourself stays where it is. See [Library and retention](../concepts/library-and-retention.md) for when a file is kept because more than one person or app owns it.

## Backups: one copy is not a backup

With a size chosen under **Keep on this computer**, most files are only on your storage. That is one copy. If that storage fails, those files are gone. The screen reminds you of this while files are only there.

Back up the storage itself, as you would any disk that holds the only copy. Keep a second copy somewhere else, for example on another disk or with a storage service that keeps its own copies. Test that you can read the backup.

Choosing **Everything** keeps every file in both places. That protects against one disk failing. It is still not a backup against deleting a file by mistake, because a delete removes both copies.

Your other backups still matter. Accounts, keys, settings, receipts and saved prompts are in the gateway's databases, not on the storage. See [Upgrade and back up](upgrade-and-backup.md).

## Bring the Library back on a new computer

If this computer is replaced, one command connects the storage to a new installation and puts the Library back. The files then open from the storage, as before. Add `--everything-here` to bring every file back to the new computer at once, and keep it there.

Stop the gateway first. Then, from the root of the repository, run:

```sh
venv/bin/python -m gateway.library_restore --address https://s3.example.com --bucket my-bucket
```

Add `--folder` and `--region` if you used them. The command asks for the access key and the secret key. It changes nothing on the storage, and you can stop it and run it again.

In Docker Compose, run the same command in a one-off container, with the gateway stopped:

```sh
docker compose stop gateway
docker compose run --rm gateway python3 -m gateway.library_restore --address https://s3.example.com --bucket my-bucket
docker compose up -d
```

Prompts, jobs, accounts and settings are not on the storage. Restore a backup of the databases first if you have one. Without one, add `--give-to` with your email address, and the files of people who have no account on the new installation become yours. Sign in once with that address first, so the account exists.

A file that is already on the new computer under the same name, with other content, is kept beside the restored one. Its name starts with `before-restore-`. Nothing is overwritten.

A file that was deleted while the storage was off, or just before the old computer stopped, can come back. Delete it again if you do not want it.

## Turn it off

To stop using the storage:

1. Under **This computer**, choose **Everything**.
2. Wait until the screen no longer says files are still coming back. If it says the disk of this computer is too full, free some space first.
3. Select **Disconnect**, then **Disconnect** again to confirm.

Disconnect is not offered while a file is only on the storage, so no file is left behind. Disconnecting deletes nothing, here or there. New files then stay on this computer. You can connect the same storage again later without copying everything twice.

To move to different storage, choose **Everything**, disconnect, then connect the new storage. Azizam copies the Library there.

## Go back to an older release

An older release may not know how to open a file that is only on your storage. It would take such a file for a missing one. Before you go back to a release from before this feature, choose **Everything** and wait until every file is back on this computer. Then disconnect the storage before you start the older release.

If the gateway does not start after a change and the logs mention the storage, do not delete anything. Check that the storage is on and reachable, then start the gateway again. Azizam refuses to start when it cannot read which storage is connected, so that files on the storage are not taken for deleted ones.
