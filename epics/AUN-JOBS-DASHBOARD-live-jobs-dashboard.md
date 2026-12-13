[← Epics](README.md) · [AI Shorts suggestions](AUN-SHORTS-SUGGEST-ai-shorts-suggestions.md) · [Cost monitoring](AUN-COST-cost-monitoring.md)

# Live jobs dashboard

| | |
|---|---|
| **ID** | `AUN-JOBS-DASHBOARD` |
| **Status** | In progress: built in three open pull requests, not merged. Both switches are off by default. |
| **Apps** | Videos admin |
| **Owning repos** | AlUmmahNow |
| **Design** | [AlUmmahNow#2522](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2522) (approved, closed in favour of the pull requests below) |
| **Last updated** | 2026-12-13 |

Operations → Jobs (`/operations/jobs`) in the videos admin shows every background job of the platform in one live list. Before this, the page listed admin jobs only, and the other families were on pages of their own or had none.

## What an admin sees

- **Totals**: throughput, failure rate and oldest wait, plus spend since midnight in the admin's time zone.
- **Pipelines**: running, queued, failed, dead-lettered, oldest wait and spend today for each of the 16 families: transcoding, captions and translation, Shorts, audio tracks, imports, publishing, moderation, email, duplicates, social posting, release notes, app releases, the cost collector, status checks, admin jobs, and events and indexing.
- **Jobs**: newest first, with four filters: pipeline, state, channel and period. The filters and the open job are in the address, so a link can be shared. Links to the earlier page still open the right list.
- **A job**: why it stopped, the current attempt's log, older attempts behind **Previous attempts**, its cost so far, **Export JSON**, and Retry or Cancel where allowed.

Transcoding, Caption jobs and Shorts jobs keep their own pages, and a job links to its own.

Updates arrive over the admin websocket as hints that hold an ID and a revision, never a title, reason or log. The page then reads the API with the admin's own permissions. When the connection drops, it polls and says that updates are paused.

## Owner decisions

Made on 2026-12-13:

1. Job logs and exports are kept for **30 days** after the job finishes. They are erased sooner when a deletion request requires it.
2. **Retry all failed** works on **one pipeline at a time** in the first release. It is disabled until a pipeline is chosen, and the confirmation shows the count and the pipeline.

## How it works

Triggers on each job table write every change to an outbox in the same transaction, so a job cannot change without being recorded. admin-api reads the outboxes through the queue `al-ummah-now-jobs` and keeps a projection of jobs, attempts, log lines and counts. A read runs about two seconds after a change, and a check every five minutes catches anything missed. Work with no job table, such as dubs and scheduled publishes, sends its changes as events.

Raw error text, email addresses, webhook addresses, tokens and the URLs of agent pulls are never copied. Child safety work is left out of lists and totals for everyone but super admins.

Retry and Cancel are permission-checked, audited and safe to repeat. They run as queued jobs that call the same retry or cancel as the job's own page. One that gives up appears on the Errors page with its own **Retry**.

The full description is in `docs/admin/JOBS-DASHBOARD.md` in AlUmmahNow.

## Rollout

1. Turn on **Live jobs dashboard** (`jobsDashboard`) on the Features page. The page is read-only. It starts with jobs that change after the migration.
2. Turn on **Retry and Cancel on the jobs dashboard** (`jobsDashboardActions`, super admins).
3. Turn on actions for one pipeline at a time, in the dashboard's action settings.

While the first switch is off, the page shows the earlier list of admin jobs, which is what the [admin help page](../help/videos-admin/en/operations/jobs.md) describes. That help page needs an update when the switch is turned on for good.

## Cost

Each job change adds about 13 D1 row writes, against the 25 the design allowed. At the design's planning figure of 400,000 changes a month, the dashboard would cost about $6.70 a month instead of $11.36. Both are estimates: the writes were measured on a local D1 with the real migrations, not on production traffic.

## Pull requests

| PR | What it adds | Status |
|---|---|---|
| [AlUmmahNow#2525](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2525) | Outboxes, projection, read API, live hints, 30-day retention | Open |
| [AlUmmahNow#2526](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2526) | Retry, Cancel and Retry all failed | Open, on top of #2525 |
| [AlUmmahNow#2527](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2527) | The page, in English and Arabic | Open, on top of #2526 |
