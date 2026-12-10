---
id: costs.alerts
kind: page
area: operations
route: /costs/alerts
roles: [admin, super_admin]
order: 5
title: "Costs: Alerts"
short: Alerts
summary: "Your own cost alert emails, and for super admins the alert settings everyone shares: the monthly budget, its alert levels, spend jumps, the weekly digest and the Resend plan."
tips:
  costs.alerts.alertEmails: { anchor: alert-emails, kind: card, text: "Which cost emails you get: budget alerts, spend jumps, the weekly digest and database capacity. Nobody gets any until they opt in, and it changes only your own." }
  costs.alerts.alertSettings: { anchor: alert-settings, kind: card, text: "For everyone: the monthly budget and its alert levels, when a spend jump opens, when the weekly digest goes out and the Resend plan. Only super admins see and change it." }
references:
  - { id: resend-pricing, provider: resend, title: "Resend pricing", url: "https://resend.com/pricing", why: "The plans behind the Resend plan setting." }
screenshots:
  - { id: costs-alerts, route: /costs/alerts, caption: "Costs, the Alerts tab" }
  - { id: costs-alerts-settings, route: "/costs/alerts#thresholds", anchor: alert-settings, focus: costs.alerts.alertSettings, caption: "Alert settings, for super admins" }
see_also: [task.costs.set-budget, costs.overview, term.budgetAlertLevels, term.spendJump, term.forecast, job.costs.collector]
---

The Alerts tab has two cards. **Alert emails** is yours: every admin who can open Costs chooses which cost emails they get. **Alert settings** is shared: it decides when alerts open for everyone, and only super admins see it.

Alerts open as items on the [Errors page](../errors.md#needs-action) and in **Open cost alerts** on the [Budget](overview.md#budget-alerts) card, whether or not anyone gets an email. Budget and allowance alerts open in the production admin only, because its collector covers every environment; spend jumps open in every environment.

## Alert emails {#alert-emails}

Nobody gets a cost email until they opt in, and this card changes only your own emails. They go to your account's email address, shown on the card. Under **Email me**:

- **Budget alerts**: when spend reaches a [budget alert level](../glossary/budget-alert-levels.md), or when the month end is [forecast](../glossary/forecast.md) over the budget.
- **Spend jumps**: when a day's spend [jumps](../glossary/spend-jump.md) against the week before it.
- **Weekly digest**: a summary on the day and hour set under Alert settings, New York time. When the digest is turned off for everyone, the card says so.
- **Database capacity**: when a database nears its size limit, is forecast to reach it soon, or stays busy. The databases themselves are on Operations › D1.

**Save my alerts** keeps your choice. Saving with nothing ticked means you get no cost emails.

## Alert settings {#alert-settings}

The settings every alert uses, for everyone. Only super admins see this card; **Save settings** keeps the whole form, and a field with a problem is highlighted.

### Budget {#monthly-budget}

- **Monthly budget (USD)**: what the month should cost, every source included. Leave it blank to keep budget alerts off. Until it is set, Costs shows a banner asking for it. See [Set the monthly budget](../tasks/set-monthly-budget.md).
- **Cloudflare billing cycle start day**: the day of the month Cloudflare's billing period starts. It is used only when Cloudflare's billing cannot be read; see [Cloudflare account billing](cloudflare.md#account-billing).
- **Budget alert levels (%)**: up to five percentages of the budget, separated by commas. An alert opens when spend reaches each one. They also show as marks on the budget bar.
- **Alert when the month end is forecast over the budget**: opens an alert as soon as the forecast passes the budget, before the spend does.

### Spend jumps {#spend-jumps}

A day is a jump when it reaches **Jump factor** times the average of the 7 days before it, and is at least **Minimum jump per resource (USD)** above it for one resource, or **Minimum jump per environment total (USD)** for an environment's total. The minimums keep small resources from raising alerts over cents.

### Weekly digest {#weekly-digest}

**Send the weekly digest to those who opted in** turns the digest on or off for everyone. **Day** and **Hour (New York time)** set when it goes out.

### Resend plan {#resend-plan}

The Resend plan the account is on: Free, Pro or Scale. It prices the email line of the forecast[^resend-pricing].

## When something fails {#when-fails}

1. If no alert opens although spend passed a level, check that a monthly budget is set and that the level is in the list.
2. If alerts open but nobody gets an email, each admin has to opt in on **Alert emails**.
3. If an alert email fails to send, it raises an item on the [Errors page](../errors.md#needs-action) with **Retry**.
4. Alerts are checked every hour against the figures the [cost collector](../runbooks/cost-collector.md) gathered. If its data is [stale](../glossary/stale.md), alerts are late too: follow its runbook.
5. In QA and stage, no budget alert opens: only the production admin raises them.
