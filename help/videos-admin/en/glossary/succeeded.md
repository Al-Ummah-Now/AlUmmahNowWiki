---
id: term.succeeded
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.jobs.succeeded, badge.retention.succeeded]
title: "Done"
summary: "Finished: every step worked. Nothing needs doing."
see_also: [term.failed, term.resolved, operations.jobs, platform.settings]
---

## What it looks like {#looks}

`[Done](badge:success)` on the [Jobs page](../operations/jobs.md#jobs-table), and on a purge's card on [Platform settings](../platform-settings.md#retention-purge-status) with how many items each step removed.

## What it means {#means}

A job did everything it was asked. A purge run finished every step and removed everything that was due.

## How it changes {#changes}

Done is final. A purge runs again on its schedule; a job runs again only if someone starts the action again.

## Where you see it {#where}

- The **Succeeded** tab of the [Jobs page](../operations/jobs.md#status-filters).
- Purge cards on [Platform settings](../platform-settings.md#retention-purge-status).

## Easily confused with {#confused}

- [Resolved](resolved.md) on the Errors page: a problem that was fixed, not a job that finished.
