---
id: term.billed
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: "Billed"
summary: "What Cloudflare charges: usage after the account's included usage, in whole units. The Budget card counts Cloudflare as billed."
references:
  - { id: cf-workers-pricing, provider: cloudflare, title: "Workers pricing", url: "https://developers.cloudflare.com/workers/platform/pricing/", why: "The included usage that billed figures leave out." }
see_also: [term.listPrice, costs.cloudflare, costs.overview]
---

## What it looks like {#looks}

No badge. Labels say it: **Billed so far**, **Billed by month end**, **Cloudflare (billed)**, or a **Billed** column.

## What it means {#means}

Cloudflare includes some usage with the account each month[^cf-workers-pricing]. Billed is what is left after that, priced and rounded as Cloudflare bills it. The included usage belongs to the whole account, so other projects on it use it up too.

## How it changes {#changes}

It grows as the month's usage passes the included amounts. Early in the month it can stay near zero while the list price grows.

## Where you see it {#where}

- The [Budget](../costs/overview.md#budget) card.
- The [Cloudflare tab](../costs/cloudflare.md#breakdown).

## Easily confused with {#confused}

- [List price](list-price.md): every unit priced, nothing included.
