---
id: term.deadLetterQueue
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "Dead letter queue"
summary: "Where a queued message goes after its last attempt fails, so it is kept instead of lost. Admin jobs, cost jobs and the help sync each use one."
references:
  - { id: cf-dlq, provider: cloudflare, title: "Dead letter queues", url: "https://developers.cloudflare.com/queues/configuration/dead-letter-queues/", why: "Cloudflare's own description." }
see_also: [term.failed, operations.jobs, job.costs.collector, job.help.sync]
---

## What it looks like {#looks}

No badge. The Operations page counts **Dead-lettered messages**. On the Errors page, a cost job item can say "the job was dead-lettered".

## What it means {#means}

Background work is sent through queues. A message that keeps failing is moved to the queue's dead letter queue after its last try[^cf-dlq]. For admin jobs, the job is then marked [Failed](failed.md) and an item opens on the Errors page.

## How it changes {#changes}

You do not work on the queue itself. **Retry** on the job, or **Run again** on the Errors item, starts the work again.

## Where you see it {#where}

- The [Jobs page](../operations/jobs.md#jobs-table) and the [Errors page](../errors.md#needs-action).
- The runbooks: [cost collector](../runbooks/cost-collector.md), [help sync](../runbooks/help-sync.md).

## Easily confused with {#confused}

- [Failed](failed.md): what you see on the job when its message went there.
