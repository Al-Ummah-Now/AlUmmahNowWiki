---
id: term.resolved
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.errors.itemResolved, badge.errors.groupResolved]
title: "Resolved"
summary: "Fixed. An item is resolved when its work succeeded or its group was resolved; a group when an admin resolves it, or when it goes quiet after a newer release."
see_also: [term.groupNew, term.quiet, term.itemOpen, term.succeeded, errors.page]
---

## What it looks like {#looks}

`[Resolved](badge:success)` on an error group's row and page, and on a needs-action item.

## What it means {#means}

For an item: its retry worked, the work succeeded by itself, or its group was resolved. For a group: an admin pressed **Resolve**, or the group was [quiet](quiet.md) and a newer release ran without it.

## How it changes {#changes}

A resolved group comes back as [New](group-new.md) when the error happens again in a newer release. A resolved item opens again if its work fails again. **Reopen** on the group page reopens a group by hand.

## Where you see it {#where}

- **All errors** and the [group page](../errors.md#group-page).

## Easily confused with {#confused}

- [Ignored](group-ignored.md): the group was not fixed; an admin decided it needs no work.
- [Done](succeeded.md) on the Jobs page: a job that finished.
