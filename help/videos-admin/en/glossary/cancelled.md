---
id: term.cancelled
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.jobs.cancelled]
title: "Canceled"
summary: "An admin stopped the job before it finished. Nothing more of it runs; Retry starts it again from where it stopped."
see_also: [term.failed, task.jobs.retry, operations.jobs]
---

## What it looks like {#looks}

`[Canceled](badge:neutral)` on the [Jobs page](../operations/jobs.md#jobs-table). Its log ends with "Canceled by an admin".

## What it means {#means}

Someone pressed **Cancel job**. A step that was already running finished first; nothing after it ran.

## How it changes {#changes}

**Retry** starts it again from where it stopped. A few jobs cannot be canceled once started, such as deleting a user's data or transferring a channel.

## Where you see it {#where}

- The **Canceled** tab of the [Jobs page](../operations/jobs.md#status-filters).

## Easily confused with {#confused}

- [Failed](failed.md): the job stopped by itself, with an error.
