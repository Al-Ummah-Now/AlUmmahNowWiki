---
id: costs.overview
kind: page
area: operations
route: /costs
roles: [admin, super_admin]
order: 1
title: "Costs: Overview"
short: Overview
summary: "Everything the platform costs this month against the monthly budget: the forecast, each vendor and product with where its figure comes from, and the breakdown by product, environment and AI feature."
tips:
  costs.overview.collectorFailures: { anchor: collector-failures, kind: card, text: "Collector jobs whose last run failed, with when. Until they run again, the figures they feed can be late or missing." }
  costs.overview.budget: { anchor: budget, kind: card, text: "Month to date against the monthly budget, every source included, with the month-end forecast, the idle cost, where the money goes and the open cost alerts." }
  costs.overview.ledger: { anchor: ledger, kind: card, text: "Every vendor and Cloudflare product: month to date, today and end of month, each labelled Final, Measured, Estimate or No access, with every day and every allowance." }
  costs.collection.daysNotRead: { anchor: days-not-read, kind: badge, text: "Some days of this figure could not be read from the provider, so it leaves them out. They are read again once the missing credential is set." }
  costs.collection.readAgain: { anchor: read-again, kind: setting, text: "Queues the jobs that read these days from Cloudflare again, with the credential set now. Its progress shows beside it." }
  costs.overview.plans: { anchor: plans, kind: card, text: "Whether the Cloudflare account is on Workers Paid and R2 pay as you go. It decides the plan fee and which allowances apply." }
  costs.overview.byProduct: { anchor: by-product, kind: card, text: "This month, month end and the last 7 days against the 7 before, per product. Cloudflare products are at list price; the last line reconciles them with the budget." }
  costs.overview.byEnvironment: { anchor: by-environment, kind: card, text: "This month per environment: Production, Stage and QA are Cloudflare at list price; Account-wide is everything not split by environment." }
  costs.overview.aiSpend: { anchor: ai-spend, kind: card, text: "Each AI feature's spend today and this month, with its calls and Neurons, from our own record of every AI call." }
references:
  - { id: cf-workers-pricing, provider: cloudflare, title: "Workers pricing", url: "https://developers.cloudflare.com/workers/platform/pricing/", why: "The included usage per meter, and what Workers Paid adds." }
  - { id: cf-r2-pricing, provider: cloudflare, title: "R2 pricing", url: "https://developers.cloudflare.com/r2/pricing/", why: "R2 storage and operations, and their free tier." }
  - { id: cf-workers-ai-pricing, provider: cloudflare, title: "Workers AI pricing", url: "https://developers.cloudflare.com/workers-ai/platform/pricing/", why: "Neurons, and the daily free allocation." }
  - { id: bunny-stream-pricing, provider: bunny, title: "Bunny Stream pricing", url: "https://bunny.net/pricing/stream/", why: "What Bunny bills for storage and delivery." }
  - { id: resend-pricing, provider: resend, title: "Resend pricing", url: "https://resend.com/pricing", why: "The plans the email line is priced at." }
  - { id: deepl-api, provider: deepl, title: "DeepL API documentation", url: "https://developers.deepl.com/docs", why: "How DeepL counts translated characters." }
screenshots:
  - { id: costs-overview, route: /costs, caption: "Costs, the Overview tab" }
  - { id: costs-overview-budget, route: /costs, anchor: budget, focus: costs.overview.budget, caption: "The Budget card" }
  - { id: costs-overview-ledger, route: "/costs#costs-ledger", anchor: ledger, focus: costs.overview.ledger, caption: "Every vendor and product, with where each figure comes from" }
see_also: [costs.cloudflare, costs.trend, costs.alerts, costs.connections, job.costs.collector, job.costs.daily, term.runNow, term.estimate, term.measured, term.final, term.noAccess, term.listPrice, term.billed, term.forecast, task.costs.set-budget]
---

The Overview tab of Costs answers three questions: how much the platform has cost this month, whether the month will stay inside the [monthly budget](../tasks/set-monthly-budget.md), and where the money goes. Every figure carries its source: [Final](../glossary/final.md), [Measured](../glossary/measured.md), [Estimate](../glossary/estimate.md) or [No access](../glossary/no-access.md).

