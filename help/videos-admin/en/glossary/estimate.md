---
id: term.estimate
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.costs.estimate]
title: "Estimate"
summary: "A cost from our own records at list price, because the provider's own figure is not read. It is replaced when the provider's figure arrives."
see_also: [term.measured, term.final, term.noAccess, term.listPrice, costs.overview, costs.connections]
---

## What it looks like {#looks}

`[Estimate](badge:warning)` beside a line of **Costs: every vendor**, in the **Source** column. Small type under the line says what the estimate is made from.

## What it means {#means}

We counted the usage ourselves and priced it at [list price](list-price.md), using the [rates](../costs/connections.md#rates) on Connections. For example: Bunny is estimated from delivery until a Bunny key is set, transcoding from container time, DeepL from the characters we translated, and AI from the models we ran.

## How it changes {#changes}

When the provider's figure for the day is read, the line turns [Measured](measured.md), and later [Final](final.md). The small type then shows both: "Estimate was …, measured …". A super admin who changes a rate changes every estimate that uses it.

## Where you see it {#where}

- [Costs: Overview](../costs/overview.md#ledger), in **Costs: every vendor**.
- The notes under [By product](../costs/overview.md#by-product).

## Easily confused with {#confused}

- [Measured](measured.md): the provider's own figure so far, not ours.
- [No access](no-access.md): nothing could be read at all, so the cost is unknown.
