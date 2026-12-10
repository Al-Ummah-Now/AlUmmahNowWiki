---
id: term.testGroup
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.errors.test]
title: "Test group"
summary: "An error group made by a test error, not by a real failure. Admins can delete it from its group page."
see_also: [term.groupNew, errors.page]
---

## What it looks like {#looks}

`[Test](badge:warning)` beside an error group's message, and on its causes on the **Needs action** tab.

## What it means {#means}

Someone sent a test error, for example to check that error reporting works. Nothing is broken.

## How it changes {#changes}

**Delete test group** on the group page removes the group and its occurrences. A test event does not reopen a resolved group.

## Where you see it {#where}

- **All errors**, **Needs action** and the [group page](../errors.md#group-page).

## Easily confused with {#confused}

- [New](group-new.md): a real error that nobody has handled yet.
