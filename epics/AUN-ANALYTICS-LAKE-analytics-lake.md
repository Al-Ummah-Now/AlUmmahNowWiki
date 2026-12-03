[← Epics](README.md) · [Decisions](decisions.md#al-analytics-lake-plan) · [Home](../README.md)

# Analytics lake: every view in R2, exact totals rebuilt hourly

| | |
|---|---|
| **ID** | `AUN-ANALYTICS-LAKE` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **building** (no backfill, AL-D3): L1 ingest ([AlUmmahNow#2280](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2280)) and L2 hourly rebuild ([AlUmmahNow#2281](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2281)) in review; L3 Studio reads ([AlUmmahNow#2283](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2283)) built and held for owner screenshots, switched on only after the 14-day clean run. L4 (Popular/Trending reads) start once the rebuild has run in shadow and matches the counters. |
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
  compact/v1/day=YYYY-MM-DD/shard=N/<hour>-<hash>-<n>.ndjson.gz     events by day and event-id shard, never overwritten
  compact/v1/day=YYYY-MM-DD/viewers=N/<hour>-<hash>-<n>.ndjson.gz   ranked viewer pairs by day and viewer-key shard
  quarantine/v1/<raw key>                                  raw files with unreadable lines (30 days)
  keys/viewer/<YYYY-MM-DD>                                 the day's viewer key (at most 72 h)
  state/v1/run=<ms>/…                                       a run's shard checkpoints (kept until it cannot resume)
  meta/v1/started                                          when the lake began
                               │
api-videos cron "47 * * * *" ──► admin job analytics.lake-rebuild (Jobs page)
                               │ compact → count per day and shard → publish 5 days (fenced) → reconcile the final day
                               ▼
notifications D1: lake_totals · lake_viewer_days · lake_days · lake_stage (a run's staged changes)
```

### L1 Ingest (processor, [#2280](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2280))

- **What is written.** Every message the counters count becomes a flat lake event: tracked views, watch-time reports (capped at 60 s, like the counters), retention reports, site visits and short-link clicks (`apps/processor/src/lake/events.ts`). The mapping applies the same validation as the D1 counters, so the lake never holds a field the counters ignore.
- **Same envelope check.** A message that fails the processor's envelope check (`lib/envelope.ts`) is dead-lettered without being counted, so the lake skips it too.
- **One file per queue batch,** written **before** the batch is processed. The file is gzip NDJSON with a Hive-style arrival path, so Cloudflare Pipelines or R2 SQL can read the same layout later.
- **Exactly once at rebuild time.** Each event carries `event_id`: the queue message id, or `<id>:<index>` for the visit and short-link batches. A redelivered message writes its events again, and the rebuild counts each `event_id` once.
- **When R2 fails.** The batch's analytics messages are retried (60 s, then 300 s) and the rest of the batch is processed. On the third attempt the messages go through to the counters anyway, and an Errors page item (`analytics-lake-write`) says the lake is missing events. Because the write comes first, a held message has had no side effects yet.
- **Unbound.** Without the `ANALYTICS_LAKE` binding everything passes through unchanged.
- **The bucket** is created by `scripts/release/ensure-resources.ts` (QA in `deploy.yml`, stage and production in `release.yml`) with a 395-day expiry rule.

### L2 Hourly rebuild (api-videos, [#2281](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2281))

The admin job `analytics.lake-rebuild` (`apps/api-videos/src/lib/analytics/lake-rebuild.ts`) is queued by the hourly cron. It runs in resumable steps on the admin-jobs queue, so a long run never hits a Worker limit. Every run shows on the admin **Jobs** page with its state, attempts, log and Retry.

A run works on one snapshot (`now`, fixed at its first delivery). If that snapshot is more than 2 hours old, for example after a late Retry, the run starts over from a fresh one.

1. **Compact.** Raw files of closed arrival hours, oldest first and at most 300 per step, are split by event day into 8 shards of `compact/` parts.
   - Events are sharded by `event_id` only. Every copy of an event therefore lands in one shard, including a copy redelivered after its viewer key expired, which carries no viewer key.
   - Each ranked view also writes a `{ video_id, viewer_key }` pair to the viewer shard of its key (`viewers=N/`). A viewer's pairs share a shard, so per-shard distinct counts add up. A repeated pair changes nothing, so a ranked copy always counts its viewer.
   - A part is named after a hash of the raw files actually read, and is written create-only. Overlapping or interrupted steps can therefore leave duplicate events, which the count drops by `event_id`, but they never overwrite or lose a part.
   - **Unreadable lines are never dropped silently.** The run summary counts them, the raw file is copied to `quarantine/v1/` (kept 30 days), and an Errors page item (`analytics-lake-rejected`) is raised. Unreadable or unknown-schema lines found while counting raise the same item.
   - The raw files are deleted once their parts exist.
2. **Count.** One day shard at a time: its event parts, then its viewer pairs. Each `event_id` is counted once.
   - Each step has a budget: 40 list calls, 200 part reads and 200,000 decoded lines. Unreadable and unknown-schema lines count against the line budget too.
   - A shard that does not fit one step carries on in the next: a partial checkpoint in R2 holds its seen ids, viewer pairs and sums. A finished shard's result is saved in R2 (`state/`).
   - A shard holding over 600,000 distinct events and viewer pairs fails loudly (see [§5](#5-scale-triggers)).
3. **Publish.** For today and the four days before, the shards are summed and the day is published in two parts.
   - **Stage.** The published rows and the run's rows are read in key order in pages of 1,000, and only the differences are written to `lake_stage`. Each step does at most 5 pages.
   - **Switch.** One D1 batch then applies the staged rows and the day's `lake_days` row and deletes the staged rows. Readers therefore see the old run or the new one, never a mix.
   - The switch applies only while `lake_days.rebuilt_at` is still what it was when staging began. A run therefore never publishes over a newer run, and a publish by another run in between makes it stage the day again.
   - Late events count for 72 hours after their day. The oldest of the five days is then **final**.
   - Each day is read, staged and written by its primary-key prefix. Nothing scans a table.
4. **Reconcile** (the final day, once the lake covers all of it). Both directions, in key-ordered pages:
   - every lake total is looked up in `analytics_daily` by primary key;
   - every counters total in scope that the lake lacks is found through a partial index (`idx_analytics_daily_day_totals`, migration 0025).

   The comparison is tied to the publication it started on. `lake_days.rebuilt_at` is checked before and after each step's pages. If the day was published again meanwhile, the comparison is abandoned: the newer run gives the verdict.

   The verdict is written to `lake_days.reconcile`, guarded on that same publication. Only once that write has landed does a mismatch open an Errors page item (`analytics-lake-reconcile:<day>`); the next clean run resolves it.
5. **Checkpoints stay** until the run can no longer resume. If the job runner fails to record a success, the redelivered last step still finds them. Later runs delete checkpoints that are over 3 hours old, and a 1-day lifecycle rule removes any left over.

| Table (notifications D1, migration 0025) | Holds | Kept |
|---|---|---|
| `lake_totals (day, entity_type, entity_id, metric, value)` | `views` and `watch_time` per video and channel; `visits` for the videos site; `clicks` for short links | 35 days |
| `lake_viewer_days (day, video_id, viewers)` | distinct qualified viewers per video and day (the Popular and Trending input) | 91 days |
| `lake_days (day, final, events, duplicates, bad_lines, objects, rebuilt_at, reconcile)` | what each rebuild read and how it compared (`rebuilt_at` is the publish fence) | 35 days |

The cron never queues a run while another is active, and skips a run when the last one succeeded less than 50 minutes ago. A run that fails after its retries raises one Errors page item (`analytics-lake-rebuild`), however many runs fail, and the next good run resolves it.

### L3 Studio totals switch to the hourly numbers (next)

- Built in [AlUmmahNow#2283](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2283). It is held for owner screenshots.
- **The switch:** the api-videos var `ANALYTICS_SOURCE`, either `counters` (the default, used when the var is unset) or `lake`.
- **With `lake`:** Studio's channel and video analytics take views and watch time from `lake_totals` for each day that `lake_days` lists as published.
  - Today, and any day the lake has not covered, keep the live counters, so a chosen range never has gaps.
  - If reading the lake fails, Studio falls back to the counters and a warning is logged.
- **API field:** both responses carry `totalsUpdatedAt`. It is the newest `lake_days.rebuilt_at` that was used, or `null` when the numbers are all live counters.
- **What Studio shows:** when `totalsUpdatedAt` is set, a line under the analytics header reads "Views and watch time updated <time>" (Arabic «آخر تحديث للمشاهدات ووقت المشاهدة: …»).
- **Cut-over:** set `ANALYTICS_SOURCE=lake` once there have been 14 consecutive final days with no reconcile mismatches (confirmed 2026-12-03).
- **Public view counts stay live:** the watch page and cards keep reading the view counter (`CounterBatch`), as decided.

### L4 Popular and Trending read the lake (after L3 is proven)

- The ranking job reads `lake_viewer_days` instead of `discovery_viewer_days`.
- #1909's daily rollup stays as the fallback until the two give the same rails for 14 days.

## 3. Privacy

- **Never in the lake:** a user id, IP address, user agent or session id.
- **Viewer key.** A view that qualifies for ranking carries only `viewer_key`: an HMAC-SHA256 of the viewer with that UTC day's random key (`keys/viewer/<day>`, 32 random bytes).
  - Day D's key is used until D+3 00:00 UTC and deleted by the first hourly purge after that, so it exists for at most 72 hours plus one purge interval. After that the hash can no longer be linked back to anyone, even by us.
  - A key is never created after its deadline. The deadline is checked on the live clock before the write and again after R2 returns, and a key whose write crossed it is deleted. A batch stamped just before midnight, or a purge in between, therefore cannot give a day a second key. Cached keys stop being used at the deadline too.
  - A failed purge opens an Errors page item (`analytics-lake-key-purge`). A 3-day lifecycle rule on `keys/viewer/` is the backstop.
  - A qualifying view that arrives after its day's key window is kept without a key: it still counts as a view, but not as a ranked viewer.
  - Distinct viewers are counted per video and day only, never across days.
- **What remains:** the events hold video, channel, coarse traffic source, referrer host, surface, device class, country and campaign, the same fields the counters keep today.
- **No IP literals.** A referrer host, embed origin or campaign that is an IP address (IPv6, or IPv4 in any spelling: dotted, hex `0x7f.0.0.1`, octal `0177.0.0.1`, short `127.1`, a single integer) is dropped, or recorded as `unknown`. One predicate covers all three, so a campaign that ends in a number (`2026`, `v1.2`) is dropped as well.
- **Deletion.** No personal data means there is nothing to erase per user. The bucket expires after 395 days.

## 4. Cost (unit prices; Cloudflare list prices, 2026-12)

| Piece | What it uses | Unit price |
|---|---|---|
| Raw batch files | 1 R2 Class A write per queue batch (batches of up to 10 messages) | Class A: $4.50 per million |
| Compaction | 1 read per raw file; 1 write per hour, day and shard that has events; 1 batched delete per step | Class A for the writes, Class B ($0.36 per million) for the reads; deletes are free |
| Count | each day shard's event and viewer parts read once per run (5 days × 8 shards); about 40 small checkpoint writes per run, more when a shard spans steps | Class B for the reads, Class A for the writes and lists |
| Storage | gzip NDJSON, about 40–60 B per event | $0.015 per GB-month; no egress fees |
| D1 writes | changed rows only (the open days), each written twice: staged, then switched in (plus the staged row's delete) | $1.00 per million rows written |
| D1 reads | primary-key ranges of 5 days; the final day's reconcile (its totals in both tables) | $0.001 per million rows read |
| Workers | 1 cron run an hour plus its job steps on the admin-jobs queue | within the Workers plan |

No Pipelines, Data Catalog or R2 SQL is used (see [AL-D2](decisions.md#al-analytics-lake-plan)). Each of them could replace a piece later without changing the file layout.

## 5. Scale triggers

| Signal | Action |
|---|---|
| A day shard holds more than 600,000 events (the job fails and says so) | Raise `LAKE_SHARDS` (16, 32…): each step stays bounded |
| Compaction falls behind (raw files of closed hours pile up) | Compact on its own 10-minute cron |
| Raw files per hour exceed about 3,000 | Raise the analytics queue's batch size to 100 (AN-2 in the 2026-11-24 design), cutting writes 10× |
| One hour of one day shard exceeds 50,000 events | Already handled: compaction splits it into parts of 50,000 |
| `lake_totals` reads are slow for big channels | Add a per-channel monthly rollup |

## 6. No backfill ([AL-D3](decisions.md#al-analytics-lake-plan))

The lake starts empty on each environment, on the day it goes live. Nothing is backfilled on stage or production: production has one real user and gets no data backfills.
- Totals before the first lake day stay in `analytics_daily`.
- The reconcile only checks days the lake fully covers (`lake_days.reconcile.covered`).
- The 14-day clean-run gate in L3 and L4 counts only those days.

## 7. Stories

| ID | Story | State |
|---|---|---|
| L1 | Ingest every counted event to R2 (queue retry and DLQ, Errors page item) | in review, [#2280](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2280) |
| L2 | Hourly compaction, rebuild and reconcile as an admin job | in review, [#2281](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2281) |
| L3 | Studio totals from `lake_totals` behind `ANALYTICS_SOURCE`, "Updated" label | [#2283](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2283), held for owner screenshots |
| L4 | Popular and Trending read `lake_viewer_days`; #1909 stays as the fallback | after L3 |
