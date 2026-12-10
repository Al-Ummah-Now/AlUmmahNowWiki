---
id: errors.page
kind: page
area: operations
route: /errors
roles: [admin, super_admin]
order: 8
title: Errors
summary: "What went wrong across the videos apps, grouped by cause, and what needs an admin. All errors lists the groups; Needs action lists the failures that wait for a retry or a decision."
tips:
  errors.page.allErrors: { anchor: all-errors, kind: card, text: "Every error group: one row per kind of error, with its status, a 14-day trend, how often it happened and to how many users." }
  errors.page.needsAction: { anchor: needs-action, kind: card, text: "The failures that wait for an admin, one row per cause. Retry all or Dismiss all acts on every item of that cause at once." }
  errors.page.groupPage: { anchor: group-page, kind: card, text: "One error group: its facts, its status and who owns it, its needs-action items, a 48-hour timeline, releases, stack trace and samples." }
  errors.page.retry: { anchor: retry, kind: card, text: "Runs the failed work again for this item, such as a job or a cost collection. The item closes when it works, and stays open with the new result when it does not." }
screenshots:
  - { id: errors-all, route: /errors, caption: "Errors, the All errors tab" }
  - { id: errors-needs-action, route: "/errors?tab=needs-action", anchor: needs-action, focus: errors.page.needsAction, caption: "Errors, the Needs action tab" }
see_also: [operations.jobs, task.jobs.retry, job.costs.collector, job.costs.daily, job.help.sync, term.needsAction, term.itemOpen, term.itemRetrying, term.resolved, term.itemDismissed, term.groupNew, term.groupAcknowledged, term.groupIgnored, term.quiet, term.testGroup, term.colours]
---

The Errors page collects what went wrong across the videos apps: the site, the admin, the services behind them and the scheduled jobs. Errors of the same kind are grouped, so one row stands for every time it happened. Some failures also need an admin to do something, such as a [job](operations/jobs.md) that ran out of tries or a cost collection that failed; these are **needs-action items**.

Admins and super admins can read the Errors page and act on it. Errors about child safety are listed only for super admins. The page refreshes by itself.

## All errors {#all-errors}

One row per error group. Each row shows:

- **Error**: the message, the app and environment it came from, and chips such as [Quiet](glossary/quiet.md) or [Test](glossary/test-group.md). **N open items** in red means the group has [needs-action items](glossary/needs-action.md).
- **Last 14 days**: how often it happened each day.
- **Status**: [New](glossary/group-new.md), [Acknowledged](glossary/group-acknowledged.md), [Resolved](glossary/resolved.md) or [Ignored](glossary/group-ignored.md).
- **Events** and **Users**: how often it happened and to how many users.
- **First / last seen** and **Release**.

The filters narrow the list by app, environment, release, status, origin and dates, and sort it by last seen, occurrences or users affected. **Search** takes words from the message, or a reference such as `ERR-…` that a user was shown: a reference opens its group at once.

The count on the tab is the new groups with an event in the last 7 days. Quiet groups are listed but not counted.

## Needs action {#needs-action}

This tab lists **causes**: each row is one failure, however many things it hit. A row shows the reason, how many items it affected, how many are retrying now, and the latest retry. **Show what it affected** lists the items; **Open the group** opens the [group page](#group-page). The count on the tab is the number of causes, not items.

- **Retry all** runs every item of the cause again that you may retry. They show [Retrying](glossary/item-retrying.md) until each one finishes; results show here as they come.
- **Dismiss all** closes every item of the cause without running it again: [Dismissed](glossary/item-dismissed.md).

Below the causes, the tab also lists other work that waits for an admin, such as uploads that failed, processing checks that kept failing, admin jobs that failed and account deletions that did not finish. Most of these lists link to the page where the work is fixed.

## The group page {#group-page}

Opening a row opens its group:

- **Facts**: culprit, route, app, environment, occurrences, users affected, first and last seen, first and last release.
- **Manage**: **Acknowledge**, **Resolve**, **Ignore** or **Reopen** the group, **Assign to me**, and **Add note**. Notes are seen by admins only. Resolving a group resolves its open items; ignoring it dismisses them.
- **Needs action**: the group's items, each with its source, attempts, last result and [status](glossary/item-open.md), and its **Retry** and **Dismiss** buttons.
- **Occurrences in the last 48 hours**, **Releases**, **Stack trace**, **Sample events** (kept for the [Errors window](platform-settings.md#retention-errors), 7 to 90 days, 30 by default) and **Activity**: who changed what, and when.

A resolved group comes back as **New** when the error happens again in a newer release. An item that fails again opens itself and its group again.

## Retry {#retry}

**Retry** on an item runs the failed work again: the job, the cost collection, the email or whatever the item stands for. Some items name the button after what it does, such as **Run again** on a cost job or **Retry job** on an admin job. If it works, the item is [resolved](glossary/resolved.md); if not, it stays [open](glossary/item-open.md) with the new result. **Dismiss** closes the item without running it.

A Retry shows only when you may do that work yourself. The runbooks say what each scheduled job's Retry does: [cost collector](runbooks/cost-collector.md#run-by-hand), [daily cost close](runbooks/cost-daily-close.md#run-by-hand) and [help sync](runbooks/help-sync.md#run-by-hand).

## When something fails {#when-fails}

1. If the page does not load, try again in a moment. If only one section fails, it says so and the rest still shows.
2. If a Retry fails again, read **Last result** on the item and fix the cause first: a missing key, a service that was down, an item that was deleted.
3. If many items share one cause, fix the cause once, then use **Retry all** on the Needs action tab.
4. If an item is no longer worth running, **Dismiss** it. It opens again only if the work fails again.
5. If a Retry stays on **Retrying** for hours, the run did not report back. It returns to **Open** by itself, and you can retry it again.
