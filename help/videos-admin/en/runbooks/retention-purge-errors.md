---
id: job.retention.errors
kind: runbook
area: operations
job: retention.errors
roles: [admin, super_admin]
title: "Runbook: purge of Errors page data"
short: Errors data purge
summary: "Every day this purge removes Errors page data older than the Errors window, and source maps older than 90 days. A run goes through three steps; a failed step is named on Platform settings."
references:
  - { id: cf-cron, provider: cloudflare, title: "Cron Triggers", url: "https://developers.cloudflare.com/workers/configuration/cron-triggers/", why: "How the purge is started on its schedule." }
see_also: [platform.settings, job.retention.restorable, errors.page, term.queued, term.running, term.succeeded, term.failed, term.runNow]
---

## What it does {#what-it-does}

The [Errors page](../errors.md) keeps its data for the [Errors window](../platform-settings.md#retention-errors). This purge removes what is older, for good. A run goes through three steps, in order:

1. Diagnostic bundles, when the window is shorter than their own 30-day expiry.
2. Events, samples, references and hourly counts.
3. Source maps older than 90 days.

While a shortened window is in transition, the older, longer window still applies.

## When it runs {#schedule}

Every day at 03:17 UTC[^cf-cron]. A super admin's **Purge now** on [Platform settings](../platform-settings.md#retention-purge-now) starts the same run at once.

## What you see when it fails {#symptoms}

- The purge's card on [Platform settings](../platform-settings.md#retention-purge-status) shows [Failed](../glossary/failed.md), with the reason of each failed step: **The step failed** or **Some items could not be deleted**.
- The steps after a failed one still ran, and their counts show.
- Old groups' samples and events stay on the Errors page longer than the window says.

## Why it happens {#causes}

- **A database or storage error** during a step.
- **Some items could not be deleted**: the step ran, but not every item went. The step's count says how many.

## What to do {#fix}

1. Open Platform settings, Retention, and read the failed step and its reason on the purge's card.
2. If a database or storage was down, wait for it to come back.
3. A super admin presses **Purge now** to run it again, or waits for the next daily run. Steps that already removed their data find nothing left to do.
4. If the same step fails day after day, report it with the step's name and the time of the run.

## Run it by hand {#run-by-hand}

- **Purge now** on [Platform settings](../platform-settings.md#retention-purge-now) starts a run at once. Super admins only; every press is in the audit log.
- If a run is already queued or running, Purge now shows that run instead of starting another.
- Running it twice is safe: each step deletes only what is past the window.
- Admins can read the card and its progress, but not start a run.

## Where progress shows {#progress}

- The purge's card on [Platform settings](../platform-settings.md#retention-purge-progress): [Queued](../glossary/queued.md), [Running](../glossary/running.md), [Done](../glossary/succeeded.md) or [Failed](../glossary/failed.md), with the steps done, the step running now, and how many items each finished step removed. It updates by itself while the run is open.
- A run left open by a stopped server carries on by itself within a few minutes.
