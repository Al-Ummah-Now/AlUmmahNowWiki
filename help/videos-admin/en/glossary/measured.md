---
id: term.measured
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.costs.measured]
title: "Measured"
summary: "The provider's own figure so far. It can still change until the day is closed and turns Final."
see_also: [term.final, term.estimate, job.costs.collector, job.costs.daily, costs.overview]
---

## What it looks like {#looks}

`[Measured](badge:neutral)` beside a line of **Costs: every vendor**, in the **Source** column. In the daily bars, a day that is not final yet is faded.

## What it means {#means}

The figure was read from the provider: Cloudflare's analytics, Bunny's billing or Resend's count of emails. The day is still open, so later readings can add to it.

## How it changes {#changes}

The [cost collector](../runbooks/cost-collector.md) updates it every hour. The [daily close](../runbooks/cost-daily-close.md) makes yesterday [Final](final.md). If the daily close fails, the day stays Measured.

## Where you see it {#where}

- [Costs: Overview](../costs/overview.md#ledger), in **Costs: every vendor** and its daily bars.

## Easily confused with {#confused}

- [Final](final.md): the same source, for a closed day; it will not change.
- [Estimate](estimate.md): our own count, not the provider's.
