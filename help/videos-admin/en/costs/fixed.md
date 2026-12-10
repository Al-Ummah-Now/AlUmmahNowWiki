---
id: costs.fixed
kind: page
area: operations
route: /costs/fixed
roles: [admin, super_admin]
order: 4
title: "Costs: Fixed costs"
short: Fixed costs
summary: "What the platform pays outside the collected usage, such as developer programs, domains and subscriptions, and how each counts in the budget, the forecast and the alerts."
tips:
  costs.fixed.fixedCosts: { anchor: fixed-costs, kind: card, text: "Subscriptions the collector cannot read, with this month so far and the whole month. A yearly amount counts as a twelfth each month between its dates." }
screenshots:
  - { id: costs-fixed, route: /costs/fixed, focus: costs.fixed.fixedCosts, caption: "Costs, the Fixed costs tab" }
see_also: [costs.overview, costs.alerts, term.forecast]
---

Some costs never show in any usage the [collector](../runbooks/cost-collector.md) reads: Apple Developer, domains, GitHub, Linear, AI subscriptions, DeepL's monthly base fee, ElevenLabs and the like. DeepL's characters are already counted as an [estimate](../glossary/estimate.md), so enter only its base fee here. Fixed costs lists them, so the [Budget](overview.md#budget), the [forecast](../glossary/forecast.md) and the budget alerts count them too. Every admin with Costs reads the list; super admins add, change and remove items.

## Fixed and other costs {#fixed-costs}

The top of the card shows **This month so far** and **Whole month** for every item together. Each item shows its amount per month or per year, since when it is paid (and until when, if it ended), and what it adds this month, or **Nothing this month** outside its dates.

How an item counts:

- A monthly amount counts in full for each whole month between its start date and its end date.
- A yearly amount counts as a twelfth a month, in the same way.
- In the month an item starts or ends, only its days between the dates count.
- The amount is spread over the days of the month, so **This month so far** grows day by day.
- An item with no end date counts until someone sets one.

Super admins add an item with **Add a cost**: a name, the amount in US dollars, **Paid** monthly or yearly, a start date, an optional end date and an optional note, then **Add**. **Edit** changes an item and **Save** keeps it. **Remove** asks first: the item stops counting in the budget, the forecast and the alerts. Every change is in the audit log.

## When a figure looks wrong {#when-wrong}

1. If a subscription ended, set its end date instead of removing it: removing it also takes it out of the days it was paid.
2. A yearly payment is spread over twelve months, so a month never shows the whole yearly amount.
3. A cost the collector already reads (Cloudflare, Bunny, Resend, Workers AI) does not belong here: it would count twice.
