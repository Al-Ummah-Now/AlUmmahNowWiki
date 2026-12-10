---
id: term.final
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.costs.final]
title: "Final"
summary: "The provider's figure for a closed day. It will not change."
see_also: [term.measured, term.estimate, job.costs.daily, costs.overview]
---

## What it looks like {#looks}

`[Final](badge:success)` beside a line of **Costs: every vendor**, in the **Source** column. In the daily bars, a final day is drawn solid, not faded.

## What it means {#means}

The day is over and its figure was read from the provider after it ended. Totals made of final days are as close to the invoice as the page gets.

## How it changes {#changes}

The [daily close](../runbooks/cost-daily-close.md) turns yesterday from [Measured](measured.md) to Final each morning (UTC). A final day does not go back.

## Where you see it {#where}

- [Costs: Overview](../costs/overview.md#ledger), in **Costs: every vendor** and its daily bars.

## Easily confused with {#confused}

- [Measured](measured.md): the same source while the day is still open.
