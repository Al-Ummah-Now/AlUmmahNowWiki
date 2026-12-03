[← Epics](README.md) · [Decisions](decisions.md#al-analytics-lake-plan) · [Home](../README.md)

# Analytics lake: every view in R2, exact totals rebuilt hourly

| | |
|---|---|
| **ID** | `AUN-ANALYTICS-LAKE` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **building**: L1 ingest ([AlUmmahNow#2280](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2280)) and L2 hourly rebuild ([AlUmmahNow#2281](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2281)) in review. L3 (Studio reads) and L4 (Popular/Trending reads) start once the rebuild has run in shadow and matches the counters. |
| **Last updated** | 2026-12-03 |
| **Parent** | [AUN-D1-SCALING](AUN-D1-SCALING-d1-capacity-and-scaling.md) (it replaces D1-3b) |
| **Design** | `research/design-analytics-2026-11-24.md` (the 2026-11-24 analytics design) |

> Owner (Lawh, `admin-discovery` page, decision `analytics-plan-1909`, 2026-12-03): **"Lake plan, and merge #1909 now."**
> - Every view goes to low-cost file storage, and exact totals are rebuilt every hour.
> - Public view counts stay live. Studio totals refresh hourly.
> - [AlUmmahNow#1909](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1909) (D1-3a, closed days become daily viewer counts) carries Popular until the lake takes over.
> - Safety valve: if the lake is not live by 20,000 MAU, ship the D1 fix (D1-3b) instead.

## 1. Why

`analytics_daily` in the notifications D1 grows by one row per entity, day, metric and dimension. [AUN-D1-SCALING](AUN-D1-SCALING-d1-capacity-and-scaling.md#d1-3b-analytics-counters-90-day-hot-window-in-d1-exact-archive-in-r2) projected it at 13.2 GB at 100k MAU, past D1's 10 GB limit. D1-3b kept it small with a hot window and an outbox into R2, but that has many moving parts: five invariants and a fold that must never lose a late report.

The lake takes the other route. The raw events are kept once, in R2, and the totals are a pure function of those files, rebuilt every hour. A bug in the totals is fixed by fixing the code and letting the next run rebuild. Nothing has to be migrated or repaired by hand.

## 2. What runs

```
queue al-ummah-now-videos ──► processor
                               │ 1. write the batch's analytics events to R2 (one gzip NDJSON file)
                               │ 2. then the counters, inbox, search… as before
                               ▼
R2 al-ummah-now-analytics-lake[-qa|-stage]
  events/v1/dt=YYYY-MM-DD/hr=HH/<ms>-<uuid>.ndjson.gz     raw batch files (arrival hour)
  compact/v1/dt=YYYY-MM-DD/hr=HH/<first>-<n>.ndjson.gz     one file per closed hour
  keys/viewer/<YYYY-MM-DD>                                 the day's viewer key (deleted at D+3)
                               │
api-videos cron "47 * * * *" ──► admin job analytics.lake-rebuild (Jobs page)
                               │ compact closed hours → rebuild 5 days → reconcile
                               ▼
notifications D1: lake_totals · lake_viewer_days · lake_days
```

### L1 Ingest (processor, [#2280](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2280))

- **What is written.** Every message the counters count becomes a flat lake event: tracked views, watch-time reports (capped at 60 s, like the counters), retention reports, site visits and short-link clicks (`apps/processor/src/lake/events.ts`). The mapping applies the same validation as the D1 counters, so the lake never holds a field the counters ignore.
- **One file per queue batch,** written **before** the batch is processed. The file is gzip NDJSON with a Hive-style arrival path, so Cloudflare Pipelines or R2 SQL can read the same layout later.
- **Exactly once at rebuild time.** Each event carries `event_id`: the queue message id, or `<id>:<index>` for the visit and short-link batches. A redelivered message writes its events again, and the rebuild counts each `event_id` once.
- **When R2 fails.** The batch's analytics messages are retried (60 s, then 300 s) and the rest of the batch is processed. On the third attempt the messages go through to the counters anyway, and an Errors page item (`analytics-lake-write`) says the lake is missing events. Because the write comes first, a held message has had no side effects yet.
- **Unbound.** Without the `ANALYTICS_LAKE` binding everything passes through unchanged.
- **The bucket** is created by `scripts/release/ensure-resources.ts` (QA in `deploy.yml`, stage and production in `release.yml`) with a 395-day expiry rule.

### L2 Hourly rebuild (api-videos, [#2281](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2281))

The admin job `analytics.lake-rebuild` (`apps/api-videos/src/lib/analytics/lake-rebuild.ts`) is queued by the hourly cron. It runs in resumable steps on the admin-jobs queue, so a long run never hits a Worker limit. Every run shows on the admin **Jobs** page with its state, attempts, log and Retry.

1. **Compact.** Each closed arrival hour's raw files become one `compact/` file, and the raw files are deleted. A step reads at most 300 files and resumes where it stopped.
2. **Rebuild.** It reads the compacted hours that can hold events for today and the four days before, and replaces those days' rows. Late events count for 72 hours after their day. The oldest of the five days is then **final** and never changes again.
   - It writes only the rows whose value changed (bulk upsert and delete through `json_each`).
   - It reads each day's rows by its primary-key prefix. Nothing scans a table.
3. **Reconcile.** For every final day the lake fully covers, each total is compared with the same key in `analytics_daily`. The result goes in `lake_days.reconcile`. A mismatch opens an Errors page item (`analytics-lake-reconcile:<day>`), and the next clean run resolves it.

| Table (notifications D1, migration 0025) | Holds | Kept |
|---|---|---|
| `lake_totals (day, entity_type, entity_id, metric, value)` | `views` and `watch_time` per video and channel; `visits` for the videos site; `clicks` for short links | 35 days |
| `lake_viewer_days (day, video_id, viewers)` | distinct qualified viewers per video and day (the Popular and Trending input) | 91 days |
| `lake_days (day, final, events, duplicates, bad_lines, objects, rebuilt_at, reconcile)` | what each rebuild read and how it compared | one row a day, kept |

The job never runs twice at once, and the cron skips a run when the last one succeeded less than 50 minutes ago. If one run would have to read more than 600 files, it fails loudly (see [§5](#5-scale-triggers)).

### L3 Studio totals switch to the hourly numbers (next)

- Studio's totals (views, watch time) read `lake_totals` behind a server setting, `ANALYTICS_SOURCE=lake|counters`. The default stays `counters`.
- **Cut-over:** after 14 consecutive final days with no reconcile mismatches. Studio then shows "Updated <time>" from `lake_days.rebuilt_at`. That label is a visual change, so it is held for owner screenshots.
- **Public view counts stay live:** the watch page and cards keep reading the view counter (`CounterBatch`), as decided.

### L4 Popular and Trending read the lake (after L3 is proven)

- The ranking job reads `lake_viewer_days` instead of `discovery_viewer_days`.
- #1909's daily rollup stays as the fallback until the two give the same rails for 14 days.

## 3. Privacy

- **Never in the lake:** a user id, IP address, user agent or session id.
- **Viewer key.** A view that qualifies for ranking carries only `viewer_key`: an HMAC-SHA256 of the viewer with that UTC day's random key (`keys/viewer/<day>`, 32 random bytes).
  - The key is deleted three days after its day (hourly purge in the processor). After that the hash can no longer be linked back to anyone, even by us.
  - Distinct viewers are counted per video and day only, never across days.
- **What remains:** the events hold video, channel, coarse traffic source, referrer host, surface, device class, country and campaign, the same fields the counters keep today.
- **Deletion.** No personal data means there is nothing to erase per user. The bucket expires after 395 days.

## 4. Cost (unit prices; Cloudflare list prices, 2026-12)

| Piece | What it uses | Unit price |
|---|---|---|
| Raw batch files | 1 R2 Class A write per queue batch (batches of up to 10 messages) | Class A: $4.50 per million |
| Compaction | 1 list + 1 read per raw file, 1 write per hour, 1 batched delete per step | Class B: $0.36 per million; deletes are free |
| Rebuild reads | about 5 × 24 compacted files read per hour | Class B |
| Storage | gzip NDJSON, about 40–60 B per event | $0.015 per GB-month; no egress fees |
| D1 writes | changed rows only (the open days) | $1.00 per million rows written |
| D1 reads | primary-key ranges of 5 days | $0.001 per million rows read |
| Workers | 1 cron run an hour plus its job steps on the admin-jobs queue | within the Workers plan |

No Pipelines, Data Catalog or R2 SQL is used (see [AL-D2](decisions.md#al-analytics-lake-plan)). Each of them could replace a piece later without changing the file layout.

## 5. Scale triggers

| Signal | Action |
|---|---|
| A rebuild needs more than 600 files (the job fails and says so) | Compact on its own 10-minute cron, or write compacted parts per day |
| Raw files per hour exceed about 3,000 | Raise the analytics queue's batch size to 100 (AN-2 in the 2026-11-24 design), cutting writes 10× |
| One compacted hour exceeds 50,000 events | Already handled: compaction splits it into parts of 50,000 |
| `lake_totals` reads are slow for big channels | Add a per-channel monthly rollup |

## 6. Backfill: proposal only (needs the owner's yes)

The lake starts empty on each environment. Totals before the first lake day stay in `analytics_daily`, and the reconcile only checks days the lake fully covers (`lake_days.reconcile.covered`).

**Proposal.** One-off admin job `analytics.lake-backfill`:
- It reads the archived queue messages in `al-ummah-now-messages` for the last 35 days, by day prefix, in resumable steps.
- It writes them as lake files under `events/v1/` with their original message ids, so the next rebuild counts each event once.
- It runs on QA first, then stage, then production, each only after the owner says yes. Nothing is backfilled on stage or production until then.

**Cost:** one Class B read per archived message and one Class A write per 1,000 events. Not started.

## 7. Stories

| ID | Story | State |
|---|---|---|
| L1 | Ingest every counted event to R2 (queue retry and DLQ, Errors page item) | in review, [#2280](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2280) |
| L2 | Hourly compaction, rebuild and reconcile as an admin job | in review, [#2281](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2281) |
| L3 | Studio totals from `lake_totals` behind `ANALYTICS_SOURCE`, "Updated" label | next; held for owner screenshots |
| L4 | Popular and Trending read `lake_viewer_days`; #1909 stays as the fallback | after L3 |
| L5 | Backfill job | proposal; needs the owner's yes |
