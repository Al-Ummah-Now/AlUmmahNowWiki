---
id: term.budgetAlertLevels
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "Budget alert levels"
summary: "Percentages of the monthly budget at which a budget alert opens. Up to five, set by super admins on Alerts; they show as marks on the budget bar."
see_also: [term.forecast, term.spendJump, costs.alerts, task.costs.set-budget, costs.overview]
---

## What it looks like {#looks}

No badge. Marks on the budget bar below 100%. When one is reached, **Open cost alerts** lists a line such as "80% of the December budget used", and "The December budget is used up" at 100%.

## What it means {#means}

Each level is a share of the **Monthly budget (USD)**. Spend reaching a level opens one alert for that level in that month. Budget alerts open in the production admin only, because its collector covers every environment.

## How it changes {#changes}

A super admin sets **Budget alert levels (%)** on [Alert settings](../costs/alerts.md#monthly-budget): up to five, separated by commas. With no budget set, no budget alert opens. Who gets an email is each admin's own choice under **Budget alerts**.

## Where you see it {#where}

- The [Budget](../costs/overview.md#budget) card.
- [Alerts](../costs/alerts.md#monthly-budget).
- The [Errors page](../errors.md#needs-action), where each alert is an item.

## Easily confused with {#confused}

- **Alert when the month end is forecast over the budget**: opens on the [forecast](forecast.md), before spend gets there.
- [Spend jump](spend-jump.md): about one day against the week before it, not the budget.
