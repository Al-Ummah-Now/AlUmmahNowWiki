---
id: term.itemDismissed
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.errors.itemDismissed]
title: "Dismissed (item)"
summary: "Closed without running the work again: by Dismiss, by Dismiss all, or because its group was ignored. It opens again only if the work fails again."
see_also: [term.itemOpen, term.groupIgnored, term.needsAction, errors.page]
---

## What it looks like {#looks}

`[Dismissed](badge:neutral)` on a needs-action item.

## What it means {#means}

An admin decided the item is not worth running, or its group was [ignored](group-ignored.md). Some items are dismissed by their own Retry when there is nothing to run, such as an email that no longer exists.

## How it changes {#changes}

It stays closed. If the same work fails again later, the item opens again.

## Where you see it {#where}

- The **Needs action** section of a [group page](../errors.md#group-page).

## Easily confused with {#confused}

- [Resolved](resolved.md): the work was done.
