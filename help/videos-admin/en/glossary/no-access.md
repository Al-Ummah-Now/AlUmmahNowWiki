---
id: term.noAccess
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.costs.noAccess]
title: "No access"
summary: "Nothing could be read for this line, so its cost is unknown, not zero. A key is missing, invalid, for another account, or lacks a permission."
see_also: [term.estimate, term.connectionStatus, costs.connections, costs.overview, job.costs.collector]
---

## What it looks like {#looks}

`[No access](badge:danger)` beside a line of **Costs: every vendor**. A note names the key and the reason, such as "No access: Cloudflare token, none is set" or "No access: Billing Read missing on the Cloudflare token", the days that could not be read, and the fix.

## What it means {#means}

The provider refused or could not be asked. The line counts as unknown: it is left out of the totals rather than counted as zero, so the month reads low until it is fixed.

## How it changes {#changes}

A super admin fixes the key or its permission on [Connections](../costs/connections.md#connections). The next collection reads the line again.

## Where you see it {#where}

- [Costs: Overview](../costs/overview.md#ledger), in **Costs: every vendor**.
- [Connections](../costs/connections.md#connections): the key's [status](connection-status.md).

## Easily confused with {#confused}

- A zero cost: a line that was read and cost nothing.
- [Estimate](estimate.md): our own count, used when the provider's figure is not read but we can count the usage ourselves.
