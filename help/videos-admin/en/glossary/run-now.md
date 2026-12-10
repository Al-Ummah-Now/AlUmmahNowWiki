---
id: term.runNow
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "Run now"
summary: "Starting a scheduled job at once instead of waiting for its schedule. Who may press it follows your own permissions."
see_also: [job.costs.collector, job.retention.restorable, job.help.sync, job.help.links, platform.settings]
---

## What it looks like {#looks}

No badge. A button named after what it does: **Purge now**, **Sync now**, **Check links now**, **Check again**, or **Run again** on an Errors item.

## What it means {#means}

The job runs the same way it does on its schedule. If a purge is already running, **Purge now** shows that run instead of starting a second one. Each runbook says, under **Run it by hand**, who may press it and whether running it twice is safe.

## How it changes {#changes}

Where the run shows its progress depends on the job: the purge's card, Help status, the Costs header or the Errors item. The runbook's **Where progress shows** says where.

## Where you see it {#where}

- [Platform settings](../platform-settings.md#retention-purge-now): **Purge now**, super admins.
- Help status: **Sync now** and **Check links now**, admins and super admins.
- [Costs](../runbooks/cost-collector.md#run-by-hand): **Check again**, super admins.
- The [Errors page](../errors.md#retry): **Run again** on a scheduled job's item.

## Easily confused with {#confused}

- **Retry** on the Jobs page: runs a failed admin job again, not a scheduled one.
