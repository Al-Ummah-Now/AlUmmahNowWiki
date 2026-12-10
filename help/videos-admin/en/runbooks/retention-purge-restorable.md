---
id: job.retention.restorable
kind: runbook
area: operations
job: retention.restorable
roles: [admin, super_admin]
title: "Runbook: purge of deleted items"
short: Deleted items purge
summary: "Every hour this purge removes for good what was deleted longer ago than its restore window. A run goes through six steps; a failed step is named on Platform settings."
references:
  - { id: cf-cron, provider: cloudflare, title: "Cron Triggers", url: "https://developers.cloudflare.com/workers/configuration/cron-triggers/", why: "How the purge is started on its schedule." }
see_also: [platform.settings, job.retention.errors, task.retention.purge-now, operations.jobs, term.queued, term.running, term.succeeded, term.failed, term.runNow]
---

## What it does {#what-it-does}

Anything deleted in the admin or in Studio can be restored for a while: the [restore window](../platform-settings.md#retention-restore). This purge removes what is past that window, for good. A run goes through six steps, in order:

1. Contact messages.
2. Themes.
3. Creator tiers.
4. Revoked invites. These keep Auth's fixed 30 days, not the restore window.
5. Status incidents and webhooks.
6. Videos, channels and other content: admin and creator deletes, and Islamic seasons. This step runs as a job on the [Jobs page](../operations/jobs.md), and the run waits for it.

Each step deletes only what is due now. Items still inside their window are never touched, and each deleted item keeps the window it was deleted under.

## When it runs {#schedule}

Every hour on its own[^cf-cron]. A super admin's **Purge now** on [Platform settings](../platform-settings.md#retention-purge-now) starts the same run at once.

## What you see when it fails {#symptoms}

- The purge's card on [Platform settings](../platform-settings.md#retention-purge-status) shows [Failed](../glossary/failed.md), with the reason of each failed step: **The step failed**, **The status page database is not connected**, **The videos purge job failed after its retries**, **no longer exists**, **was cancelled**, **stopped moving**, or **Some items could not be deleted**.
- The steps after a failed one still ran, and their counts show.
- When the videos step is the cause, its job shows on the [Jobs page](../operations/jobs.md) as failed or canceled, and a failed job also has an item on the [Errors page](../errors.md#needs-action).

## Why it happens {#causes}

- **A database, storage or service error** during a step.
- **The status page database is not connected** to the admin service in this environment.
- **The videos purge job failed** after its retries, was canceled by an admin, or stopped moving for a long time.
- **Some items could not be deleted**: the step ran, but not every item went. The step's count says how many.

## What to do {#fix}

1. Open Platform settings, Retention, and read the failed step and its reason on the purge's card.
2. If the videos step failed, press **Open the job** and read its **Log** and **Last error** on the Jobs page.
3. If a service or database was down, wait for it to come back.
4. A super admin presses **Purge now** to run it again, or waits for the next hourly run. Steps that already removed their items find nothing left to do.
5. If the status page step keeps failing, the status page database connection is missing in this environment: ask whoever deploys the admin service to check it.

## Run it by hand {#run-by-hand}

- **Purge now** on [Platform settings](../platform-settings.md#retention-purge-now) starts a run at once. Super admins only; every press is in the audit log. See [Purge deleted items now](../tasks/purge-deleted-items-now.md).
- If a run is already queued or running, by the schedule or another admin, Purge now shows that run instead of starting another.
- Running it twice is safe: each step deletes only what is due.
- Admins can read the card and its progress, but not start a run.

## Where progress shows {#progress}

- The purge's card on [Platform settings](../platform-settings.md#retention-purge-progress): [Queued](../glossary/queued.md), [Running](../glossary/running.md), [Done](../glossary/succeeded.md) or [Failed](../glossary/failed.md), with the steps done, the step running now, and how many items each finished step removed. It updates by itself while the run is open.
- The [Jobs page](../operations/jobs.md): the videos step's job.
- A run left open by a stopped server carries on by itself within a few minutes.
