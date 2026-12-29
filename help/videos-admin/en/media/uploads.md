---
id: media.uploads
kind: page
area: media
route: /media/uploads
roles: [admin, super_admin]
order: 1
title: "Media pipeline: Uploads"
short: Uploads
summary: "Every upload that is going on now or ended in the last 14 days: how much arrived, how fast, how often it was interrupted, and why an upload stopped."
tips:
  media.uploads.list: { anchor: list, kind: card, text: "Every upload that is going on now or ended in the last 14 days. The one that moved last comes first." }
  media.uploads.state: { anchor: states, kind: badge, text: "Uploading: a piece arrived in the last 2 minutes. Waiting for the device: none did. Stopped: it does not go on by itself. Uploaded: the whole file is here." }
  media.uploads.bunny: { anchor: bunny, kind: card, text: "Bunny lost this upload, so it gets the file from our storage. Retry sends it again from where the send stopped." }
references:
  - { id: tus, provider: github, title: "Resumable upload protocol (tus)", url: "https://github.com/tus/tus-resumable-upload-protocol/blob/main/protocol.md", why: "How an app asks how much of a file arrived and goes on from there." }
screenshots:
  - { id: media-uploads, route: /media/uploads, caption: "Media pipeline, the Uploads tab" }
see_also: [operations.jobs, errors.page, task.jobs.retry]
---

The Uploads tab shows how uploads really go, also over a slow or broken line. When the line breaks, only the piece on its way is lost. After a break the app or the website asks how much is here and goes on from there[^tus].

## The list {#list}

One row per upload, the one that moved last first. The page refreshes by itself while an upload moves.

- **Arrived**: what is stored, out of the size of the file.
- **Speed**: how fast data comes now.
- **Interrupted**: how often the upload was interrupted and its app came back to go on. A lost line, a closed app and a pause the creator chose all count. Many of them on a slow line are normal and lose little.
- **Last data**: when the last data came.
- **App**: the website, one of our apps with its system and version, or **Tools** for the import tool.

The arrow opens the details: when it started, the average speed, the time of the last break, and the upload ID.

## States {#states}

| State | What it means |
|---|---|
| Uploading | A whole piece arrived in the last 2 minutes, or the upload just started. |
| Waiting for the device | No piece arrived in the last 2 minutes. The device is offline, asleep or closed. Nothing is wrong, and the creator is told nothing. |
| Stopped | The upload does not go on by itself. **Why it stopped** shows the sentence its creator reads. |
| Uploaded | The whole file is here. |

## How long an unfinished upload stays {#kept}

An unfinished upload stays for 14 days after its last data. Any new data starts the 14 days again, so a slow upload that still moves is never removed. The creator gets a notice 2 days before.

**Removed after** names the last day. It shows only while automatic deletion is on in **Stale uploads**. While it is off, nothing is removed and no day is named.

## Copy to Bunny {#bunny}

Bunny can lose an unfinished upload. The creator sees nothing of it: the upload goes on into our own storage, and Bunny gets the whole file from there afterwards. The row then shows **Copy to Bunny** with how much is sent.

The send runs in the background and tries again by itself. When it runs out of tries, the row shows the reason and **Retry**, which goes on from where the send stopped. Our copy stays until Bunny confirmed the whole file. The send is also a job on the [Jobs page](../operations/jobs.md).

## When an upload does not move {#when-stuck}

1. **Waiting for the device**: there is nothing to do here. The upload goes on when the creator opens the app or the website again.
2. **Stopped**: read **Why it stopped**. When it says to choose the same video file, part of it is here: the creator picks that file again and the upload goes on from where it stopped. Most other reasons need another file from the creator.
3. **Our storage did not take the data** stands under the last break of several uploads: look at the [Errors page](../errors.md) for a storage problem.
4. **Copy to Bunny** failed: check that Bunny works, then press **Retry**.
