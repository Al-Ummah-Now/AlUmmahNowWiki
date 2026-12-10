---
id: term.queued
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.jobs.queued, badge.retention.queued]
title: "Queued"
summary: "Waiting for its first or next step. A queued job or purge run starts by itself; nothing needs doing."
see_also: [term.running, term.waiting, term.retrying, operations.jobs, platform.settings]
---

## What it looks like {#looks}

`[Queued](badge:info)` on the [Jobs page](../operations/jobs.md#jobs-table), with a pulsing dot, and on a purge's card on [Platform settings](../platform-settings.md#retention-purge-status).

## What it means {#means}

A job is in the queue and a worker will pick it up. A job that waits between two steps also stays Queued, with **Next step** and its time: see [waiting](waiting.md). A purge run is started and waits for its first step, usually a few seconds.

## How it changes {#changes}

It turns [Running](running.md) when the work starts. An admin can **Cancel job** while it is queued, unless the job cannot be canceled.

## Where you see it {#where}

- The **Queued** tab of the [Jobs page](../operations/jobs.md#status-filters) and an item's **Background jobs** panel.
- Purge cards on [Platform settings](../platform-settings.md#retention-purge-status).

## Easily confused with {#confused}

- [Retrying](retrying.md): an attempt failed and the job waits to try again.
