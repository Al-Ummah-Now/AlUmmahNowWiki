---
id: term.colours
kind: glossary
area: overview
roles: [moderator, admin, super_admin]
title: "Colours"
summary: "What the colours of badges and dots mean across the admin: grey is neutral, blue is information, green is good, amber needs a look, and red is a problem."
see_also: [term.estimate, term.final, term.noAccess, term.running, term.failed, term.itemOpen, term.groupNew]
---

## What it looks like {#looks}

Five tones, the same on every page:

| Tone | Example | Meaning |
|---|---|---|
| Neutral (grey) | `[Measured](badge:neutral)` | A plain fact: nothing to do. |
| Information (blue) | `[Queued](badge:info)` | Something is in progress or noted. |
| Success (green) | `[Final](badge:success)` | Done, fixed or working. |
| Warning (amber) | `[Estimate](badge:warning)` | Worth a look: not exact, behind, or waiting. |
| Danger (red) | `[No access](badge:danger)` | A problem that needs someone. |

## What it means {#means}

The colour tells you how urgent something is before you read the word. The word always says exactly what it is: a colour is never the only sign.

## Where you see it {#where}

- Costs: [Final](final.md), [Measured](measured.md), [Estimate](estimate.md), [No access](no-access.md), [Data as of](data-as-of.md), [stale data](stale.md), [connection status](connection-status.md).
- Jobs and purges: [Queued](queued.md), [Running](running.md), [Retrying](retrying.md), [Done](succeeded.md), [Failed](failed.md), [Canceled](cancelled.md).
- Errors: [New](group-new.md), [Acknowledged](group-acknowledged.md), [Resolved](resolved.md), [Ignored](group-ignored.md), [Open](item-open.md), [Quiet](quiet.md), [Test](test-group.md).

## Easily confused with {#confused}

- The same word in two colours: **Running** is blue on jobs and amber on purge runs. Both mean it is working now.
- Gold: **Open** items and **Test** groups use a gold tone close to amber. Read it as amber.
