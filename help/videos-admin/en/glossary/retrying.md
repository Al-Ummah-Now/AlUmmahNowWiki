---
id: term.retrying
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.jobs.retrying]
title: "Retrying"
summary: "The job's last attempt failed and it will try again by itself at its next try. It turns Failed only after its last attempt."
see_also: [term.failed, term.waiting, term.itemRetrying, operations.jobs]
---

## What it looks like {#looks}

`[Retrying](badge:warning)` with a pulsing dot on the [Jobs page](../operations/jobs.md#jobs-table), with **Attempt n of max**, **Next try** and a time, and the **Last error** in plain words.

## What it means {#means}

Something went wrong, often for a moment: a service was slow or busy. The job waits and tries again; nothing needs doing yet.

## How it changes {#changes}

Each job has up to 6 attempts, with a growing wait between them, from seconds up to a few minutes. It ends [Done](succeeded.md), or [Failed](failed.md) after its last attempt. Its log lists each failed attempt.

## Where you see it {#where}

- The **Retrying** tab of the [Jobs page](../operations/jobs.md#status-filters), which shows its count.

## Easily confused with {#confused}

- [Retrying on the Errors page](item-retrying.md): a needs-action item that **Retry all** is running again.
- [Waiting between steps](waiting.md): a step worked and the next one is due.
