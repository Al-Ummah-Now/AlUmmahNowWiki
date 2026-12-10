---
id: costs.connections
kind: page
area: operations
route: /costs/connections
roles: [super_admin]
order: 6
title: "Costs: Connections"
short: Connections
summary: "For super admins: the keys the cost collector reads Cloudflare, Bunny and Resend with, its jobs with Run now and their progress, and the prices every cost estimate uses."
tips:
  costs.connections.connections: { anchor: connections, kind: card, text: "The keys the collector reads costs with. Each is tested when saved, stored encrypted and never shown again: only its last four characters, who set it and when." }
  costs.collection.runNow: { anchor: run-now, kind: setting, text: "Queues this collector job at once, as its schedule runs it. A second press while it runs shows the same run." }
  costs.collection.progress: { anchor: job-progress, kind: progress, text: "What a job someone started is doing: queued, reading its days (done of total), then done, skipped or failed with the reason. It updates by itself." }
  costs.connections.rates: { anchor: rates, kind: card, text: "The prices every cost estimate uses, built in or set by a super admin, now or from a given day." }
references:
  - { id: cf-token-permissions, provider: cloudflare, title: "API token permissions", url: "https://developers.cloudflare.com/fundamentals/api/reference/permissions/", why: "The read permissions the Cloudflare token needs." }
  - { id: cf-graphql, provider: cloudflare, title: "GraphQL Analytics API", url: "https://developers.cloudflare.com/analytics/graphql-api/", why: "What Account Analytics Read lets the collector read." }
  - { id: cf-r2-pricing, provider: cloudflare, title: "R2 pricing", url: "https://developers.cloudflare.com/r2/pricing/", why: "The R2 prices among the rates." }
  - { id: cf-workers-pricing, provider: cloudflare, title: "Workers pricing", url: "https://developers.cloudflare.com/workers/platform/pricing/", why: "The Workers Paid plan fee among the rates." }
  - { id: bunny-stream-pricing, provider: bunny, title: "Bunny Stream pricing", url: "https://bunny.net/pricing/stream/", why: "The Bunny storage and delivery prices among the rates." }
  - { id: resend-pricing, provider: resend, title: "Resend pricing", url: "https://resend.com/pricing", why: "What the Resend key lets the collector count." }
screenshots:
  - { id: costs-connections, route: "/costs/connections#connections", anchor: connections, focus: costs.connections.connections, caption: "Costs, the Connections tab" }
  - { id: costs-connections-jobs, route: /costs/connections, anchor: collector-jobs, focus: costs.collection.runNow, caption: "Collector jobs, with Run now" }
  - { id: costs-connections-rates, route: /costs/connections, anchor: rates, focus: costs.connections.rates, caption: "Vendor and Cloudflare rates" }
see_also: [costs.overview, costs.cloudflare, job.costs.collector, job.costs.daily, term.connectionStatus, term.customRate, term.noAccess, term.runNow]
---

Connections is where a super admin sets up what the [cost collector](../runbooks/cost-collector.md) needs: first the keys it reads costs with, then its jobs, which can be run at once, then the prices every estimate uses. Only super admins see this tab; a link to it takes anyone else to their first Costs tab. Every change is in the audit log, without the key.

## Connections {#connections}

One card per provider. Each shows whether it is **Required** or **Optional**, its [status](../glossary/connection-status.md), who set the key and when, and the result of its last test.

| Provider | The key | Without it |
|---|---|---|
| Cloudflare (Required) | A read-only API token with **Account Analytics: Read**[^cf-graphql]. For full coverage also Workers Scripts, D1, Workers KV Storage, Workers R2 Storage, Queues and Containers: Read. The whole account's totals also need **Account > Billing > Read**[^cf-token-permissions]. | The collector uses the shared release token if there is one; otherwise every figure stays at zero. |
| Cloudflare (old account) | A read-only token of the Cloudflare account used before the move to the current one (Account Analytics and Containers: Read). | Days before the move stay estimates, marked as no access to the old account. |
| Bunny | The account API key, which reads billing. | Bunny is estimated from delivery[^bunny-stream-pricing]. |
| Resend | A full-access API key, which counts the emails sent. A sending-only key cannot. | Resend shows no cost[^resend-pricing]. |

