---
id: term.itemRetrying
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.errors.itemRetrying]
title: "Retrying (item)"
summary: "Retry all is running this needs-action item again. It returns to Open by itself if no result comes back within six hours."
see_also: [term.itemOpen, term.needsAction, term.retrying, errors.page]
---

## What it looks like {#looks}

`[Retrying](badge:info)` on an item, and **retrying now** with a count on its cause on the **Needs action** tab.

## What it means {#means}

An admin pressed **Retry all** on the cause. Each item runs again on its own, and its result shows as it finishes.

## How it changes {#changes}

It turns [Resolved](resolved.md) when its retry works, or back to [Open](item-open.md) with the new result when it does not. If the run never reports back, it returns to Open after six hours, and you can retry it again.

## Where you see it {#where}

- The [Needs action](../errors.md#needs-action) tab and the [group page](../errors.md#group-page).

## Easily confused with {#confused}

- [Retrying on the Jobs page](retrying.md): a job retrying by itself after a failed attempt.
