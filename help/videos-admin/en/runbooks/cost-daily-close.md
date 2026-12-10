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
  - { id: cf-dlq, provider: cloudflare, title: "Dead letter queues", url: "https://developers.cloudflare.com/queues/configuration/dead-letter-queues/", why: "Where a close job goes when it cannot be delivered." }
  - { id: cf-token-permissions, provider: cloudflare, title: "API token permissions", url: "https://developers.cloudflare.com/fundamentals/api/reference/permissions/", why: "The read permissions the collector's token needs." }
see_also: [job.costs.collector, costs.overview, costs.connections, errors.page, term.final, term.measured, term.estimate, term.deadLetterQueue]
---

## What it does {#what-it-does}

The daily close turns yesterday's running figures into final ones. It queues[^cf-queues] these jobs:

- **Daily rollup**: looks for new Cloudflare resources, adds up yesterday one last time, deletes rows older than they need to be kept, and marks yesterday's Cloudflare figures [Final](../glossary/final.md).
- **Containers**, **Bunny** and **Cloudflare account**: yesterday's figures for each.
- **Resend**: the emails sent yesterday and today, when a Resend key is set.
- **Workers AI**: yesterday's AI usage, and up to 10 earlier days that are not final yet.
- **Plans**: which Cloudflare plans the account is on, for the [Plans](../costs/overview.md#plans) card.

## When it runs {#schedule}

Every day at 03:30 UTC[^cf-cron]. An item's **Run again** on the Errors page queues that part at once.

## What you see when it fails {#symptoms}

- Yesterday stays [Measured](../glossary/measured.md) on the [Overview](../costs/overview.md#ledger) instead of turning Final, and its bar stays faded.
- **Collector job … failed** on the [Overview](../costs/overview.md#collector-failures).
- An item on the [Errors page](../errors.md#needs-action): **Daily cost rollup failed**, or a line such as **Resend usage could not be collected** or **Cloudflare plans could not be read**. Each part has one item per day.
- New Cloudflare resources do not show in the breakdowns yet.

## Why it happens {#causes}

- **The Cloudflare token is refused**, or lacks a permission such as **Account > Billing > Read**[^cf-token-permissions].
- **A vendor key is missing or wrong** for Bunny or Resend.
- **A vendor's API was down or slow.** Each job retries with a growing wait; only after its last try is it flagged.
- **No Cloudflare token.** The close skips its Cloudflare work. This is not counted as a failure.

## What to do {#fix}

1. Open the item on the [Errors page](../errors.md#group-page) and read **Last result**: it names the part, the day and the reason.
2. If a token or key is the cause, a super admin fixes it on [Connections](../costs/connections.md#connections) and tests it.
3. Press **Run again** on the item. It closes the same day again.
4. For a **Workers AI** or **Plans** item, wait for the next daily close instead: it closes the missed AI days and reads the plans again.
5. Check the [Overview](../costs/overview.md#ledger) the next morning: yesterday should read Final.

## Run it by hand {#run-by-hand}

- **Run again** on an item on the Errors page queues that part again for the same day. Admins and super admins. The item closes at once; if the part fails again, a new item opens.
- **Run again** does not work on a **Workers AI** or **Plans** item: the item is dismissed and nothing runs.
- Running a part more than once is safe: it writes over the same day instead of adding to it.

## Where progress shows {#progress}

- The [Overview](../costs/overview.md#ledger): each day's label, Final once the day is closed.
- The [Overview](../costs/overview.md#collector-failures): the jobs whose last run failed.
- The [Errors page](../errors.md#needs-action): one item per part and day that failed.
