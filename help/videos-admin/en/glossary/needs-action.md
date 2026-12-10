---
id: term.needsAction
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.errors.openItems]
title: "Needs action"
summary: "Failures that wait for an admin to retry or dismiss them. Each is an item; items with the same failure make one cause."
see_also: [term.itemOpen, term.itemRetrying, term.itemDismissed, term.resolved, errors.page]
---

## What it looks like {#looks}

`[2 open items](badge:danger)` in red under an error group on **All errors**, with the number of items. The **Needs action** tab shows the number of causes.

## What it means {#means}

Most errors only need reading. A needs-action item is different: some work did not get done, such as a job that ran out of tries, an email that was not sent, or a cost collection that failed. It waits until an admin retries it, dismisses it, or the work succeeds by itself.

## How it changes {#changes}

An item is [Open](item-open.md), [Retrying](item-retrying.md), [Resolved](resolved.md) or [Dismissed](item-dismissed.md). An item that fails again opens again.

## Where you see it {#where}

- The [Needs action](../errors.md#needs-action) tab, one row per cause.
- The **Needs action** section of a [group page](../errors.md#group-page).

## Easily confused with {#confused}

- An error group: every time something went wrong, whether or not anyone has to act.
