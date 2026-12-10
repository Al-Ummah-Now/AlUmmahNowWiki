---
id: term.forecast
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "Forecast"
summary: "What the month is expected to cost by its end, projected from recent days. The Budget card projects it from the last 7 days."
see_also: [term.budgetAlertLevels, costs.overview, costs.alerts, task.costs.set-budget]
---

## What it looks like {#looks}

No badge. **Month-end forecast** on the Budget card, the striped part of the budget bar, and **End of month** in the vendor ledger.

## What it means {#means}

The month so far, plus the days left at a recent daily pace. The Budget card uses the last 7 days; its line **At this month's pace** uses the month's average day instead. The ledger's **End of month** uses the last full week's daily average and leaves out a one-time burst.

## How it changes {#changes}

It moves every hour with the figures. A busy week raises it, a quiet one lowers it. When **Alert when the month end is forecast over the budget** is on, an alert opens as soon as it passes the budget.

## Where you see it {#where}

- The [Budget](../costs/overview.md#budget-forecast) card and the ledger's [End of month](../costs/overview.md#ledger).
- **Billed by month end** on the [Cloudflare tab](../costs/cloudflare.md#breakdown).
- [Alert settings](../costs/alerts.md#monthly-budget).

## Easily confused with {#confused}

- **Spent so far**: what the month has cost up to now.
