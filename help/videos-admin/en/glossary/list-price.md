---
id: term.listPrice
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "List price"
summary: "Every unit of usage priced at the provider's published price, before the account's included usage. The breakdowns, the trend and the drivers show Cloudflare at list price."
references:
  - { id: cf-workers-pricing, provider: cloudflare, title: "Workers pricing", url: "https://developers.cloudflare.com/workers/platform/pricing/", why: "Cloudflare's published prices and included usage." }
see_also: [term.billed, term.estimate, costs.cloudflare, costs.trend]
---

## What it looks like {#looks}

No badge. Labels say it: **At list price**, **This month at list price**, a **List price** column, or a note under a card.

## What it means {#means}

Each request, gigabyte or second is priced as if nothing were free[^cf-workers-pricing]. This makes resources and environments easy to compare, but the totals are higher than what Cloudflare bills.

## How it changes {#changes}

It follows the [rates](../costs/connections.md#rates) on Connections. A super admin who changes a rate changes every figure at list price.

## Where you see it {#where}

- [By product](../costs/overview.md#by-product) and [By environment](../costs/overview.md#by-environment) on the Overview.
- [Trend and drivers](../costs/trend.md).
- The [Cloudflare tab](../costs/cloudflare.md#breakdown), beside the billed figure.

## Easily confused with {#confused}

- [Billed](billed.md): what Cloudflare charges after the included usage. The Budget counts billed, not list price.
