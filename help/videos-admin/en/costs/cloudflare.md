---
id: costs.cloudflare
kind: page
area: operations
route: /costs/cloudflare
roles: [admin, super_admin]
order: 2
title: "Costs: Cloudflare"
short: Cloudflare
summary: "Cloudflare's own bill for the account's billing period, then this calendar month's usage per invoice line at list price and as billed, and the transcoder's containers per environment."
tips:
  costs.cloudflare.accountBilling: { anchor: account-billing, kind: card, text: "What Cloudflare bills the whole account for its current billing period, line by line: usage, billable usage and cost." }
  costs.cloudflare.breakdown: { anchor: breakdown, kind: card, text: "This month's usage per invoice line: used, the whole account's use, the allowance, list price and billed. Billed is what the budget counts." }
  costs.cloudflare.containers: { anchor: containers, kind: card, text: "Each transcoder container this month per environment: CPU, memory, disk and egress, at list price before the account's included usage." }
references:
  - { id: cf-workers-pricing, provider: cloudflare, title: "Workers pricing", url: "https://developers.cloudflare.com/workers/platform/pricing/", why: "Included usage and prices of Workers, KV, Queues, Durable Objects and more." }
  - { id: cf-r2-pricing, provider: cloudflare, title: "R2 pricing", url: "https://developers.cloudflare.com/r2/pricing/", why: "Class A and Class B operations and storage." }
  - { id: cf-d1, provider: cloudflare, title: "D1", url: "https://developers.cloudflare.com/d1/", why: "Rows read, rows written and storage." }
  - { id: cf-queues, provider: cloudflare, title: "Cloudflare Queues", url: "https://developers.cloudflare.com/queues/", why: "What a Queues operation is." }
  - { id: cf-workers-ai-pricing, provider: cloudflare, title: "Workers AI pricing", url: "https://developers.cloudflare.com/workers-ai/platform/pricing/", why: "Neurons and the daily free allocation." }
  - { id: cf-graphql, provider: cloudflare, title: "GraphQL Analytics API", url: "https://developers.cloudflare.com/analytics/graphql-api/", why: "Where the collector reads the usage of each resource." }
  - { id: cf-token-permissions, provider: cloudflare, title: "API token permissions", url: "https://developers.cloudflare.com/fundamentals/api/reference/permissions/", why: "Account Analytics Read, Billing Read and Containers Read." }
screenshots:
  - { id: costs-cloudflare, route: /costs/cloudflare, caption: "Costs, the Cloudflare tab" }
  - { id: costs-cloudflare-breakdown, route: "/costs/cloudflare#cloudflare", anchor: breakdown, focus: costs.cloudflare.breakdown, caption: "Each invoice line at list price and as billed" }
see_also: [costs.overview, costs.connections, job.costs.collector, term.listPrice, term.billed, term.estimate]
---

The Cloudflare tab shows each Cloudflare meter twice: at [list price](../glossary/list-price.md), every unit priced, and [as billed](../glossary/billed.md), after the account's included usage and in whole units. Billed is what the [Budget](overview.md#budget) counts. Prices and allowances are Cloudflare's published ones[^cf-workers-pricing][^cf-r2-pricing][^cf-d1][^cf-queues][^cf-workers-ai-pricing].

The Cloudflare account is shared with other projects. Every allowance on this tab is the account's, not Al Ummah Now's: the other projects use it up too. "Al Ummah Now" means our own resources; "Whole account" is what Cloudflare bills for every project on the account.

## Cloudflare account billing {#account-billing}

Cloudflare's own figures for the account's current billing period, with its start and end dates. Cloudflare bills on its own cycle, not the calendar month.

Each line shows what was used, the included amount, how much of the allowance is used with the cost projected for the period, the billable usage and the usage cost. **Total usage cost** adds them up.

When Cloudflare's billing figures cannot be read, the card says so. When the token cannot read billing, Workers lines can come from Cloudflare analytics instead; the card then says the figures are an analytics estimate, without billing quantities or costs. The billing period then follows the **Cloudflare billing cycle start day** under [Alert settings](alerts.md#alert-settings).

## Al Ummah Now calendar-month breakdown {#breakdown}

This calendar month's usage per invoice line. The tiles on top:

- **Billed so far**: after the included usage. This is the Cloudflare part of the budget.
- **At list price**: every unit priced, with no allowance.
- **Billed by month end**: at the last 7 days' pace.
- **Whole account, billed so far**: shown when Cloudflare gives the whole account's usage, with the other projects' part.

A note under the tiles says where the whole-account figures come from. Without **Account > Billing > Read** on the Cloudflare token, the allowance bars count Al Ummah Now's usage only, so the account may be further through each allowance than shown. A super admin adds the permission on [Connections](connections.md#connections)[^cf-token-permissions].

The table groups the lines by product: Containers, Workers, R2, Queues, Durable Objects, KV, D1, Workers AI, then Other. For each line:

| Column | What it shows |
|---|---|
| Used | Al Ummah Now's usage this month, read from Cloudflare's analytics[^cf-graphql]. |
| Whole account | The account's usage, and under it the other projects' part. "Ours reads higher (timing)" means our own reading is ahead of the account's: a difference of timing. |
| Included | The allowance (per month, or per UTC day for a daily one) and a bar of how much of it is used: green, amber from 80%, red past it. Far past it, the line says how many times the included amount. |
| List price | Every unit at Cloudflare's price. |
| Billed, Month end | What Cloudflare bills now, and at month end at the current pace. |

Notes on a line explain it: a line estimated from logged requests, an allowance free each UTC day (a busy day bills even in a quiet month), a line billed in whole units, or a line Cloudflare does not bill yet. **Other lines on the account** lists billed usage of products no Al Ummah Now resource uses.

## Containers: the transcoder per environment {#containers}

The media transcoder runs in Cloudflare containers. For each environment and each container application this month: CPU as used, memory and disk while an instance runs, egress to North America and Europe and to everywhere else, and the total at list price. These are before the account's included usage; the Containers lines in the breakdown above are what Cloudflare bills.

Egress is every byte a container sends. The transcoder has no internet of its own: it sends what it uploads through its Worker, so egress grows with every transcode and every re-run.

When the card is empty, no container usage was collected for this month yet. It fills after the next collection, and the Cloudflare token needs **Containers Read**.

## When a figure looks wrong {#when-wrong}

1. If the whole-account column is empty or the note asks for Billing Read, the allowance bars count only our usage. Add the permission on [Connections](connections.md#connections).
2. If a line reads zero while the product is in use, look for **No access** on the [Overview](overview.md#ledger): a missing permission leaves it unknown, not zero.
3. If the figures stop moving, check the header's [Data as of](../glossary/data-as-of.md) and follow the [cost collector runbook](../runbooks/cost-collector.md).
4. If a price changed at Cloudflare, a super admin updates it under [Vendor and Cloudflare rates](connections.md#rates).