To set a key, paste it into **New key** and press **Save and test**. It is tested at once, then the field is cleared: the key is never shown again. A key is 20 to 400 characters with no spaces, and a Resend key starts with `re_`. **Test again** repeats the test with the stored key. **Remove** asks first; the collector then stops reading that provider until a new key is set.

The test result says what the key can read: for Cloudflare, whether analytics and every listing are readable, and **Cannot list** names any listing the token lacks. A key that works but misses some listings is a warning, not a pass.

A Cloudflare token that is saved, or passes **Test again**, also reads again the days it was missing for: their progress shows on its card. While the token is set, its card also has **Read again now**, the same button as on the [Overview](overview.md#read-again).

## Collector jobs {#collector-jobs}

The collector's eight jobs, each with what it reads and its own schedule: **Hourly collection**, **Daily rollup**, **Containers (transcoding)**, **Bunny**, **Resend**, **Cloudflare account usage**, **Workers AI** and **Cloudflare plans**. The [cost collector](../runbooks/cost-collector.md) and [daily close](../runbooks/cost-daily-close.md) runbooks say what each one does.

### Run now {#run-now}

**Run now** queues the job at once, as its schedule runs it. Day jobs run for the day that just closed; Bunny and the plans for today. A second press while it runs shows the same run instead of starting another. It only reads and writes the cost figures again, so the result is the same as the scheduled run's. Only super admins see it, and every press is in the audit log. See [Run now](../glossary/run-now.md).

### Job progress {#job-progress}

Under each job, one line says what its latest run started from Costs is doing: queued, reading its days (done of total), then done, skipped or failed with the reason. Runs started in the last day show here: by **Run now**, by **Read again now**, or by saving or testing a token. Scheduled runs do not. The line updates by itself every few seconds, and the figures on the page refresh when the run ends. A run that ended with days it still could not read says how many, in amber, instead of done.

A failed run is tried again by itself up to 6 times before it says failed. A run that still fails opens an item on the [Errors page](../errors.md#needs-action) with **Run again**.

## Vendor and Cloudflare rates {#rates}

Every cost estimate on Costs and on Media › Delivery uses these prices: Cloudflare R2 and storage, Cloudflare compute and containers, Cloudflare Workers AI and media, and Bunny and video delivery[^cf-r2-pricing][^cf-workers-pricing][^bunny-stream-pricing].

Each rate shows its **Built-in price**, the price **In use today**, and **Your price (USD)**. A rate whose price in use differs from the built-in one carries a [Changed](../glossary/custom-rate.md) badge. **Reset to built-in** clears your price.

**Scheduled rate changes** lists price changes by date. A change applies from the start of its day (UTC) until a later one. Changes the vendor announced ahead are built in; a price of your own always wins over them. **Schedule a change** adds one: the date, the rate, the new price and an optional note, then **Add change**. **Save rates** keeps everything; every estimate uses the new prices from then on. The card says who last changed the rates and when.

## When something fails {#when-fails}

1. **Cloudflare did not accept the token** or **The token is not active**: create a new read-only token in the Cloudflare dashboard and save it here.
2. **The token works but cannot read Account Analytics**: add that permission to the token in Cloudflare, then **Test again**.
3. **Can't be read — set it again**: the stored key can no longer be read. Paste the key again and save.
4. **Could not reach the provider** or a provider that did not answer properly: try **Test again** later.
5. After fixing a key, the next hourly collection picks it up, or press **Run now** under [Collector jobs](#run-now). The [cost collector runbook](../runbooks/cost-collector.md#fix) has the full steps.
