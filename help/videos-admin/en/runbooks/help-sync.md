---
id: job.help.sync
kind: runbook
area: operations
job: help.sync
roles: [moderator, admin, super_admin]
title: "Runbook: help sync"
short: Help sync
summary: "Every 5 minutes the admin checks the wiki for a new copy of this guide, checks it, and switches to it. When a check fails, the admin keeps the copy it has."
references:
  - { id: mdn-etag, provider: mdn, title: "ETag", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag", why: "How an unchanged copy costs one small request." }
  - { id: cf-queues, provider: cloudflare, title: "Cloudflare Queues", url: "https://developers.cloudflare.com/queues/", why: "The sync runs as a queued job with retries." }
see_also: [errors.page, operations.jobs, guide.shortcuts, term.runNow]
---

## What it does {#what-it-does}

This guide is written in the wiki, not in the admin. The help sync brings each new version of it into the admin, in five steps:

1. **Manifest.** Reads the public list of the latest help files directly. The scheduled check uses its ETag[^mdn-etag] when the admin already shows that version. The queued sync reads the list again before downloading files.
2. **Download.** Downloads the English and Arabic copies, each checked against the fingerprint in the list.
3. **Check.** Each copy has the right shape, both languages have the same pages, and every help id the admin uses is there.
4. **Pictures.** Copies the pictures this environment does not have yet.
5. **Switch.** Switches the admin to the new copy. The copy before it is kept; older ones are deleted.

## When it runs {#schedule}

Every 5 minutes. After a sync fails, **Sync now** on its [Errors page](../errors.md#needs-action) item runs it at once. A change merged in the wiki shows in every environment within about 15 minutes, with no release.

## What you see when it fails {#symptoms}

- On the [Jobs page](../operations/jobs.md#jobs-table), the job "Sync the admin guide from the wiki" is Failed or Retrying, with its **Last error**.
- The guide keeps showing the copy it had: a change merged in the wiki does not show.
- An item on the [Errors page](../errors.md#needs-action), with **Sync now**:
  - "The admin guide from the wiki failed its check": at once, when a copy fails its check;
  - "The admin guide could not be synced from the wiki": when a sync still fails after its retries.
- The item closes by itself after the next sync that works.

## Why it happens {#causes}

- **A check failed.** A help id the admin uses is missing, a page is missing in one language, or a file has the wrong shape. Retrying cannot fix this, so the sync stops at once and the admin keeps its current copy. On the Jobs page its reason reads "What the job read failed its check"; the **Last error** names the wiki version and the problems.
- **The wiki moved on.** Before a sync stops on a failed check, it reads the list of the latest help files again. When the wiki has published a newer version since, the old copy no longer matters: the sync starts again with the newer version and flags nothing. So **Retry** on an old failed sync, or **Sync now**, always checks what the wiki has now, never the old version.
- **The wiki could not be read.** GitHub did not answer, or answered with an error. The sync retries with a growing wait; the 5-minute check also starts a sync after 3 checks in a row could not read the wiki, so the problem is flagged.
- **GitHub served two versions at once.** Just after a wiki merge, GitHub's cache can return a new list with an old file. The sync waits a minute and starts again, up to 10 times. This is normal and needs nothing from you.

## What to do {#fix}

1. Open the item on the [Errors page](../errors.md#group-page) and read the reason. The job's **Log** on the [Jobs page](../operations/jobs.md#jobs-table) shows the step that failed.
2. If a check failed, the fix is in the wiki: open a pull request that restores the missing id or language, or fixes the file. The wiki checks the IDs already in use. For a new admin ID, publish the bilingual entry before merging the admin change.
3. If a step failed, or the wiki has since been fixed, press **Sync now** (or **Retry** on the failed job). A failed sync stays in the Jobs list as a record; the newest sync is the one that counts.
4. Check the job on the [Jobs page](../operations/jobs.md#jobs-table): the last sync should be Done.

## Run it by hand {#run-by-hand}

- **Sync now** on its Errors page item runs the sync at once, even when the wiki has not changed. Admins and super admins. In Arabic the button reads **إعادة المحاولة**.
- If a sync is already running, it shows that run instead of starting a second one.
- Running it again is safe: files it already has are not downloaded again, and the admin never switches to a copy that failed a check.
- After a sync fails, the 5-minute check waits 30 minutes before starting another one. **Sync now** does not wait.

## Where progress shows {#progress}

- [Jobs](../operations/jobs.md#jobs-table): each sync is a job named "Sync the admin guide from the wiki", with up to 5 retries and a growing wait between them[^cf-queues]. Its **Log** shows each step as it is done, and **Next step** shows while it waits for GitHub's cache.
- The [Errors page](../errors.md#needs-action): an item when a sync fails, as above.
