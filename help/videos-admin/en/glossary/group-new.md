---
id: term.groupNew
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.errors.groupNew]
title: "New (group)"
summary: "An error group nobody has handled yet, or a resolved one that came back in a newer release."
see_also: [term.groupAcknowledged, term.resolved, term.groupIgnored, term.quiet, errors.page]
---

## What it looks like {#looks}

`[New](badge:danger)` on an error group's row and page.

## What it means {#means}

The error happened and no admin has acknowledged, resolved or ignored it. The count on the **All errors** tab is the new groups with an event in the last 7 days.

## How it changes {#changes}

**Acknowledge**, **Resolve** or **Ignore** on the group page changes it. A new group with no events for 7 days shows as [Quiet](quiet.md).

## Where you see it {#where}

- **All errors** and the [group page](../errors.md#group-page).

## Easily confused with {#confused}

- [Open](item-open.md): an item's status, not a group's.
