---
id: term.stale
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.costs.stale]
title: "Stale data"
summary: "The cost figures are more than two hours old, or Cloudflare refused the collections after them. The collector may be failing."
see_also: [term.dataAsOf, job.costs.collector, costs.connections]
---

## What it looks like {#looks}

`[Data as of …: more than two hours old](badge:warning)` or `[Cloudflare figures as of …: later collections were refused](badge:warning)` at the top of Costs. Operations says "Data is more than two hours old: the collector may be failing."

## What it means {#means}

The page still shows the last figures it has, but they stop at that time. Anything after it is missing, not zero.

## How it changes {#changes}

The next collection that works turns it back to [Data as of](data-as-of.md) (green). The [cost collector runbook](../runbooks/cost-collector.md#fix) says how to get there.

## Where you see it {#where}

- The header of [Costs](../costs/overview.md).
- The Operations page.

## Easily confused with {#confused}

- [No access](no-access.md): one line could not be read; stale means the whole page stopped updating.
