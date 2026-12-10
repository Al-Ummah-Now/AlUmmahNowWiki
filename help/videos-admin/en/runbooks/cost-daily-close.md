---
id: job.costs.daily
kind: runbook
area: operations
job: costs.daily
roles: [admin, super_admin]
title: "Runbook: daily cost close"
short: Daily cost close
summary: "Once a day the cost collector closes yesterday: it reads each vendor's final figures for the day, makes the day Final and tidies old rows. When it fails, yesterday stays Measured."
references:
  - { id: cf-cron, provider: cloudflare, title: "Cron Triggers", url: "https://developers.cloudflare.com/workers/configuration/cron-triggers/", why: "How the daily close is started." }
  - { id: cf-queues, provider: cloudflare, title: "Cloudflare Queues", url: "https://developers.cloudflare.com/queues/", why: "Each part of the close is a queued job with its own retries." }
  - { id: cf-token-permissions, provider: cloudflare, title: "API token permissions", url: "https://developers.cloudflare.com/fundamentals/api/reference/permissions/", why: "The read permissions the collector's token needs." }
see_also: [job.costs.collector, costs.overview, costs.connections, errors.page, term.final, term.measured, term.estimate, term.runNow]
---

## What it does {#what-it-does}

The daily close turns yesterday's running figures into final ones. It queues[^cf-queues] these jobs:

- **Daily rollup**: looks for new Cloudflare resources, adds up yesterday one last time, deletes rows older than they need to be kept, and marks yesterday's Cloudflare figures [Final](../glossary/final.md).
- **Containers (transcoding)**, **Bunny** and **Cloudflare account usage**: yesterday's figures for each. Containers also reads the month's days that were not read yet.
- **Resend**: the emails sent yesterday and today, when a Resend key is set.
- **Workers AI**: yesterday's AI usage, and up to 10 earlier days that are not final or were not read yet.
- **Cloudflare plans**: which Cloudflare plans the account is on, for the [Plans](../costs/overview.md#plans) card.

## When it runs {#schedule}

Every day at 03:30 UTC[^cf-cron]. A super admin can also run any of its jobs at once with **Run now** under [Collector jobs](../costs/connections.md#collector-jobs), and **Run again** on an Errors page item queues that part again.

## What you see when it fails {#symptoms}

- Yesterday stays [Measured](../glossary/measured.md) on the [Overview](../costs/overview.md#ledger) instead of turning Final, and its bar stays faded.
- **Collector job … failed** on the [Overview](../costs/overview.md#collector-failures).
- An item on the [Errors page](../errors.md#needs-action): **Daily cost rollup failed**, or a line such as **Resend usage could not be collected** or **Cloudflare plans could not be read**. Each part has one item per day.
- New Cloudflare resources do not show in the breakdowns yet.

## Why it happens {#causes}

- **The Cloudflare token is refused**, or lacks a permission such as **Account > Billing > Read**[^cf-token-permissions].
- **A vendor key is missing or wrong** for Bunny or Resend.
- **A vendor's API was down or slow.** Each job retries with a growing wait, up to 6 tries in all; only after its last try is it flagged.
- **No Cloudflare token.** The close skips its Cloudflare work. This is not counted as a failure.

## What to do {#fix}

1. Open the item on the [Errors page](../errors.md#group-page) and read **Last result**: it names the part, the day and the reason.
2. If a token or key is the cause, a super admin fixes it on [Connections](../costs/connections.md#connections) and tests it. A Cloudflare token that passes reads the missing Containers and Workers AI days again by itself.
3. Press **Run again** on the item, which closes the same day again, or have a super admin press **Run now** on that job under [Collector jobs](../costs/connections.md#run-now).
4. Watch its [progress](../costs/connections.md#job-progress) until it says done.
5. Check the [Overview](../costs/overview.md#ledger) the next morning: yesterday should read Final.

## Run it by hand {#run-by-hand}

- **Run now** under [Collector jobs](../costs/connections.md#run-now) queues a job at once, as its schedule runs it: day jobs for the day that just closed, Bunny and the plans for today. Super admins only; every press is in the audit log. A second press while it runs shows the same run.
- **Run again** on an item on the Errors page queues that part again for the same day, for every part, Workers AI and the plans included. Admins and super admins. The item closes at once; if the part fails again, a new item opens.
- Running a part more than once is safe: it writes over the same day instead of adding to it.

## Where progress shows {#progress}

- [Collector jobs](../costs/connections.md#job-progress) on Connections: a live line per job for runs started from Costs in the last day.
- The [Overview](../costs/overview.md#ledger): each day's label, Final once the day is closed.
- The [Overview](../costs/overview.md#collector-failures): the jobs whose last run failed.
- The [Errors page](../errors.md#needs-action): one item per part and day that failed.
