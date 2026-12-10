---
id: term.waiting
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "Waiting between steps"
summary: "A job between two of its steps: one step is done and the next starts at a set time. It shows as Next step on the job and as a line in its log."
see_also: [term.queued, term.retrying, operations.jobs]
---

## What it looks like {#looks}

No badge of its own: the job stays `[Queued](badge:info)`, with **Next step** and a time under it. Its **Log** has a line "Step done; the next one starts in …".

## What it means {#means}

Some jobs do their work in steps, with a pause between them, so a long job does not hold a worker the whole time. Nothing is wrong.

## How it changes {#changes}

At the time shown, the next step starts and the job turns [Running](running.md).

## Where you see it {#where}

- The [Jobs page](../operations/jobs.md#jobs-table) and an item's **Background jobs** panel.

## Easily confused with {#confused}

- [Retrying](retrying.md): shows **Next try** after a failed attempt. Waiting shows **Next step** after a step that worked.
