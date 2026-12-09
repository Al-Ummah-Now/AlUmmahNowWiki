[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Cost monitoring dashboard and alerts

| | |
|---|---|
| **ID** | `AUN-COST` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **in progress** |
| **Last updated** | 2026-12-05 |

> Spec merged (#266, 2026-11-08); phases P0–P4 are open issues #268–#272. On 2026-11-12 a first slice landed: the `apps/cost-monitor` collector (deployed by every release) feeds platform analytics per environment to the admin **Operations** page ([#974](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/974), [#976](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/976)), per the [admin analytics design](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/admin/LIVE_OPS.md). The Delivery page has daily cost inputs per source ([#896](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/896)). QA's own usage was cut in [#863](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/863). On 2026-11-14 COST-1 ([#1400](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1400), owner: "build infra, set a place in admin to set token") added the videos admin **Costs** page: super admins set a read-only Cloudflare token and optional Bunny and Resend keys there (AES-GCM sealed, only the last 4 shown, audited, with a connection test); the collector runs through a queue with retry and a DLQ (failures on the Errors page with Retry) and adds Containers, Bunny billing and Resend; the page shows month to date against the budget, the forecast, products, environments and top movers; budget, spike and weekly digest alerts go by email to admins who opt in and to the Errors page, with thresholds edited on the page. With no token it says so and nothing fails. On 2026-11-22 COST-GAPS ([AlUmmahNow#1729](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1729), building, stacked on [AlUmmahNow#1665](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1665)) makes Costs cover every platform cost:
- **Every Cloudflare invoice line:** a billing model of 23 meters, with allowances applied once per account per month and whole-unit billing. A unit test reproduces the 2026-10-23 → 11-21 invoice line by line, to the cent.
  - New meters come from the collector's existing GraphQL query: Workers CPU, KV lists and deletes, Workers Logs events and Logpush requests.
  - The budget, forecast, idle cost and alerts use the billed estimate. A "list price and billed" panel shows each line.
  - Lines we have no source for are marked: Browser Run (another project), Analytics Engine (not billed) and Images.
- **Fixed and other costs:** a list super admins edit (Apple Developer, domains, GitHub, Linear, AI subscriptions, DeepL, ElevenLabs). Yearly items are spread monthly. Every change is audited, and the items count in the budget and alerts.
- **Idle cost for every resource:** each resource gets its own idle figure against the single $50 platform target, not just the top 15.
- **Alert settings on the page:** budget levels, forecast alert, jump factor and minimums, and the weekly digest day and hour (New York time).
- **Daily chart on the viewer's calendar:** each bar holds the UTC days its sources report, and tapping a bar names them. Cents are rounded so finished days never change and the month adds up to the month to date.
- **Operations** keeps usage and health per environment; spend moved to Costs.

On 2026-12-01 the owner asked whether Costs covers the whole Cloudflare bill ($56.99 that day). It didn't. Containers, the biggest part of the bill, were one list-price figure per environment, with no egress, no per-app split and no allowance, and they showed $0 when the token could not list them. Workers AI Neurons, Artifacts, the Durable Objects SQLite rows, deletes and storage, and the $0.00 lines were also missing. COST-CONTAINERS ([AlUmmahNow#2228](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2228), building) adds them:
- **Containers per environment and app:** the collector reads Cloudflare's billing dataset (`containersUsageAdaptiveGroups`) for our transcoder apps only, since the account is shared. For each app and day it stores vCPU-seconds, memory GiB-seconds, disk GB-seconds and egress in Cloudflare's three price regions. Costs shows them per env and per app in English and Arabic. They count in the budget after the allowance, in the spend-jump alerts per app, and in a new alert when a free allowance reaches 80%.
  - Prices, checked against Cloudflare's pricing page: $0.000020 per vCPU-second (375 vCPU-minutes included), $0.0000025 per GiB-second (25 GiB-hours), $0.00000007 per GB-second (200 GB-hours).
  - Egress: $0.025/GB in North America and Europe (1 TB included), $0.05/GB in Oceania, Korea and Taiwan (500 GB), and $0.04/GB everywhere else (500 GB).
- **Included allowances:** every Cloudflare line shows its monthly included amount, how much of it is used (for example, 441 GB of 1 TB for container egress), and the estimated bill beside list price. The page says plainly that the allowances belong to the whole account. Workers AI's 10,000 free Neurons are per day.
- **Every bill line:** a test rebuilds the 2026-12-01 bill line by line, and its total, to the cent.
- **The whole account:** with **Account › Billing › Read** on the token, each line also shows the whole account's usage and the other projects' share, plus what the account has been billed so far. That permission is optional, because it also exposes payment details. Without it, the page says so and nothing fails.
- **Token:** listing the container apps needs **Account › Containers › Read** on the read-only Cloudflare token. Without it, the collector now flags that permission by name, where it used to show $0.

## Accuracy (COSTS-ACCURACY)

Owner, 2026-12-06: "costs should have values total and daily, should say estimate when its estimate and say its full when its full, should know if we have a plan or not, show exact usage numbers again daily and monthly quotas, should correct estimates when actual data is available in cloudflare, should say when no access".

- **Every figure is labelled.** Each vendor and Cloudflare product has its month to date, today and every day of the month. Each figure carries one label:
  - **Final**: the provider's figure for a closed day.
  - **Measured**: the provider's figure so far.
  - **Estimate**: our own records at list price.
  - **No access**: nothing could be read, so the figure is unknown, not zero.
- **Workers AI** uses Cloudflare's measured Neurons where the collector read them, and keeps our estimate beside them ("estimate was X, measured Y").
  - Measured matches our records within about 3% (about 300K Neurons a day, mostly caption translation).
- **Plan.** The page knows whether the account is on Workers Paid: a super admin's setting first, then the collector's read, which needs Billing Read.
  - Without the plan there is no fee, and only R2 bills.
- **Allowances.** Usage is shown against each daily and monthly allowance.
- **No access notices** name the credential and the missing permission, for example "No access: Billing Read missing on the Cloudflare token". They link to that credential's card.
  - Days collected before the 2026-12-05 account move stay Measured.
- **Filter** by vendor or Cloudflare product, kept in the address (`?vendor=&product=`).
- **Related settings** come from the shared settings registry.
- **Projection without bursts.** The month-end projection leaves out a one-time burst and says why.
  - Example: the 2026-12-01 bulk import, about $104 of Containers in a day, had projected the month at $583.
  - The page says how many videos were imported that day.
- **Containers** are billed after the included egress, with the cost per upload and per hour of media.
- PRs:
  - [AlUmmahNow#2356](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2356): the collector (merged).
  - [AlUmmahNow#2364](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2364): the page (merged 2026-12-06; waits for a production release).
- Linear [AUN-1](https://linear.app/hamzalabs/issue/AUN-1/aun-cost-cost-monitoring-dashboard-and-alerts).

## Admin dashboard

**Costs tabs (2026-12-09).** Overview, Cloudflare, Trend and drivers, Fixed costs, **Alerts** and **Connections**.
- Alerts (`/costs/alerts`) shows each admin's own alert emails. Super admins also see the budget and thresholds.
- Connections (`/costs/connections`) is for super admins only; the tab is hidden from other admins. It shows the collector's keys first, then the vendor and Cloudflare rates.
- The old "Alerts and connections" tab (`/costs/settings`) redirects to the new tabs. [AlUmmahNow#2450](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2450).

Admins with Costs access can see month-to-date spend, the monthly budget, the month-end forecast, the three largest cost lines and billed meters at or above 70% of their included allowance. The card uses the Costs overview data. It uses whole-account allowance usage when available and links to Costs or Costs › Cloudflare.

Budget, projected spend, allowance and spike alerts appear in the [admin notifications inbox](../guides/admin-notifications.md), alongside their existing presence on Errors. Staff can opt into grouped hourly email. [Implementation PR](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2309)

## Goal

Admin cost/usage dashboard with register-based alerts, built from the CloudFlareCostMonitor work, so platform spend can be monitored.

## Stories

| Story | What | Status / acceptance notes |
|---|---|---|
| P0 | Verify data sources, read-only token, CF notifications | Open #268; the read-only token is set in Costs → Connections (its own tab since 2026-12-09) and tested there ([#1400](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1400)); CF notifications not set up |
| P1 | Collector worker, costs D1, minimal overview | Done — both audits agree: AlUmmahNow#974, #976 (merged): collector and Operations page; AlUmmahNow#1400 (merged): queue-backed collector and Costs page; AlUmmahNow#974; AlUmmahNow#976; AlUmmahNow#1400 |
| P2 | Alert engine | Done — both audits agree: AlUmmahNow#1400 (merged): budget, spike, forecast and digest alerts; AlUmmahNow#1400 |
| P3 | Full dashboard | Done — both audits agree: AlUmmahNow#1400 (merged): Costs budget, forecast, products, environments, trends and movers; AlUmmahNow#1400 |
| P4 | Resend cost, invoice reconciliation | Resend cost by plan from the emails sent ([AlUmmahNow#1400](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1400), merged). Invoice reconciliation: every Cloudflare line against the invoice, plus fixed costs ([AlUmmahNow#1729](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1729), merged; [AlUmmahNow#272](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/272)). Containers per env and app, included allowances and the whole account's usage are building in [AlUmmahNow#2228](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2228) |

## Decisions and constraints

- [O1](decisions.md#o1-cost-conscious-design): Cost-conscious design (decided)
- [O24](decisions.md#o24-cost-dashboard-per-channel-cost-later-opt-in-alerts): Cost dashboard; per-channel cost later; opt-in alerts (decided)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Uploads and channel creation are invite-only through admin-assigned creator tiers until subscriptions exist ([O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- PR [AlUmmahNow#266](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/266)
- PR [AlUmmahNow#1400](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1400) (COST-1)
- PR [AlUmmahNow#1729](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1729) (COST-GAPS, merged 2026-11-28)
- PR [AlUmmahNow#2228](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2228) (COST-CONTAINERS, building)
- PR [AlUmmahNow#2356](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2356) (COSTS-ACCURACY collector, merged 2026-12-06)
- PR [AlUmmahNow#2364](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2364) (COSTS-ACCURACY page, merged 2026-12-06)
- Linear [AUN-1](https://linear.app/hamzalabs/issue/AUN-1/aun-cost-cost-monitoring-dashboard-and-alerts)
- Issue [AlUmmahNow#268](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/268)
- Issue [AlUmmahNow#269](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/269)
- Issue [AlUmmahNow#270](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/270)
- Issue [AlUmmahNow#271](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/271)
- Issue [AlUmmahNow#272](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/272)

### Reconciled 2026-11-21

- **AUN-COST / Collector worker, costs D1, minimal overview (AUN-3): Done** — both audits agree: AlUmmahNow#974, #976 (merged): collector and Operations page; AlUmmahNow#1400 (merged): queued collector and Costs page; AlUmmahNow#974; AlUmmahNow#976; AlUmmahNow#1400
- **AUN-COST / Alert engine (AUN-4): Done** — both audits agree: AlUmmahNow#1400 (merged): budget, spike, forecast and digest alerts; AlUmmahNow#1400
- **AUN-COST / Full dashboard (AUN-5): Done** — both audits agree: AlUmmahNow#1400 (merged): Costs budget, forecast, products, environments, trends and movers; AlUmmahNow#1400
## Open questions

- None recorded in the sources.

## Sources

- [docs/cost-monitoring/README.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/56811623fceb866a556aabaef1bb6bc8bf6a1362/docs/cost-monitoring/README.md)
- [AlUmmahNow#266](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/266)
