---
id: costs.trend
kind: page
area: operations
route: /costs/trend
roles: [admin, super_admin]
order: 3
title: "Costs: Trend and drivers"
short: Trend and drivers
summary: "The last 30 days of spend, the resources that cost the most this month and the biggest changes this week, for every environment or one, by resource, by type or by environment."
tips:
  costs.trend.filter: { anchor: filter, kind: card, text: "Picks the environment and the view for the whole tab, and sums up what is in it: this month at list price, resources, idle floor and open jumps." }
  costs.trend.dailySpend: { anchor: daily-spend, kind: chart, text: "Spend per day for the last 30 days, stacked by environment and source, with the daily budget as a line when every environment is shown." }
  costs.trend.drivers: { anchor: drivers, kind: card, text: "The Cloudflare resources that cost the most this month at list price, with what each keeps costing when idle and any open spend jump." }
  costs.trend.movers: { anchor: movers, kind: card, text: "The biggest increases and decreases over the last 7 days against the 7 before, and what each change means over a month." }
references:
  - { id: cf-workers-pricing, provider: cloudflare, title: "Workers pricing", url: "https://developers.cloudflare.com/workers/platform/pricing/", why: "The list prices the trend and the drivers use." }
screenshots:
  - { id: costs-trend, route: /costs/trend, caption: "Costs, the Trend and drivers tab" }
  - { id: costs-trend-drivers, route: "/costs/trend#drivers", anchor: drivers, focus: costs.trend.drivers, caption: "The biggest drivers this month" }
see_also: [costs.overview, costs.alerts, term.listPrice, term.spendJump, term.idleCost, job.costs.collector]
---

Trend and drivers shows how spend moves day by day and which resources drive it. Cloudflare resources are at [list price](../glossary/list-price.md)[^cf-workers-pricing], before the account's included usage, so the totals here are higher than the billed month to date on the [Budget](overview.md#budget) card.

## Filter and view {#filter}

The bar at the top sets the whole tab:

- **Environment**: All, Production, Stage or QA. One environment shows only its Cloudflare resources. Bunny, transcoding, AI, Resend, the Workers plan and the fixed costs are account-wide, so they are not split by environment: choose All to see them.
- **View**: By resource, By type (Workers, D1, R2, Queues, KV, Durable Objects) or By environment.

Under it, the figures of what is in view: **This month at list price**, the number of **Resources**, the **Idle floor** per month (see [idle cost](../glossary/idle-cost.md)), and **Open jumps**, red when there is one. The filter and the view are in the page's address, so a link keeps them.

## Daily spend {#daily-spend}

One bar per day for the last 30 days. With All, each environment's Cloudflare spend is stacked with the other sources; By type stacks the resource types, with the sources that have no type as **Other sources**. With All, a line marks the daily budget: the monthly budget divided by the days of the month.

Days follow your time zone and end today. Cloudflare, Bunny, Resend and the other sources report by UTC day, so each bar holds the UTC day of its date; tap or hover a bar to see its UTC days. **Show as table** lists the same figures, in US dollars.

## Biggest drivers this month {#drivers}

The Cloudflare resources that cost the most this month, in every environment, at list price. For each: its environment, this month, a small chart of the last 14 days, and **Idle**: what it costs per month on its quietest day of the last week, which is what it keeps costing with nobody on the platform.

A red **Jump** badge marks a resource whose spend jumped against its usual day; see [spend jump](../glossary/spend-jump.md). **Spend jumps** at the top of the card counts them and opens the [Errors page](../errors.md#needs-action). By type and By environment group the resources, each group with its total, idle and jumps.

## Top movers {#movers}

The biggest changes over the last 7 days against the 7 before, as two lists: **Biggest increases** (red ▲) and **Biggest decreases** (green ▼). **Monthly impact** is that change carried over a month. With one environment chosen, only its resources show.

## When a figure looks wrong {#when-wrong}

1. These figures are at list price: they will not match the billed figure on the [Budget](overview.md#budget) card. The reconcile line under [By product](overview.md#by-product) shows the difference.
2. A day's bar can hold two UTC days near midnight: hover it to see which.
3. If the last days are missing, check the header's [Data as of](../glossary/data-as-of.md) and follow the [cost collector runbook](../runbooks/cost-collector.md).
4. If By type says it needs the latest Costs service, the chart keeps its usual series until the next deploy.
