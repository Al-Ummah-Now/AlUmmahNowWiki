---
id: task.retention.purge-now
kind: task
area: operations
route: /platform-settings
roles: [super_admin]
title: "Purge deleted items now"
summary: "Remove for good, at once, everything deleted longer ago than its restore window, instead of waiting for the hourly run. Super admins only."
screenshots:
  - { id: task-purge-now, route: "/platform-settings#retention", anchor: steps, caption: "Retention, with Purge now on each purge" }
see_also: [platform.settings, job.retention.restorable, job.retention.errors, term.running, term.failed, term.runNow]
---

## Before you start {#before}

> [!CAUTION]
> What a purge removes cannot be restored. Items still inside their [restore window](../platform-settings.md#retention-restore) are never removed early.

The same purge runs every hour on its own, so you rarely need this. Only super admins see **Purge now**, and every press is in the audit log.

## Steps {#steps}

1. Open **Platform settings** and go to **Retention**.
2. On **Deleted items past their restore window**, press **Purge now**.
3. Read the confirmation and confirm. If a run is already queued or running, the card shows that run instead of starting another.
4. Watch the card: [Queued](../glossary/queued.md), then [Running](../glossary/running.md) with the steps done, then [Done](../glossary/succeeded.md) with how many items each step removed.
5. The last step, videos, channels and other content, runs as a job on the [Jobs page](../operations/jobs.md). **Open the job** shows it; the step can take a few minutes.

## What happens next {#after}

- If the card ends [Failed](../glossary/failed.md), it names each failed step and why. The [runbook](../runbooks/retention-purge-restorable.md#fix) says what to do; press **Purge now** again once the cause is fixed.
- To purge Errors page data instead, press **Purge now** on **Errors page data past its window**: see its [runbook](../runbooks/retention-purge-errors.md).
