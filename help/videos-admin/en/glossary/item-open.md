---
id: term.itemOpen
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.errors.itemOpen]
title: "Open (item)"
summary: "A needs-action item waiting for an admin: Retry it, or Dismiss it."
see_also: [term.needsAction, term.itemRetrying, term.resolved, term.itemDismissed, errors.page]
---

## What it looks like {#looks}

`[Open](badge:warning)` on an item in the **Needs action** section of a group page, with its source, attempts and last result.

## What it means {#means}

The work behind the item has not been done. Its **Last result** says what happened the last time it was tried.

## How it changes {#changes}

**Retry** runs the work again: it turns [Resolved](resolved.md) if it works and stays Open with the new result if not. **Dismiss** closes it as [Dismissed](item-dismissed.md). An item left in [Retrying](item-retrying.md) for six hours returns to Open by itself.

## Where you see it {#where}

- The **Needs action** section of a [group page](../errors.md#group-page).

## Easily confused with {#confused}

- [New](group-new.md): a group's status, not an item's.