The figures come from the [cost collector](../runbooks/cost-collector.md), which reads Cloudflare, Bunny, Resend and our own records every hour, and from the [daily close](../runbooks/cost-daily-close.md), which makes yesterday's figures final. Admins and super admins can open Costs; only super admins change its settings.

## The header and banners {#header}

The header shows when the figures were last collected: [Data as of](../glossary/data-as-of.md) with a green dot, or an amber dot when the data is [stale](../glossary/stale.md). The line under it is a reminder that matters on every tab: the Budget card counts Cloudflare [as billed](../glossary/billed.md), after the account's included usage, while the breakdowns, the trend and the drivers show Cloudflare at [list price](../glossary/list-price.md).

Banners under the tabs say when something stops the figures from being right:

- **Set a Cloudflare token to start collecting costs**: the collector has no Cloudflare token, so every figure stays at zero. A super admin sets one on [Connections](connections.md#connections).
- **Cloudflare refuses the collector's token**: Cloudflare costs are missing, not zero. Super admins see **Check again**, which queues a collection and tests the token again; the result shows a minute or two later.
- **Set a monthly budget to turn on budget alerts**: no budget is set yet. A super admin sets it under [Alert settings](alerts.md#alert-settings).

## Collector failures {#collector-failures}

A short note at the top of the tab, shown only when a collector job's last run failed: "Collector job hourly failed", with the time. **Open the Errors page** opens the item the failure raised, where **Run again** starts the job again. The [cost collector runbook](../runbooks/cost-collector.md#fix) and the [daily close runbook](../runbooks/cost-daily-close.md#fix) say what each job does and how to fix it.

## Budget {#budget}

Month to date against the monthly budget, with every source included: Cloudflare as billed, Bunny, transcoding, AI, Resend, the Workers plan and the fixed costs.

The large figure is what was spent so far, then "of" the budget and the month. Beside it is the month-end [forecast](../glossary/forecast.md) and its share of the budget. The bar shows both: the solid part is what was spent, the striped part how far the forecast reaches. The marks on the bar are the [budget alert levels](../glossary/budget-alert-levels.md) below 100%. The bar turns amber from half the budget and red from 80%.

### Spent so far {#budget-spent}

The month to date and its share of the budget. This is the figure budget alerts compare with the levels.

### Month-end forecast {#budget-forecast}

The month's spend projected from the last 7 days. The line under it, "At this month's pace", projects the month from its average day so far instead. When they differ a lot, the last week was busier or quieter than the month.

### Projected idle cost {#budget-idle}

What a month with nobody on the platform would cost: Cloudflare at each meter's quietest day of the last week, billed after the included usage, plus the Workers plan and the fixed costs. It reads green under its target and red over it, with how much over. The line under it splits the Cloudflare part by environment.

### Budget left {#budget-left}

What is left of the budget until the end of the month. With no budget set, this tile reads **Monthly budget: Not set** in amber.

### Where it goes {#budget-parts}

The month to date split by source: Cloudflare (billed), Bunny, Transcoding, AI (Workers AI, DeepL), Resend, Workers plan, and Fixed and other. Each shows its month-end figure and its idle part. The idle parts add up to the idle tile.

### Open cost alerts {#budget-alerts}

The cost alerts open now, each with when it opened: a budget level reached, the budget used up, a free allowance nearly used up, the month forecast over the budget (red dot), or a [spend jump](../glossary/spend-jump.md) (amber dot). They are items on the [Errors page](../errors.md#needs-action); **Open them on the Errors page** goes there.

## Costs: every vendor {#ledger}

Every vendor and Cloudflare product, each figure labelled with where it comes from. **Show costs for** narrows the card to one vendor (Cloudflare, Bunny, DeepL, Resend, Fixed and other) or, under Cloudflare, one product. With a filter, only this card and Plans show: the budget and the breakdowns are always the whole platform's.

- **No access** notices (red) name the key or permission that is missing, the lines and days it hides, and where to fix it. A missing figure is unknown, not zero. See [No access](../glossary/no-access.md).
- **Month to date**, **Today so far** and **End of month**, each with its source badge. When an estimate was later replaced by the provider's figure, the tile says what the estimate was. End of month is the month so far plus the last full week's daily average for the days left; a one-time burst (a bulk import, for example) is left out and named.
- **Every day of the month**: one bar per day, coloured by its source. A faded bar is a day whose figure is not final yet. **Every day** opens the same days as a list.
- **By vendor and product**: each line's month to date, today and end of month, its source badge, and in small type where the figure comes from (for example "Cloudflare analytics, billed after the account's allowance").
- **Usage against the allowances**: each meter's use against what is included. Workers AI's allowance is per day; the others are per month. The bar turns amber at 80% and red past the allowance. Meters with no usage this month are folded away.

The allowances are Cloudflare's published ones[^cf-workers-pricing][^cf-r2-pricing][^cf-workers-ai-pricing]. They belong to the whole Cloudflare account, so other projects on it use them up too.

### Days not read {#days-not-read}

When only some days of a figure could not be read, its source badge becomes an amber pill that counts and names them, such as [3 days not read](badge:warning) (each run of days on its own). It shows on the tiles, on a line or on an allowance. The figure beside it counts only the days that were read, so it is partial, not final; an allowance bar says "Counts only the days read". **Why, and read them again** under it says which key was missing and why. When every day is missing, the line shows [No access](../glossary/no-access.md) instead.

The pill goes away by itself once those days are read: after the key is set and tested, the collector reads them within minutes, or at the latest on the next hourly pass. While that runs, the notice says the key was set and that the days are being read again.

### Read again now {#read-again}

**Read again now** queues the jobs that read the missing days from Cloudflare again (Containers and Workers AI), with the token set now: up to 10 days a run, the rest on the next hourly pass. Saving or testing the token runs them too; this button runs them again by hand. Their [progress](connections.md#job-progress) shows beside it. It shows on a No access notice and under **Why, and read them again**, for the Cloudflare tokens only. It only reads, changes no setting, and a second press while it runs shows the same run. Super admins only; every press is in the audit log.

## Plans {#plans}

Whether the Cloudflare account pays for **Workers Paid** and **R2 (pay as you go)**: On, Off or Not known, and who said so. The collector reads them from Cloudflare when the token has Billing Read; until then a plan counts as on. Workers Paid decides the plan fee and which allowances apply[^cf-workers-pricing].

Super admins see a form: **As Cloudflare says**, **On** or **Off** for each plan, then **Save plans**. A super admin's choice wins over what Cloudflare says, and costs follow it from then on.

## By product {#by-product}

Each product's spend this month, its month-end figure, the last 7 days, and the change against the 7 days before. An increase shows red with ▲, a decrease green with ▼. Cloudflare products are at [list price](../glossary/list-price.md).

The line under the table reconciles the two totals on the page: the total at list price, less Cloudflare's included usage, is the month to date the Budget card counts. Notes under it say when a source is not read yet: Bunny is estimated from delivery until a Bunny key is set[^bunny-stream-pricing], transcoding is estimated from container time, and Resend is not counted until a Resend key is set[^resend-pricing].

## By environment {#by-environment}

This month's spend per environment, with its share. Production, Stage and QA are each environment's Cloudflare resources at list price. **Account-wide** is what is not split by environment: Bunny, Resend, Workers AI, the Workers plan and the fixed costs.

## AI spend by feature {#ai-spend}

Each AI feature (Short suggestions, Captions, Moderation, Categories, Video review, Inline translation) with its spend today and this month, its calls and its Neurons. It comes from our own record of each AI call, at the price recorded with it. Workers AI is billed on its Cloudflare line[^cf-workers-ai-pricing]; DeepL is its own vendor[^deepl-api]. The card shows only once something was recorded this month.

## When a figure looks wrong {#when-wrong}

1. Look at the header. If the data is [stale](../glossary/stale.md), the collector has not run for over two hours: follow the [cost collector runbook](../runbooks/cost-collector.md).
2. Look for a red **No access** notice on the card. A missing key or permission leaves figures unknown, not zero.
3. Check the source badge. An [Estimate](../glossary/estimate.md) is our own count at list price, and it is replaced when the provider's figure arrives.
4. Compare like with like: the Budget card counts Cloudflare billed, the breakdowns count it at list price. The reconcile line under **By product** shows the difference.
5. If yesterday still reads Measured late in the day, the [daily close](../runbooks/cost-daily-close.md) has not run or failed.
