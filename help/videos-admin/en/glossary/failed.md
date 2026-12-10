---
id: term.failed
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.jobs.failed, badge.retention.failed]
title: "Failed"
summary: "Stopped with an error. A job fails after its last attempt; a purge run fails when a step failed or could not remove some items."
see_also: [term.retrying, term.deadLetterQueue, task.jobs.retry, operations.jobs, errors.page, platform.settings]
---

## What it looks like {#looks}

[Failed — Retry](badge:danger) on the [Jobs page](../operations/jobs.md#jobs-table), with the **Last error**. [Failed](badge:danger) on a purge's card on [Platform settings](../platform-settings.md#retention-purge-status), with the reason of each failed step.

## What it means {#means}

A job ran out of tries: it is marked failed and an item opens on the [Errors page](../errors.md#needs-action). Its message goes to the [dead letter queue](dead-letter-queue.md) only if that failure could not be recorded. A purge run went on with its other steps, but at least one did not finish its work.

## How it changes {#changes}

**Retry** puts a failed job back in the queue with a fresh set of tries: see [Retry a failed job](../tasks/retry-a-failed-job.md). **Purge now** runs a purge again, or it runs again on its schedule.

## Where you see it {#where}

- The **Failed** tab of the [Jobs page](../operations/jobs.md#status-filters), which opens first, and the count in the menu.
- The [Errors page](../errors.md#needs-action).
- Purge cards on [Platform settings](../platform-settings.md#retention-purge-status).

## Easily confused with {#confused}

- [Retrying](retrying.md): an attempt failed, but the job will try again by itself.
