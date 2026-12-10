---
id: term.quiet
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.errors.quiet]
title: "Quiet"
summary: "A new error group with no events for 7 days. It is listed but not counted in the badges, and resolves itself once a newer release has run without it."
see_also: [term.groupNew, term.resolved, errors.page]
---

## What it looks like {#looks}

`[Quiet](badge:neutral)` beside an error group's message.

## What it means {#means}

The error has stopped, at least for now. It may have been fixed by a release.

## How it changes {#changes}

Once a newer release of the same app has run without the error, the group turns [Resolved](resolved.md) by itself. A group with no release recorded stays Quiet until an admin resolves it. A new event makes it count again.

## Where you see it {#where}

- **All errors** and the [group page](../errors.md#group-page).

## Easily confused with {#confused}

- [Ignored](group-ignored.md): an admin's decision, not a lack of events.
