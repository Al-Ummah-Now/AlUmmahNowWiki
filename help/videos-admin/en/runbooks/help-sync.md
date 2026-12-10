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
  - { id: cf-dlq, provider: cloudflare, title: "Dead letter queues", url: "https://developers.cloudflare.com/queues/configuration/dead-letter-queues/", why: "Where a sync goes after its last retry." }
see_also: [job.help.links, errors.page, guide.shortcuts, term.runNow, term.deadLetterQueue]
---

## What it does {#what-it-does}

This guide is written in the wiki, not in the admin. The help sync brings each new version of it into the admin:

1. Reads the wiki's list of the latest help files. No token is needed. When nothing changed, this is one small request[^mdn-etag].
2. Downloads the English and Arabic copies.
3. Checks them: each file matches the fingerprint in the list, has the right shape, exists in both languages, and contains every help id the admin uses.
4. Stores the new copy in this environment's storage.
5. Switches the admin to the new copy.

## When it runs {#schedule}

Every 5 minutes. **Sync now** on [Help status](admin:/help/status) runs it at once. A change merged in the wiki shows in every environment within about 15 minutes, with no release.

## What you see when it fails {#symptoms}

- [Help status](admin:/help/status) shows why the last sync was refused or failed.
- The guide keeps showing the copy it had: a change merged in the wiki does not show.
- After 3 failed runs in a row, an item appears on the [Errors page](../errors.md#needs-action).

## Why it happens {#causes}

- **A check failed.** A file does not match its fingerprint, has the wrong shape, is missing in one language, or a help id the admin uses is missing. The admin keeps its current copy, and Help status shows the reason.
- **A step failed**: the wiki could not be read, or the copy could not be stored.

## What to do {#fix}

1. Open [Help status](admin:/help/status) and read the reason.
2. If a check failed, the fix is in the wiki: open a pull request that restores the missing id or language, or fixes the file. The wiki's own check normally catches this before a merge.
3. If a step failed, wait a few minutes and press **Sync now**.
4. Check [Help status](admin:/help/status) again: the last sync should have worked.

## Run it by hand {#run-by-hand}

- **Sync now** on [Help status](admin:/help/status) runs the sync at once. Admins and super admins.
- Any admin can read Help status.
- Running it again is safe: when nothing changed, nothing is downloaded, and the admin never switches to a copy that failed a check.

## Where progress shows {#progress}

- [Help status](admin:/help/status): the result of the last sync, and the reason when it failed.
- The sync is queued with up to 5 retries and a growing wait between them[^cf-queues]; after the last one it goes to the [dead letter queue](../glossary/dead-letter-queue.md)[^cf-dlq].
- The [Errors page](../errors.md#needs-action): an item after 3 failed runs in a row.
