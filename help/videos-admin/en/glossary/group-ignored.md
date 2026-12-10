---
id: term.groupIgnored
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.errors.groupIgnored]
title: "Ignored (group)"
summary: "An admin decided the error group needs no work. Its open items are dismissed."
see_also: [term.resolved, term.itemDismissed, term.groupNew, errors.page]
---

## What it looks like {#looks}

`[Ignored](badge:neutral)` on an error group's row and page.

## What it means {#means}

The error is known and accepted, for example noise from an old browser. Ignoring a group dismisses its open needs-action items.

## How it changes {#changes}

It stays ignored when the error happens again. **Reopen** on the group page sets it back.

## Where you see it {#where}

- **All errors**, filtered by status, and the [group page](../errors.md#group-page).

## Easily confused with {#confused}

- [Resolved](resolved.md): the error was fixed and comes back as New if it happens again in a newer release.
