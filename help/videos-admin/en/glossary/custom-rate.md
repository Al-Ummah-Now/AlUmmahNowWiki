---
id: term.customRate
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
badges: [badge.costs.rateChanged]
title: "Changed rate"
summary: "A rate whose price in use differs from the built-in one, because a super admin set a price of their own or scheduled a change."
see_also: [term.estimate, term.listPrice, costs.connections]
---

## What it looks like {#looks}

`[Changed](badge:success)` beside a rate on **Vendor and Cloudflare rates**, with its **Built-in price**, the price **In use today** and **Your price (USD)**.

## What it means {#means}

Every cost estimate on Costs and on Media › Delivery uses the price in use. A changed rate changes all of them, for the days it applies to.

## How it changes {#changes}

A super admin types a price and presses **Save rates**, or schedules a change from a date. **Reset to built-in** clears your price.

## Where you see it {#where}

- [Connections](../costs/connections.md#rates), under **Vendor and Cloudflare rates**.

## Easily confused with {#confused}

- [Estimate](estimate.md): a cost made from these rates. Changing a rate changes estimates, not the providers' own figures.
