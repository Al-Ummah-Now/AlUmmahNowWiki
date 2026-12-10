---
id: task.jobs.retry
kind: task
area: operations
route: /operations/jobs
roles: [moderator, admin, super_admin]
title: "Retry a failed job"
summary: "Put a failed or canceled admin job back in the queue with a fresh set of tries, after checking why it failed."
screenshots:
  - { id: task-retry-job, route: "/operations/jobs?status=failed", anchor: steps, caption: "The Failed tab, with Retry on each job" }
see_also: [operations.jobs, errors.page, term.failed, term.cancelled, term.retrying]
---

## Before you start {#before}

You see **Retry** only on jobs whose action you may do yourself. A job retries by itself up to 6 times before it is [Failed](../glossary/failed.md), so a failed job usually has a cause worth fixing first.

## Steps {#steps}

1. Open **Operations**, then the **Jobs** tab. It opens on **Failed**.
2. Find the job. **Job kind** narrows the list; from an item, **All jobs of this item** shows only its jobs.
3. Read **Last error**, and open **Log** and **Technical details** if you need more.
4. Fix the cause if you can: wait for a service that was down, or check that the item still exists.
5. Press **Retry**. The job shows "Queued again." and goes back to [Queued](../glossary/queued.md).
6. To retry every failed job that matches the page's filters, press **Retry all failed** instead, check the count it shows, and confirm.

## What happens next {#after}

- The job runs again with a fresh set of tries. The page updates by itself.
- If it fails again, it is Failed again and shows on the [Errors page](../errors.md#needs-action) as usual.
- A [Canceled](../glossary/cancelled.md) job restarts from where it stopped.
