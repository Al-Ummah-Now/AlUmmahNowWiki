---
id: term.running
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.jobs.running, badge.retention.running]
title: "Running"
summary: "Working now. A job shows it while an attempt runs; a purge run while it goes through its steps."
see_also: [term.queued, term.succeeded, term.failed, operations.jobs, platform.settings, term.colours]
---

## What it looks like {#looks}

`[Running](badge:info)` with a pulsing dot on the [Jobs page](../operations/jobs.md#jobs-table), and **Attempt n of max** under it. On a purge's card on [Platform settings](../platform-settings.md#retention-purge-status) it is `[Running](badge:warning)`, with a bar of the steps done.

## What it means {#means}

The work is going. For a job, one attempt is under way. For a purge run, the bar shows how many steps are done and which one runs now.

## How it changes {#changes}

A job ends [Done](succeeded.md), or turns [Retrying](retrying.md) or [Failed](failed.md). A purge run ends Done or Failed. Both pages update by themselves.

## Where you see it {#where}

- The **Running** tab of the [Jobs page](../operations/jobs.md#status-filters).
- Purge cards on [Platform settings](../platform-settings.md#retention-purge-progress).

## Easily confused with {#confused}

- The two Running badges: blue on jobs, amber on purge runs. They mean the same thing. See [colours](colours.md).
