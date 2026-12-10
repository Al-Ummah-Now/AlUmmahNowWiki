---
id: task.costs.set-budget
kind: task
area: operations
route: /costs/alerts
roles: [super_admin]
title: "Set the monthly budget"
summary: "Set what the platform should cost each month, and the levels at which budget alerts open. Super admins only, on Costs › Alerts."
screenshots:
  - { id: task-set-budget, route: "/costs/alerts#thresholds", anchor: steps, caption: "Alert settings, with the monthly budget" }
see_also: [costs.alerts, costs.overview, term.budgetAlertLevels, term.forecast]
---

## Before you start {#before}

Only super admins see **Alert settings**. Until a budget is set, budget alerts stay off and Costs shows a banner asking for one. The budget counts every source: Cloudflare as [billed](../glossary/billed.md), Bunny, transcoding, AI, Resend, the Workers plan and the fixed costs.

## Steps {#steps}

1. Open **Costs**, then the **Alerts** tab. The banner's link on any Costs tab goes straight there.
2. In **Alert settings**, under **Budget**, type the amount in **Monthly budget (USD)**.
3. In **Budget alert levels (%)**, type up to five percentages of the budget, separated by commas.
4. To be warned before the spend gets there, tick **Alert when the month end is forecast over the budget**.
5. Press **Save settings**. A field with a problem is highlighted; fix it and save again.
6. To get the alerts by email yourself, tick **Budget alerts** under **Alert emails** and press **Save my alerts**. Each admin chooses this for themselves.

## What happens next {#after}

- The [Budget](../costs/overview.md#budget) card shows the month against the budget, with the [alert levels](../glossary/budget-alert-levels.md) as marks on the bar, and **Budget left**.
- When spend reaches a level, an alert opens in **Open cost alerts** and on the [Errors page](../errors.md#needs-action). Budget alerts open in the production admin only.
- Blank the field and save to turn budget alerts off again.
