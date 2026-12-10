---
id: term.runNow
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "Run now"
summary: "Starting a scheduled job at once instead of waiting for its schedule. Who may press it follows your own permissions."
see_also: [job.costs.collector, job.costs.daily, job.retention.restorable, job.help.sync, platform.settings]
---

## What it looks like {#looks}

No badge. A button named after what it does: **Run now**, **Read again now**, **Purge now**, **Check again**, or a button on an Errors item such as **Run again** or **Sync now**.

## What it means {#means}

The job runs the same way it does on its schedule. If the same run is already going, **Run now** and **Purge now** show that run instead of starting a second one. Each runbook says, under **Run it by hand**, who may press it and whether running it twice is safe.

## How it changes {#changes}

Where the run shows its progress depends on the job: the purge's card, the Collector jobs card, the Jobs page or the Errors item. The runbook's **Where progress shows** says where.

## Where you see it {#where}

- [Collector jobs](../costs/connections.md#run-now): **Run now** on each cost job, super admins.
- [Costs: Overview](../costs/overview.md#read-again): **Read again now** on days that could not be read, super admins.
- [Platform settings](../platform-settings.md#retention-purge-now): **Purge now**, super admins.
- [Costs](../runbooks/cost-collector.md#run-by-hand): **Check again** on the refused-token banner, super admins.
- The [Errors page](../errors.md#retry): **Run again** on a cost job's item, or **Sync now** on the admin guide's item.

## Easily confused with {#confused}

- **Retry** on the Jobs page: runs a failed admin job again, not a scheduled one.
