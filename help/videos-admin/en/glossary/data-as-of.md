---
id: term.dataAsOf
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.costs.dataAsOf]
title: "Data as of"
summary: "When the cost figures were last collected. A green dot means the hourly collection is working."
see_also: [term.stale, job.costs.collector, costs.overview]
---

## What it looks like {#looks}

`[Data as of …](badge:success)` at the top of every Costs tab, with the time of the last collection that worked.

## What it means {#means}

The figures on the page are as of that time. The [cost collector](../runbooks/cost-collector.md) runs every hour, so the time is normally less than an hour or two old.

## How it changes {#changes}

Each collection that works moves it forward. It turns [stale](stale.md) (amber) when the data is more than two hours old or later collections were refused. **No data collected yet** shows before the first collection.

## Where you see it {#where}

- The header of [Costs](../costs/overview.md).

## Easily confused with {#confused}

- [Stale](stale.md): the same pill when the collector is falling behind.
