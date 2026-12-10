---
id: term.idleCost
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "Idle cost"
summary: "What the platform keeps costing with nobody on it: each Cloudflare meter at its quietest day of the last week, plus the Workers plan and the fixed costs."
see_also: [term.spendJump, term.listPrice, costs.overview, costs.trend]
---

## What it looks like {#looks}

No badge. **Projected idle cost** on the Budget card, green under its target and red over it. **Idle** per resource and **Idle floor** on Trend and drivers.

## What it means {#means}

On the Budget card: a month at each meter's quietest day of the last week, billed after the included usage, plus the plan and the fixed costs. On Trend and drivers: what each resource costs per month on its quietest day of the last week, at list price. A high idle cost is spend that does not depend on viewers.

## How it changes {#changes}

It moves as the last week's quietest days move. Removing an unused resource or a fixed cost lowers it.

## Where you see it {#where}

- [Projected idle cost](../costs/overview.md#budget-idle) and **Where it goes** on the Budget card.
- [Biggest drivers](../costs/trend.md#drivers) and the **Idle floor** on Trend and drivers.

## Easily confused with {#confused}

- [Spend jump](spend-jump.md): a busy day. Idle cost is the quiet floor under every day.
