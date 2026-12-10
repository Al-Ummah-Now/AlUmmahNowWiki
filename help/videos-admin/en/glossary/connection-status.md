---
id: term.connectionStatus
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.costs.keySet, badge.costs.keyUnset, badge.costs.keyUnreadable, badge.costs.required, badge.costs.optional]
title: "Connection status"
summary: "Whether a provider's key is stored on Connections: Set, Not set, or Can't be read. Required or Optional says whether costs need it."
see_also: [term.noAccess, costs.connections, job.costs.collector]
---

## What it looks like {#looks}

On each provider's card:

- `[Set](badge:success)`, followed by the key's last four characters.
- `[Not set](badge:warning)` for Cloudflare, which is required. For an optional provider, Not set is grey.
- `[Can't be read — set it again](badge:danger)`.
- `[Required](badge:neutral)` on Cloudflare, `[Optional](badge:neutral)` on the others.

When no Cloudflare token is stored but the shared release token is there, the card says "Not set here: the collector uses the shared release token".

## What it means {#means}

Keys are encrypted when saved and never shown again: only their last four characters, who set them and when. Can't be read means the stored key can no longer be read, so the collector cannot use it.

## How it changes {#changes}

A super admin pastes a key and presses **Save and test**, or **Remove**s it. **Test again** checks a stored key; the result shows under the status.

## Where you see it {#where}

- [Connections](../costs/connections.md#connections).

## Easily confused with {#confused}

- [No access](no-access.md): on the Overview, a line the collector could not read. A key can be Set and still lead to No access if it lacks a permission.
