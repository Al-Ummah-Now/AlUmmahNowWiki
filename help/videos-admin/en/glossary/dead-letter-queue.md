---
id: term.deadLetterQueue
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "Dead letter queue"
summary: "A backstop that keeps a queued message instead of losing it. A job is normally marked Failed after its last try; its message lands here only when that failure could not be recorded or the job crashed."
references:
  - { id: cf-dlq, provider: cloudflare, title: "Dead letter queues", url: "https://developers.cloudflare.com/queues/configuration/dead-letter-queues/", why: "Cloudflare's own description." }
see_also: [term.failed, operations.jobs, job.costs.collector]
---

## What it looks like {#looks}

No badge. The Operations page counts **Dead-lettered messages**. On the Errors page, a cost job item can say "the job was dead-lettered".

## What it means {#means}

Background work is sent through queues. A queue moves a message to its dead letter queue when it keeps failing[^cf-dlq]. Our jobs rarely get there: after the last try, an admin job is marked [Failed](failed.md) and a cost job flags an Errors item, and the message is then let go. A message reaches the dead letter queue only when an admin job's failure could not be recorded, or when the cost job crashed before it could flag one. Both still open an item on the Errors page.

## How it changes {#changes}

You do not work on the queue itself. **Retry** on the job, or **Run again** on the Errors item, starts the work again.

## Where you see it {#where}

- The [Jobs page](../operations/jobs.md#jobs-table) and the [Errors page](../errors.md#needs-action).
- The [cost collector](../runbooks/cost-collector.md) runbook.

## Easily confused with {#confused}

- [Failed](failed.md): what you see on the job when its message went there.
