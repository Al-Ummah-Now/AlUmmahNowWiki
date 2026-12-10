---
id: job.costs.collector
kind: runbook
area: operations
job: costs.collector
roles: [admin, super_admin]
title: "Runbook: cost collector"
short: Cost collector
summary: "Every hour the cost collector reads usage from Cloudflare and the other vendors, and updates today's costs, the Operations charts and the cost alerts. When it fails, the figures stop moving."
references:
  - { id: cf-cron, provider: cloudflare, title: "Cron Triggers", url: "https://developers.cloudflare.com/workers/configuration/cron-triggers/", why: "How the collector is started every hour." }
  - { id: cf-queues, provider: cloudflare, title: "Cloudflare Queues", url: "https://developers.cloudflare.com/queues/", why: "Each part of a collection is a queued job with its own retries." }
  - { id: cf-dlq, provider: cloudflare, title: "Dead letter queues", url: "https://developers.cloudflare.com/queues/configuration/dead-letter-queues/", why: "Where a collection job goes when it cannot be delivered." }
  - { id: cf-graphql, provider: cloudflare, title: "GraphQL Analytics API", url: "https://developers.cloudflare.com/analytics/graphql-api/", why: "Where the collector reads each resource's usage." }
  - { id: cf-token-permissions, provider: cloudflare, title: "API token permissions", url: "https://developers.cloudflare.com/fundamentals/api/reference/permissions/", why: "The read permissions the collector's token needs." }
see_also: [job.costs.daily, costs.overview, costs.connections, errors.page, term.dataAsOf, term.stale, term.noAccess, term.measured, term.deadLetterQueue]
---

## What it does {#what-it-does}

The collector is the part of the platform that reads what each service used, so the [Costs](../costs/overview.md) and Operations pages can show it. Each hour it queues[^cf-queues] these jobs:

- **Cloudflare usage**: the last complete hours of each Worker, database, storage bucket, queue and the rest, read from Cloudflare's analytics[^cf-graphql]. It adds them up into today's costs, refreshes the database sizes, and checks the Operations alert thresholds.
- **Containers**: today's transcoder container time.
- **Bunny**: today's Bunny costs, when a Bunny key is set.
- **Cloudflare account**: the whole account's billed usage, when the token may read it.
- **Workers AI**: today's AI usage.

Every figure it writes is [Measured](../glossary/measured.md) until the [daily close](cost-daily-close.md) makes the day [Final](../glossary/final.md).

## When it runs {#schedule}

Every hour, at ten past, in UTC[^cf-cron]. A super admin's **Check again** on Costs and an item's **Run again** on the Errors page queue it at once.

## What you see when it fails {#symptoms}

- The pill at the top of Costs turns amber: [Data as of … more than two hours old](../glossary/stale.md), or **later collections were refused**.
- **Collector job … failed** on the [Overview](../costs/overview.md#collector-failures), with a link to the Errors page.
- An item on the [Errors page](../errors.md#needs-action): **Cost collection failed**, or a line such as **Bunny costs could not be collected**.
- A red banner on Costs: **Cloudflare refuses the collector's token: Cloudflare costs are missing, not zero.**
- Today's figures and the Operations charts stop changing.

## Why it happens {#causes}

- **The Cloudflare token is refused.** It lacks **Account Analytics: Read**, it was rolled, or it expired[^cf-token-permissions]. A refusal is flagged at once, without retries.
- **No Cloudflare token.** The collector skips its work, so every figure stays at zero. This is not counted as a failure.
- **A vendor key is missing or wrong** for Bunny or Resend.
- **Cloudflare's analytics or a vendor's API was down or slow.** The job retries with a growing wait; only after its last try is it flagged.
- **The queue could not take the jobs.** The collector then runs them directly instead.

## What to do {#fix}

1. Open the item on the [Errors page](../errors.md#group-page) and read **Last result**: it names the job and the reason.
2. If the token is refused, a super admin opens [Connections](../costs/connections.md#connections), fixes the Cloudflare token's permissions in the Cloudflare dashboard or saves a new read-only token, and presses **Save and test**.
3. If a Bunny or Resend key is the cause, a super admin replaces that key on Connections and presses **Test again**.
4. If a service was down, wait for it to come back; the next hour's run fills the gap, because each run reads the last few complete hours again.
5. Press **Check again** on Costs (super admins) or **Run again** on the item, then reload Costs after a minute or two.

## Run it by hand {#run-by-hand}

- **Check again** on the refused-token banner queues the hourly collection and tests the token again. Super admins only.
- **Run again** on a collector item on the Errors page queues that job again. Admins and super admins. The item closes at once; if the job fails again, a new item opens.
- **Run again** does not work on a **Workers AI usage could not be collected** item: the item is dismissed and nothing runs. The next hour's run collects today's AI usage again.
- Running it more than once is safe: each run writes over the same hours instead of adding to them.
- Without a Cloudflare token, a run does nothing and is not counted as a failure.

## Where progress shows {#progress}

- The pill at the top of Costs: **Data as of** the last collection that worked.
- The [Overview](../costs/overview.md#collector-failures): the jobs whose last run failed.
- The [Errors page](../errors.md#needs-action): one standing item for the hourly collection, closed by the next good hour.
- The Operations page: its charts move again once a collection works.
