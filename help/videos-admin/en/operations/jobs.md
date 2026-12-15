---
id: operations.jobs
kind: page
area: operations
route: /operations/jobs
roles: [moderator, admin, super_admin]
order: 7
title: "Operations: Jobs"
short: Jobs
summary: "Heavy admin actions run in the background with retries. The Jobs page lists them by status, shows each job's attempts, last error and log, and lets you retry or cancel one."
tips:
  operations.jobs.statusFilters: { anchor: status-filters, kind: card, text: "Shows the jobs in one state: Failed first, then Retrying, Queued, Running, Succeeded, Canceled or All. Narrow it further by job kind." }
  operations.jobs.table: { anchor: jobs-table, kind: card, text: "Each job with its item, who started it, its status, attempt n of max, its next try, its last error in plain words, and its log." }
  operations.jobs.retry: { anchor: retry, kind: card, text: "Retry puts a failed or canceled job back in the queue with a fresh set of tries. You see it only on jobs whose action you may do yourself." }
references:
  - { id: cf-queues, provider: cloudflare, title: "Cloudflare Queues", url: "https://developers.cloudflare.com/queues/", why: "The queue every admin job runs from." }
  - { id: cf-dlq, provider: cloudflare, title: "Dead letter queues", url: "https://developers.cloudflare.com/queues/configuration/dead-letter-queues/", why: "The backstop that keeps a job's message when its failure could not be recorded." }
screenshots:
  - { id: operations-jobs, route: /operations/jobs, caption: "Operations, the Jobs tab, on Failed" }
  - { id: operations-jobs-all, route: "/operations/jobs?status=all", anchor: jobs-table, focus: operations.jobs.table, caption: "Every job, with its status and attempts" }
see_also: [task.jobs.retry, errors.page, term.queued, term.running, term.waiting, term.retrying, term.succeeded, term.failed, term.cancelled, term.deadLetterQueue]
---

Heavy admin actions never run inside the page you press them on: deletes, suspend and ban cascades, channel transfers, video moves, imports, payment work and the like are queued as **jobs** and run in the background[^cf-queues]. A job that fails is tried again by itself; one that runs out of tries waits here for an admin, and also shows on the [Errors page](../errors.md#needs-action) and on its item.

Moderators, admins and super admins can read the Jobs page. Retry and Cancel show only on jobs whose action you may do yourself. Some jobs, such as CSAM takedowns, are listed only for super admins. The page refreshes by itself while jobs run.

## Status filters {#status-filters}

The tabs at the top show the jobs in one state. **Failed** opens first, because that is what needs you; it and **Retrying** show their counts.

| Tab | What it lists |
|---|---|
| Failed | Jobs that ran out of tries: [Failed](../glossary/failed.md). |
| Retrying | Jobs whose last attempt failed and that will try again: [Retrying](../glossary/retrying.md). |
| Queued | Jobs waiting for their first or next step: [Queued](../glossary/queued.md). |
| Running | Jobs running now: [Running](../glossary/running.md). |
| Succeeded | Jobs that finished: [Done](../glossary/succeeded.md). |
| Canceled | Jobs an admin stopped: [Canceled](../glossary/cancelled.md). |
| All | Every job. |

**Job kind** narrows the list to one kind of job, and keeps it across the tabs. From an item's **Background jobs** panel, **All jobs of this item** opens the page for that one item; **All items** clears it.

## The jobs table {#jobs-table}

One row per job:

- **Job**: what kind of job it is, the item it works on (a link), and who started it. **Log** opens what happened to the job, line by line: queued, each attempt started, a step done and when the next one starts ([waiting](../glossary/waiting.md)), an attempt failed and when it tries again, done, failed with no tries left, canceled by an admin.
- **Status**: the job's badge (a pulsing dot while it is going), **Attempt n of max**, and **Next try** for a retrying job or **Next step** for a job waiting between steps.
- **Last error**: what went wrong, in plain words, such as "A service took too long to answer". **Technical details** opens the job's own message.
- **Updated**: when the job last changed.

Each job has up to 6 attempts: the first and 5 retries, with a growing wait between them, from seconds up to a few minutes. After the last one it is marked failed and an item opens on the Errors page. Its message goes to the [dead letter queue](../glossary/dead-letter-queue.md)[^cf-dlq] only if that failure could not be recorded.

## Retry and cancel {#retry}

**Retry** shows on a failed or canceled job. It puts the job back in the queue with a fresh set of tries; a job that fails again shows on the Errors page as usual. See [Retry a failed job](../tasks/retry-a-failed-job.md).

**Retry all failed** on the Failed tab retries every failed job that matches the page's filters, on every page of the list. It counts them first and asks. Jobs you may not retry yourself stay as they are, and it takes a limited number at a time: run it again for the rest. Its progress shows as it goes: queued again, done, failed again.

**Cancel job** shows on a job that has not finished. Nothing more of it runs; a step already running finishes first. Retry starts it again from where it stopped. A few jobs cannot be canceled once started, such as deleting a user's data or transferring a channel.

## When something fails {#when-fails}

1. Open the job's **Log** and **Technical details**: the last error says which service or store failed.
2. If the error is something gone ("deleted or moved"), the item may no longer exist: check it before retrying.
   - If what the job read failed its check ("failed its check"), nothing is gone: the content it read has a problem, such as a [wiki copy of this guide](../runbooks/help-sync.md#causes) missing a help id. Fix the content, then **Retry**.
3. If a service was down or slow, wait until it is back, then **Retry**.
4. If many jobs failed for one cause, fix the cause once, then use **Retry all failed**.
5. If the same job fails again after a retry, look at its item on the [Errors page](../errors.md#group-page), where the failures of one cause are grouped.
