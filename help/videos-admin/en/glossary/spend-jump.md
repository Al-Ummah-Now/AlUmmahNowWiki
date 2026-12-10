---
id: term.spendJump
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.costs.jump]
title: "Spend jump"
summary: "A day whose spend reaches the jump factor times the average of the 7 days before it, and is at least a minimum amount above it."
see_also: [term.budgetAlertLevels, term.idleCost, costs.trend, costs.alerts, errors.page]
---

## What it looks like {#looks}

`[Jump: … against … a day](badge:danger)` beside a resource in **Biggest drivers**. In **Open cost alerts** it is a line with an amber dot, such as "Spend jumped on a resource" or "Daily spend jumped in Production".

## What it means {#means}

Something cost much more than usual that day: more traffic, a heavy job, or a mistake that keeps a resource busy. It is checked for each resource and for each environment's total.

## How it changes {#changes}

A super admin sets **Jump factor**, **Minimum jump per resource (USD)** and **Minimum jump per environment total (USD)** on [Alert settings](../costs/alerts.md#spend-jumps). The minimums keep small resources from raising alerts over cents. Jumps open in every environment.

## Where you see it {#where}

- [Biggest drivers](../costs/trend.md#drivers) and **Open jumps** on Trend and drivers.
- **Open cost alerts** on the [Budget](../costs/overview.md#budget-alerts) card.
- The [Errors page](../errors.md#needs-action).

## Easily confused with {#confused}

- [Budget alert levels](budget-alert-levels.md): about the month's total against the budget.
