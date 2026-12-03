[← Epics](README.md) · [Decisions](decisions.md#al-analytics-lake-plan) · [Home](../README.md)

# Analytics lake: every view in R2, exact totals rebuilt hourly

| | |
|---|---|
| **ID** | `AUN-ANALYTICS-LAKE` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **shadow** (no backfill, AL-D3): L1 ingest ([AlUmmahNow#2280](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2280)) and L2 hourly rebuild ([AlUmmahNow#2281](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2281)) merged 2026-12-03 (US Eastern). **The 14-day shadow run starts 2026-12-03 (US Eastern)**, when main deploys them, and ends no earlier than 2026-12-17. That date is QA's: stage and production each count their 14 days from the first release that carries #2281 to them. L3 Studio reads ([AlUmmahNow#2283](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2283)) are built and held for owner screenshots, switched on only after the 14-day clean run. L4 (Popular/Trending reads) start once the rebuild has run in shadow and matches the counters. |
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
  events/v1/dt=YYYY-MM-DD/hr=HH/<ms>-<uuid>.ndjson.gz     raw batch files (arrival hour; 5-day backstop)
  compact/v1/day=YYYY-MM-DD/shard=N/<hour>-<hash>-<n>.ndjson.gz   events by day and event-id shard, no viewer key, never overwritten
  viewers/v1/day=YYYY-MM-DD/shard=N/<hour>-<hash>-<n>.ndjson.gz   ranked viewer pairs by day and viewer-key shard (deleted when the day is final)
  quarantine/v1/<raw key>.json                             diagnostics of rejected lines, no values (30 days)
  corrupt/v1/<key>.<etag>.json                             markers of files that can't be decoded: key, etag, size, error class
  keys/viewer/<YYYY-MM-DD>                                 the day's viewer key (at most 72 h)
  state/v1/run=<ms>/…                                       a run's shard checkpoints (kept until it cannot resume; 1 day at most)
  meta/v1/started                                          when the lake began
                               │
api-videos cron "47 * * * *" ──► admin job analytics.lake-rebuild (Jobs page)
                               │ compact → count per day and shard → publish 5 days (new generation, one switch) → reconcile the final day
                               ▼
notifications D1: lake_totals · lake_viewer_days (by generation) · lake_days (each day's active generation)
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

Every step does bounded work and holds bounded memory (a Worker has 128 MB).

1. **Compact.** Raw files of closed arrival hours, oldest first, at most 300 files and 30,000 events per step, are split by event day into 32 shards.
   - Events are sharded by `event_id` only (`compact/v1/`). Every copy of an event therefore lands in one shard, including a copy redelivered after its viewer key expired, which carries no viewer key.
   - **The event parts hold no viewer key.** Each ranked view writes a `{ video_id, viewer_key }` pair to the viewer shard of its key, under its own prefix (`viewers/v1/`). A viewer's pairs share a shard, so per-shard distinct counts add up. A repeated pair changes nothing, so a ranked copy always counts its viewer.
   - A part is named after a hash of the raw files actually read, and is written create-only. Overlapping or interrupted steps can therefore leave duplicate events, which the count drops by `event_id`, but they never overwrite or lose a part.
   - **Unreadable lines are never dropped silently.** Before a raw file with unreadable lines is deleted, a diagnostic is written create-only: `quarantine/v1/<raw key>.json`, kept 30 days. For each rejected line (up to 200) it holds only the line's number, its length, the error (`not-json`, `not-an-object`, `invalid-event`) and, for a JSON object, each top-level field's value type and length. A field is named only when its name is in the lake schema (`LAKE_EVENT_FIELDS`); any other field, whose name could itself be an email or an id, is given by its position and type only. **No value and no unknown name is kept, at any depth**, so a viewer key nested anywhere never reaches quarantine.
   - **A file that can't be decoded** (a corrupt or truncated gzip) is **never deleted**. It gets a create-only marker, `corrupt/v1/<key>.<etag>.json` (key, etag, size and error class, no content), and every run skips any file whose current etag has a marker. Its events are lost and reported.
     - A new version of the file (a new etag) is not skipped: it is read like any other.
     - Marked raw files stay at the front of the list, so compaction keeps a cursor across its steps: every raw key up to it is compacted, gone or marked. A page of only marked files moves the cursor on, and the run keeps listing until it reaches an open hour, so no number of marked files hides a healthy batch behind them. Markers are loaded one page per list; a file past what that page covers is checked by its exact marker (one HEAD). Each run starts again at the front.
     - The same applies to a compact part. Some of its lines may already be counted when it fails, so its shard is counted again without it (this recount does not count towards the "keeps changing" limit: the marker is progress).
     - Lifecycle rules remove the file: raw files and viewer pairs, which hold viewer hashes, after 5 days; compact parts after 395 days. Markers sit outside `quarantine/` so they are never removed before the file they mark.
     - Corrupt handling leaves a file in place, but the viewer-pair purge of a final day still deletes its whole `viewers/v1/day=D/` prefix, marked corrupt pair files included: no viewer hash outlives D+4.
     - **The 5-day rule on `events/` applies to every raw file, not only corrupt ones: a rebuild stalled for more than 5 days loses the raw files it has not compacted, and their events never reach the lake totals.** The failed-run item (`analytics-lake-rebuild`) has been open on the Errors page for those 5 days by then. Accepted 2026-12-03 to keep the viewer-hash limit.
     - Why never delete: R2 has no conditional delete, so a delete could remove a newer version written under the same key.
     - A file is corrupt only when **every byte of it was read** (its R2 size) and it still fails to decode. A body that ends early is a short read, and an R2 read error is not corruption either: the step fails, the queue retries it, and nothing is marked. After a decoder error the rest of the body is read to tell the two apart, but only up to its size plus 64 KB and for 5 seconds; past that it is a short read and retried.
   - **The Errors page hears of each run that found something.** A run that found new unreadable lines sends one plain, unversioned report to `analytics-lake-rejected`, with that run's counts (lines, files) and the quarantine prefix. A run that newly marked files sends one to `analytics-lake-corrupt` the same way. The item's occurrences count runs, not lines; a redelivered report only adds a run.
     - Unreadable or unknown-schema lines found while counting compacted files are reported once, by the run that makes their day final.
   - The raw files are deleted once their parts and diagnostics exist.
2. **Count.** One day shard at a time: its event parts, then its viewer pairs. Each `event_id` is counted once.
   - Each step has a budget: 100 list calls, 200 part reads, 200,000 lines and 64 MB of text. Parts are streamed, never held whole, and a step that runs out inside a part stops at a line and the next step goes on from there.
   - Progress (seen ids, viewer pairs, sums) is checkpointed in R2 as segments of 20,000 entries, with an index written last. The checkpoint records the etag and size of the part it stopped inside. If, on resume, that part is gone or is another version, the shard is counted again from its first part, so a count never mixes two versions of a part.
   - A finished shard is written as sorted segments of 2,000 rows, with a fingerprint of its rows.
   - A shard may hold at most 150,000 entries (distinct events, viewer pairs and totals together); above that the run fails loudly (see [§5](#5-scale-triggers)). At that cap the worst case uses about 32 MB; a test runs it under a capped heap.
   - A day whose viewer counts are already final (its pairs are deleted) is counted without them, and keeps its counts.
3. **Publish.** For today and the four days before, each day is published as a new **generation**.
   - **Write.** The shards' sorted segments are merged in key order, 5,000 rows per step, into `lake_totals` and `lake_viewer_days` under the run's generation (its snapshot time). A day whose fingerprint has not changed is not written again.
   - **Switch.** One upsert of the day's `lake_days` row points `gen` (and `viewers_gen`) at the new generation. It applies only over an older run's row (`checked_at`), so a run never replaces a newer one. Once a day's viewer counts are final, `viewers_gen` never changes again, checked against the stored row inside the upsert. A newer run may have started counting before an older one finalized the day and deleted its pairs, so it saw none or only some of them; its viewer counts are never published.
   - **Readers** join `lake_days` and read only the active generation, in one statement. They therefore see a whole run's totals or the previous run's, never a mix.
   - **Reclaim.** Generations that can no longer become active are deleted in pages of 2,000 rows: those older than the active one, those no newer than the day's `checked_at` (the switch is fenced on it, e.g. viewer counts kept out because the day's were final), and any a dead run left (over 3 hours old).
   - Late events count for 72 hours after their day. The oldest of the five days is then **final**: its viewer counts are final too, and its viewer pairs are deleted from R2 in the same run.
   - Every read, write and delete uses a primary-key or index range. Nothing scans a table; a test checks the query plans.
4. **Retention.** Days past their keep period are deleted in bounded pages.
5. **Reconcile** (the final day, once the lake covers all of it). Both directions, in key-ordered pages:
   - every total of the active generation is looked up in `analytics_daily` by primary key;
   - every counters total in scope that the lake lacks is found through a partial index (`idx_analytics_daily_day_totals`, migration 0025).

   The comparison is tied to the generation it started on. `lake_days.gen` is checked before and after each step's pages. If the day switched meanwhile, the comparison is abandoned: the newer run gives the verdict.

   The verdict is written to `lake_days.reconcile`, guarded on that same generation. Only once that write has landed does a mismatch open an Errors page item (`analytics-lake-reconcile:<day>`); the next clean run resolves it.
6. **Errors page calls are awaited and versioned.** Each report and resolve carries the run's snapshot time as its version, and the store ignores any update older than the one it holds (admin-api migration 0062). A versioned resolve also leaves its version in `error_action_versions`, whether or not it found an open item (the item may be missing or already resolved). The report's upsert checks that watermark in the same statement, so a delayed older report can't reopen an item a newer resolve closed. Queue retries can therefore not reopen or close an item out of order. Watermarks are pruned with the error data (30 days).
7. **Checkpoints stay** until the run can no longer resume. If the job runner fails to record a success, the redelivered last step still finds them. Later runs delete checkpoints that are over 3 hours old, and a 1-day lifecycle rule removes any left over.

| Table (notifications D1, migration 0025) | Holds | Kept |
|---|---|---|
| `lake_totals (day, gen, entity_type, entity_id, metric, value)` | `views` and `watch_time` per video and channel; `visits` for the videos site; `clicks` for short links | 35 days |
| `lake_viewer_days (day, gen, video_id, viewers)` | distinct qualified viewers per video and day (the Popular and Trending input) | 91 days |
| `lake_days (day, final, events, duplicates, bad_lines, objects, gen, fingerprint, viewers_gen, viewers_fingerprint, viewers_final, checked_at, reconcile)` | each day's active generations, what the last rebuild read (`checked_at` fences the switch) and how the final day compared | 91 days |

The cron never queues a run while another is active, and skips a run when the last one succeeded less than 50 minutes ago. A run that fails after its retries raises one Errors page item (`analytics-lake-rebuild`), however many runs fail, and the next good run resolves it.

### L3 Studio totals switch to the hourly numbers (next)

- Built in [AlUmmahNow#2283](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2283). It is held for owner screenshots.
- **The switch:** the api-videos var `ANALYTICS_SOURCE`, either `counters` (the default, used when the var is unset) or `lake`.
- **With `lake`:** Studio's channel and video analytics take views and watch time from `lake_totals` for each day that `lake_days` lists as published, reading only that day's active generation (one statement, through `idx_lake_totals_entity`).
  - Today, and any day the lake has not covered, keep the live counters, so a chosen range never has gaps.
  - If reading the lake fails, Studio falls back to the counters and a warning is logged.
- **API field:** both responses carry `totalsUpdatedAt`. It is the newest `lake_days.checked_at` that was used (when the lake last checked those days), or `null` when the numbers are all live counters.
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
- **Where a viewer hash can be, and for how long** (owner decision 2026-12-03: no viewer hash persists beyond the 3-day window):

  | Place | Holds the hash | Gone |
  |---|---|---|
  | raw batch files (`events/v1/`) | yes | compacted and deleted within about an hour of their arrival hour; a file that can't be decoded (marked, never read again) or one a stalled rebuild left is removed by a 5-day lifecycle rule |
  | compacted events (`compact/v1/`) | no | 395 days (no hash to keep) |
  | viewer pairs (`viewers/v1/day=D/`) | yes, unlinkable from D+3 (the key is deleted) | until D+4: deleted by the first run after D+4 00:00 UTC, once D's viewer counts are final; a 5-day lifecycle rule is the backstop |
  | quarantine diagnostics (`quarantine/v1/`) | no (no values are kept, only field names, types and lengths) | 30 days |
  | run checkpoints (`state/v1/`) | yes, for the days being counted | deleted by a later run after 3 hours; a 1-day lifecycle rule is the backstop |
  | D1 (`lake_viewer_days`) | no, counts only | 91 days |

  Why the pairs may outlive the key (accepted 2026-12-03): views of day D arrive until D+3, so D's distinct viewers can only be counted at D+4, once all of them are in. From D+3 the key that made those hashes is deleted, and a hash whose key is gone can no longer be linked back to anyone, even by us. So the pairs live until D+4, with the 5-day lifecycle rule as the backstop.
- **What remains:** the events hold video, channel, coarse traffic source, referrer host, surface, device class, country and campaign, the same fields the counters keep today.
- **No IP literals.** A referrer host or embed origin that is an IP address (IPv6, or IPv4 in any spelling: dotted, hex `0x7f.0.0.1`, octal `0177.0.0.1`, short `127.1`, a single integer) is recorded as `unknown`.
  - A campaign is dropped only when a URL parser reads it as an IP address. So `2026`, `0x` and `127.1` are dropped, while `v1.2`, `launch.2` and `spring-sale.v2` are kept.
- **Deletion.** No personal data means there is nothing to erase per user. The bucket expires after 395 days.

## 4. Cost (unit prices; Cloudflare list prices, 2026-12)

| Piece | What it uses | Unit price |
|---|---|---|
| Raw batch files | 1 R2 Class A write per queue batch (batches of up to 10 messages) | Class A: $4.50 per million |
| Compaction | 1 read per raw file; 1 write per hour, day and shard that has events; 1 batched delete per step | Class A for the writes, Class B ($0.36 per million) for the reads; deletes are free |
| Count | each day shard's event and viewer parts read once per run (5 days × 32 shards); per day shard 2 lists and 1 index write, plus 1 write per 2,000 result rows; more when a shard spans steps | Class B for the reads, Class A for the writes and lists |
| Viewer-pair purge | 1 list and 1 batched delete per 1,000 pair files of the final day, once a day | Class A for the lists |
| Storage | gzip NDJSON, about 40–60 B per event | $0.015 per GB-month; no egress fees |
| D1 writes | a changed day's rows, written once into the new generation, then the old generation's rows deleted; unchanged days write only their `lake_days` row | $1.00 per million rows written |
| D1 reads | primary-key ranges of 5 days; the final day's reconcile (its totals in both tables) | $0.001 per million rows read |
| Workers | 1 cron run an hour plus its job steps on the admin-jobs queue | within the Workers plan |

No Pipelines, Data Catalog or R2 SQL is used (see [AL-D2](decisions.md#al-analytics-lake-plan)). Each of them could replace a piece later without changing the file layout.

## 5. Scale triggers

| Signal | Action |
|---|---|
| A day shard holds more than 150,000 entries (the job fails and says so) | Raise `LAKE_SHARDS` (64…): each step stays bounded |
| Compaction falls behind (raw files of closed hours pile up) | Compact on its own 10-minute cron |
| Raw files per hour exceed about 3,000 | Raise the analytics queue's batch size to 100 (AN-2 in the 2026-11-24 design), cutting writes 10× |
| One hour of one day shard exceeds 20,000 events | Already handled: compaction splits it into parts of 20,000 |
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
