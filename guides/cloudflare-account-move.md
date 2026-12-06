# Move Al Ummah Now to a dedicated Cloudflare account

The owner must approve the move and the maintenance window before any mutation. The source account is shared. Use GitHub Actions for every live operation, including production inventory. Complete the QA rehearsal in the dedicated account before beginning the real cutover.

## Inventory and decisions

1. Run the **Cloudflare account move** workflow with `step=inventory`, `env=qa` and `dry_run=false`. Repeat for stage and production. Review the redacted artifacts for D1 sizes, R2 storage and object counts, and dashboard-only resources. Check the discovery-issue classification and confirm differences between deployed and configured resources.
2. The read-only inventory found `alummahnow.app` on a Turnstile allowlist. It found no DNS records, Workers routes, or Worker custom domains for that zone. The DNS review's Page Rules inference and readable redirect rules confirm whether it is unused.
3. Confirm subscriptions and certificates for all six Registrar domains. Record Access policies, identity providers, Email Routing recipients, Transform Rules, account ruleset dependencies, SaaS validation, and DNS records managed by Workers or R2. Resolve dashboard-only resources explicitly before preparing the target.
4. Schedule one registrar window for `alummahnow.net`, `.org`, `.com`, `.dev`, `.link` and `.app`. DNS and routes are shared by QA, stage and production.

## Where the migration runs

Every step runs in the **Cloudflare account move** workflow on GitHub-hosted runners, in the `cloudflare-account-move` environment. There is no self-hosted runner. Private state (source snapshots, ID maps, the zone map, relay records and report, copy checkpoints, the cutover journal) lives in the private R2 bucket `al-ummah-now-cf-move-state` in the dedicated account. The first step creates it with the target token. Each job pulls the state under a lock (an object holding the run id and a 7-hour expiry), runs, and pushes changes and deletions back, also after a failure. The workflow's concurrency group already serialises runs. Personal data the steps never read (Email Routing recipients, Access policies) is sealed with the ops-report key before upload. Logs and artifacts carry names, IDs and counts only.

Credentials:

- `CF_MOVE_TARGET_ACCOUNT_ID` and `CF_MOVE_TARGET_API_TOKEN` (the owner's token for the dedicated account). It needs **Account API Tokens Edit** so runs can mint short-lived tokens, plus the resource permissions the steps use.
- Until the CI credential switch, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are the source. The first state write records the source account ID and the verified token ID. Later runs read the account from state. The relay refuses to deploy unless `CLOUDFLARE_ACCOUNT_ID` still equals the recorded source.
- The CI switch stores no token. retire, 30 days out, is the one step that needs a source token after the switch: set `CF_MOVE_SOURCE_API_TOKEN` as an environment secret on `cloudflare-account-move` (never repo-wide). If that token holds Account API Tokens Edit, retire works through a short-lived token minted from it with only the permissions it deletes with, revoked when the step ends. `CF_MOVE_SOURCE_ACCOUNT_ID` and `CF_MOVE_SOURCE_API_TOKEN` are otherwise optional overrides.
- R2 S3 keys are never configured. Cloudflare accepts an R2-capable API token as S3 credentials (key = token ID, secret = SHA-256 of the value). Each copy mints a 7-hour Workers R2 Storage Write token on the target and a Workers R2 Storage Read token on the source, derives the keys, and revokes both when the step ends. If the source token cannot mint, the keys are derived from it directly when it holds R2 read. `CF_MOVE_*_R2_*` secrets override.
- The internal API key used by the freeze (counter drain, Admin Errors DLQ report) is never copied. The step deploys a temporary proxy Worker in the source bound to the store entry (`internal-api-key-<env>`), allowlisted to those two endpoints, and deletes it when the step ends. `CF_MOVE_INTERNAL_API_KEY_<ENV>` overrides.

The four repos come from `actions/checkout` at main.

## Discovery issues

Dispatch `inventory` (no confirmation needed) for each environment. It saves the private snapshot and publishes a redacted summary with each discovery issue classified:

- Email Routing rule and catch-all reads resolve when the zone's Email Routing settings say not enabled and no MX points at `route*.mx.cloudflare.net`.
- Cloudflare-managed rulesets resolve automatically: their contents are not readable and their catalog IDs repeat in every zone. Overrides of them live in the zone entrypoints, which are read.
- Anything else in the permission-gated reads (Access apps, Page Rules) is resolved by a reviewed reason in the committed `scripts/cf-move/dns-review.json`.

Only `dns-prepare` and the cutover preflight need zero open issues. Other steps refuse only on blocking issues outside those reads.

## Prepare the dedicated account

Dispatch each step with `dry_run=true` first and read its plan.

1. `provision` for QA, stage and production (`APPLY provision <env>`). The ID map is published as an artifact. Commit the three maps to `scripts/cf-move/id-maps/`. The step applies the mandatory evidence retention lock.
2. `zones` with `env=prod` creates the six zones in the dedicated account as pending, with no records, and publishes `zone-map.json`. Commit it to `scripts/cf-move/id-maps/`. A pending zone does not affect the live zone in the source account.
3. `config-rewrite` runs locally from clean clones of the four repos at main: `pnpm cf-move config-rewrite --env prod --confirm "APPLY config-rewrite prod" --repos-dir <parent>`. It replaces every source account, zone, D1, KV, store and Turnstile ID in tracked files with its target ID, keeps formatting, fails if any source ID remains outside `scripts/cf-move/`, and opens four held draft PRs with the local `gh`. Leave them unmerged until the cutover.
4. Relay the Secrets Store. Cloudflare's API never returns stored values, and several of them are encryption keys for existing data, so the target copies must be byte-identical. The `secrets-relay` dry run pulls the state and prints the binding list: every name in the source store, including names no config references. Then dispatch `secrets-relay` with `APPLY secrets-relay <env>`:
   - The workflow generates a random digest key and bearer for the run and masks both.
   - The runner deploys `cf-move-relay-src-<run>` into the source account with `CLOUDFLARE_API_TOKEN`. It has one Secrets Store binding per name.
   - Before deploying, the runner mints a token in the target account with `CF_MOVE_TARGET_API_TOKEN`. It is account-owned, allows only Secrets Store writes and expires in 2 hours. The runner masks it, checks it with the verify call and reads its policies back. A broader token is revoked at once and the step fails. The relay never falls back to the migration token.
   - The relay Worker creates or updates each value in the target store, in batches of 20.
   - `cf-move-relay-dst-<run>` in the target account binds the copies. The step registers a workers.dev subdomain in the new account if it has none. Both Workers return HMAC-SHA256 digests keyed with the run's key, never values, and the runner compares them name by name.
   - Both Workers are deleted and the minted token is revoked when the step ends, including on failure. `secrets-relay/pending.json` in the state records the Worker names and token ID, never values, and the workflow's always() cleanup step uses it if the process died.

   The step writes `secrets-relay/report.json` to the state and publishes it as `cf-move-secrets-relay-<env>`: names, relay status, presence and match booleans, no values or digests. Any missing or mismatched name fails the step. A rerun writes only the names the last report did not verify.
5. Run `data-copy` (initial) for each environment. The step first asks Super Slurper to copy every non-empty bucket. The dedicated account refuses Slurper jobs (HTTP 403, and the required permission is undocumented), so in practice it copies on the runner, bucket by bucket: it lists both sides and streams only objects that are missing or a different size, byte for byte, keeping their stored headers. rclone is no longer used for the copy. Its PUT succeeds, but it then checks each upload with `HEAD …?versionId=…`; R2 has no object versioning and answers 501 Not Implemented. rclone treats every upload as failed and retried the same objects for two whole six-hour runs. It now runs once per initial pass as a `-vv --dump headers` probe on one object, so the log shows what R2 refuses. A bucket fails after 10 seconds with no listing page, streamed bytes or finished object, and at once on a 501 or another 4xx. The log names the bucket, a sample key and R2's code and message. Network errors, 429 and 5xx get two quick retries. Each bucket prints objects, bytes, seconds and GB/h when it finishes, and the run prints a total. Slurper progress per job prints every five minutes, and a Slurper job with no progress for 20 minutes fails the step. Every non-empty bucket is copied: none is a regenerable build cache (OpenNext assets ship with the Workers), and sourcemaps symbolicate errors from clients still on older builds. Verification compares every object. Where both sides carry a plain MD5 ETag (R2's ETag for a single-part object is the MD5 of its stored bytes), equal ETags and sizes verify it from the listings. Evidence buckets, multipart sources and any ETag difference stream SHA-256 on both sides. Progress prints every minute. QA's messages bucket alone holds about 1.56 million objects, and listing it takes about 16 minutes per side. In the initial pass the source is live, so objects written after the copy started are counted rather than failed; anything older that is missing or different fails. Nothing is ever deleted at the source. A run stopped at the six-hour job limit resumes where it left off.
6. Review DNS. The `dns-review` dry run writes the full review (record contents, rule descriptions and expressions) to `dns-review-report.md` in the private state bucket and prints a redacted one to the log: every record's id, type, name and proxied flag, its coverage (Worker route, Worker or R2 custom domain, host-specific redirect, transform, cache, config or origin rule), each entrypoint rule's action and the hostnames it matches, references to managed rulesets, and a Page Rules inference: proxied hostnames with none of those coverages. Write `scripts/cf-move/dns-review.json` (`skipRecords`, `skipRulesets`, `skipPageRules`, `allowPlaceholderRecords`, `resolutions`) and merge it through a PR. The steps read the review only from the repository, never from the state bucket. Then dispatch `dns-prepare --env prod`. It imports the reviewed records and entrypoint rules into the pending zones; Worker- and R2-generated hostnames are left for the destination services. Mail records (MX, SPF, DKIM, DMARC) are copied exactly and DNS-only.
7. Check D1 compatibility and destination space. Final import requires an empty destination. Every D1 database is copied, the search DB included: next to its FTS5 index it holds admin jobs, billing, creator tiers, channel access and the caption ledger. The runner reads every database row by row through the query API into an importable SQL file, imports it with `wrangler d1 execute --file`, and compares per-table counts (FTS shadow tables excluded). `wrangler d1 export` is not used for two reasons: it refuses databases with virtual tables (FTS exports with `sqlite3_cli_only` cannot be reimported), and it writes a long row as one statement, which the import refuses over 100 KB. The dump splits long rows into an insert plus appends, and carries `sqlite_sequence` so AUTOINCREMENT ids are never reused. A failed import names only known error codes (`SQLITE_*`, `D1_*`), because Wrangler's own text quotes row data. The D1 policy is read from the stored inventory, so re-run `step=inventory` for an environment after a policy change. `apps/api-videos/scripts/search-backfill.sh` still refreshes the index once the target video API is live. Restore derived feed and content snapshot KV from the application. Analytics Engine history stays in the source account.

## QA rehearsal

The rehearsal uses the QA environment of the real dedicated account. Dispatch `rehearsal` with `env=qa` and `APPLY rehearsal qa`. It first empties the target D1 and KV copies (a failed rehearsal can leave them partly filled) and checks the cutover bridge on a pair of throwaway probe queues: three messages, one delayed 30 s, must reach the target probe queue unchanged, and the probe queues, bridge Worker and token are removed afterwards (also by the cleanup step if the job dies). Then it freezes QA in the source (maintenance, crons, queue drain, DLQ report, error ingest sealed, delivery pause, counter flush), runs the final QA copy (R2, D1 and KV) into the target, verifies counts and checksums, then thaws QA in the source and empties the target D1 and KV copies so the cutover starts from empty destinations. It also reads the admin-job re-queue list from the copy and logs it, without sending anything (no target consumer runs yet, and a message left on a target queue would reach the real cutover's copy). It stops before routes and the registrar. The report (`rehearsal.json`) records each phase's time, the admin-jobs refill seen during the freeze and the re-queue count. If the job dies while QA is frozen, the workflow's always() cleanup step thaws QA from a marker in the state. Each rehearsal clears the D1 checkpoints left by the previous one, because the previous one emptied the target. The drain log names each queue that still holds messages. KV keys that expire during the copy are left to expire, and a value that reads as missing right after it was written is read again for about a minute. The target reset drops tables that reference others first, so a foreign key never blocks it, and a failed reset is logged even when an earlier failure is reported.

## Deployment hooks

The cutover's deployment hooks are commands in the committed, PR-reviewed `scripts/cf-move/hooks.json`; nothing read from the state bucket is ever executed. An entry is an array containing an executable and its arguments. Commands run from the AlUmmahNow checkout with a minimal environment (PATH, HOME and the variables the runner passes explicitly). They must either succeed idempotently or fail with a nonzero status. Record durable action IDs for any dispatched workflows, pinned PR heads, and production tags in the state bucket.

The committed `hooks.json` runs `scripts/cf-move/hooks.ts <hook>` for each hook (see the [tooling README](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/scripts/cf-move/README.md#deployment-hooks)). The held config PRs are pinned by number and by the head config-rewrite pushed in the committed `scripts/cf-move/id-maps/config-prs.json` (AlUmmahNow #2149, Auth #564, CMS #169, UI #167). Hooks read each with `gh pr view <n>` and reject a fork, another branch or another head. If a held PR is rebased, update the pin in a reviewed PR. The preflight also refuses a conflict, a failing check or a running release.

| Hook | Contract |
| --- | --- |
| `preflight` | Verify the target configuration, accounts, pending target zones, token scopes, evidence retention, search and data capacity, certificates, required secrets and held PRs. Quiesce conflicting deployment automation and verify preconditions for Registrar. |
| `merge-configs` | Merge the reviewed monorepo, CMS and UI config PRs at their approved heads. The runner handles Auth first. Control auto-deploy triggers so the release order and target account remain correct. |
| `qa-deploy-e2e`, `stage-deploy-e2e` | Deploy each repo to the target in dependency order, install per-Worker secrets, keep schedules and delivery controlled, and check the relevant E2E workflows. A failed gate stops later deployment. |
| `production-release` | Use the normal release tags for the pinned target configs and wait for the tag workflows. Respect stage gates and keep maintenance active. Verify the account selected by each release. |
| `reconcile-target-integrations` | Verify SaaS status and certificates, Access and email policies, R2 domains and notifications, Worker routes, Images, Workers AI, queues and consumers. Confirm third-party SaaS hostnames validate on the target. |
| `verify-live` | Verify target queues, routes, certificates and schedules. Run live smoke checks and record results. |
| `retire-r2-objects` | Delete objects only from the exact approved non-evidence source bucket given in `CF_MOVE_BUCKET`, with jurisdiction in `CF_MOVE_R2_JURISDICTION`. Verify the bucket is empty before the runner deletes it. |

Implement and exercise the commands above before the owner approves the window. The maintenance and counter endpoints are in [AlUmmahNow #2138](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2138), [Auth #561](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/561), [CMS #168](https://github.com/Al-Ummah-Now/AlUmmahNowCMS/pull/168), and [UI #166](https://github.com/Al-Ummah-Now/AlUmmahNowUI/pull/166). The cutover integration is in [AlUmmahNow #2139](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2139).

The runner sets `maintenance:write-freeze` in each source APP_CONFIG namespace and checks read and write probes on the two APIs, Auth, Profile, CMS, Sites and www. It probes the Tools import and tus path prefixes without creating an upload, compares live source schedules against the private inventory, and reads back schedule and queue state to confirm every scoped Worker has no crons and queue delivery stays paused. It lists the scoped comms Durable Objects, flushes through the existing video and post writers, and checks again for pending counts. The preflight command must account for outstanding upload authorizations, in-flight requests, external producers and other ingress. The application probes cannot prove that an already-issued direct storage URL has expired. Community posts and Profile keep serving reads while view counting and session refresh are paused. Case reads that require a persisted access audit return 503. Source ingress stays frozen after the move. The runner clears the target flag before release smoke and E2E, which need target writes.


Before the credential rotation checkpoint, bootstrap the intended Worker scripts in the target account without public routes. The runner verifies each target script exists before rotating its environment. After the final copy and credential flip it generates new `SESSION_SECRET` values for Auth, Sites and www and a new `BKND_JWT_SECRET` for CMS. Existing sessions end. It uses Auth’s `rotate-client-secret.ts` to update the copied Auth D1 hashes and consumers for `ADMIN_CLIENT_SECRET` and `AUTH_MODERATION_CLIENT_SECRET`, including Auth’s QA E2E admin secret. It generates new QA and stage `TEST_PROMOTE_SECRET` values and updates the matching Actions secrets in Auth and AlUmmahNow. Values stay in memory or travel through the command’s stdin. A failed rotation may generate a new value when retried, so keep the target quiesced until every consumer is updated.

Set `CF_MOVE_AUTH_CONFIG_PR` and `CF_MOVE_AUTH_CONFIG_HEAD` to the reviewed Auth config PR and its full head commit. After the registrar and credential checkpoints, the runner merges that PR and pauses while Auth’s existing stage-to-production push workflow runs. Resume from the same state directory once the release passes. The migration also needs a rehearsal of D1 import and export, R2 checksum throughput and the controlled deploy handoff across repos.

Configure `CF_MOVE_INTERNAL_API_KEY_QA`, `CF_MOVE_INTERNAL_API_KEY_STAGE` and `CF_MOVE_INTERNAL_API_KEY_PROD` for the Admin Errors and videos API calls. The runner reports pending DLQs through the existing Admin Errors endpoint and confirms each entry in the Reports database before pausing delivery. It runs the existing videos search and CMS feed scripts after deploy, enables www's existing snapshot cron if needed, then verifies that both locales' feed heads and CMS snapshots are present in the target KV namespaces.

To automate Actions credential rotation, an organization administrator must configure `CF_MOVE_GH_ORG_ADMIN_TOKEN` with organization Secrets write and Auth repository Secrets write. The normal workflow token is scoped to its repository. A classic PAT requires `admin:org` and requires `repo` for private repositories. A suitably installed GitHub App or fine-grained token can use Secrets write permissions. The runner inspects existing secret visibility, retains the selected repository allowlist, and passes values to `gh` via stdin. [GitHub Actions secrets API](https://docs.github.com/en/rest/actions/secrets)

If the owner needs to carry out the four credential operations manually, use the existing visibility for each organization secret. For a selected secret, supply its existing repo allowlist with `--repos`. These commands require an authenticated org administrator and the target values.

```bash
printf '%s' "$CF_MOVE_TARGET_ACCOUNT_ID" | gh secret set CLOUDFLARE_ACCOUNT_ID --org Al-Ummah-Now --visibility "$ACCOUNT_ID_VISIBILITY" "${ACCOUNT_ID_SCOPE[@]}"
printf '%s' "$CF_MOVE_TARGET_API_TOKEN" | gh secret set CLOUDFLARE_API_TOKEN --org Al-Ummah-Now --visibility "$API_TOKEN_VISIBILITY" "${API_TOKEN_SCOPE[@]}"
printf '%s' "$CF_MOVE_TARGET_ACCOUNT_ID" | gh secret set CLOUDFLARE_ACCOUNT_ID --repo Al-Ummah-Now/AlUmmahNowAuth
printf '%s' "$CF_MOVE_TARGET_API_TOKEN" | gh secret set CLOUDFLARE_API_TOKEN --repo Al-Ummah-Now/AlUmmahNowAuth
```

For overlap budgeting, sum the latest R2 bytes across the three inventories and divide by one billion. Four weeks at the R2 Standard rate costs about `GB × $0.015 × 2` for storage across both accounts, plus `$5` for the second Workers Paid plan. The incremental cost over the original account is about `GB × $0.015 + $5`. The estimate excludes free allowances, request charges and other usage. Report any unmeasured buckets separately. [Cloudflare pricing](https://developers.cloudflare.com/workers/platform/pricing/)

## Dashboard resources excluded from the move

- `al-ummah-now-auth-tail` was the Baselime tail Worker. Auth detached it from QA and production in commit `52049cd`, following stage. Exclude it from the move and include it in the reviewed retirement.
- `al-ummah-now-ui` is the original UI Worker name. The active release configs and domain routes use `al-ummah-now-www`. Exclude the legacy script and include it in the reviewed retirement.
- `al-ummah-og-probe` and `al-ummah-now-live-bench-qa` have no tracked deployments or bindings in the scanned histories. Exclude them from the move and verify ownership and use before retiring them with the old account.
- The production `videos` bucket has a public managed domain. The scanned tracked configs and history contain no concrete `r2.dev` reference for it. Leave the target managed domain off. The updated inventory includes the public hostname for checking any dashboard-only consumers.

## Cutover bridge: no queued work is lost

Most consumers delay their own next delivery: admin jobs up to 12 hours, push and analytics-flush retries, caption budget waits, yt-import steps, Auth audit events and moderation actions, CMS AI and image variants, contact mail and status deliveries. Cloudflare's queue backlog count leaves delayed messages out, so the freeze cannot wait until a queue is truly empty. For some of these the message is the only record of the work: Auth audit events, erasure and notification messages, push retries, processing-check bunny deletes, backfill page chains and rendition retire. Erasure is a privacy obligation.

So the old account's queues keep being consumed until they have drained into the new account:

1. The freeze leaves the source queues paused. A delayed message that comes due after the drain is logged, not fatal.
2. The cutover phase `bridge-source-queues`, after `resume-target`, deploys the Worker `al-ummah-now-cf-move-bridge-<env>` in the source account. It has no public URL and writes no logs, and it holds a target token minted for Queues Write only. The Worker becomes the consumer of every source work queue, keeping each queue's dead-letter queue, and delivery resumes. Each message, delayed ones as they come due, goes unchanged to the same queue in the target through the Queues REST API. It is acknowledged only after the target accepted it. A failed send retries every 5 minutes for about 8 hours, then lands in the source dead-letter queue.
3. `retire` deletes nothing until the bridge is 13 hours old (longer than the longest delay) and every bridged source queue is empty. It then deletes the bridge Worker and revokes its token.

The bridge also covers work whose row exists but which nothing re-sends: contact mail, status deliveries, Auth moderation requests and actions, yt-import steps, CMS AI, caption jobs, social deliveries and playlist adds. Their pending message is forwarded, so no row re-sender is needed. Duplicates are harmless because every consumer is idempotent.

Some GET requests write during the freeze: Auth moderation request sync, yt-import `readImport` (which queues yt-close) and the channel comments index. Their messages land in the paused source queues and the bridge forwards them. Their D1 writes are throttle or claim markers (`sync_requested_at`, `channel_comments_index_state`). One written after the copy is simply missing on the target, which syncs or re-claims on the next request: the 5-minute moderation sync cron, the hourly yt-close sweep, the 30-minute comment index re-claim.

## Admin jobs: re-queued after the copy

Admin jobs queue their own next delivery with a delay (a resumable step waits up to 12 hours; a failed attempt backs off). A delayed message is not in the queue backlog until it is due, so a queue can look drained while it still holds some, and one that comes due while delivery is paused stays in the source account. Every such message belongs to an unfinished `admin_jobs` row, so the row is the record:

1. The freeze logs a refill of the admin-jobs and run-erase queues after the pause. The bridge forwards those messages too; the re-queue below does not depend on it.
2. `final-data-copy` records the unfinished jobs (`queued`, `retrying`, `running`) of the copied search DB, before any target Worker runs.
3. `resume-target`, after the crons are restored, gives each recorded job one delivery on its target queue: its run id, the remaining wait from `next_run_at`, and `ifUnmovedSince` set to the copied `updated_at`. A job that finished or moved on since the copy is skipped. Sent and skipped jobs are recorded, so a resumed cutover sends nothing twice.

A duplicate is harmless. The consumer claims a job for such a delivery only while its row is unchanged, so of two copies one runs and the other is dropped, and every admin job handler gives the same end state when a step runs again (refunds are recorded once per job, a cancel at the period end is not sent to the provider twice, a completed evidence copy is finished without uploading, a thumbnail repair and a legacy restore keep the record of what the run did).

## Error reports during the freeze

Maintenance leaves admin-api's error ingest (`POST /internal/errors`) open so the freeze can report dead-letter backlogs. Every Worker and both web apps report errors through it. A report accepted after the errors queue's last drain would stay in the source account's paused queue, with no row to rebuild it from. So:

1. A write refused by maintenance answers 503 with `Retry-After` and `X-Error-Expected: maintenance`. The shared reporter does not record it as an error. Before this change, api-videos reported each refused write as an `HTTP 503` error. The legacy E2E run that hit QA during rehearsal 46588644369 kept the errors queue busy for 30 minutes, and refilled it after the pause.
2. Once the DLQ report is in, the freeze sets the flag to `sealed`. Every Worker treats any value but `off` as frozen. admin-api also closes error ingest, so no report reaches the errors queue after its last drain.

## Cutover and resume

1. Dispatch `cutover` with `env=prod`, `dry_run=false`, and `confirm=APPLY cutover prod`. The runner freezes all three environments, drains work queues, pauses delivery and makes the final data copy. It verifies D1 counts, KV values and TTLs, and R2 bytes. Investigate mismatches while keeping the source frozen.
2. The runner pauses at the Registrar checkpoint until all six target zones are active. The owner disables DNSSEC and releases zone holds as required, requests each inter-account move in the source Registrar dashboard, and accepts each in the target within five days. Review the target plan, nameservers and certificates. Transferred registrations are locked for 30 days. Cloudflare does not document a rollback for this inter-account operation. [Cloudflare Registrar move](https://developers.cloudflare.com/registrar/account-options/inter-account-transfer/)
3. Dispatch the same cutover again with the same state bucket. The journal resumes at the first unfinished step. Inspect `cutover.jsonl` and the underlying CI run before retrying a failed phase. Reconcile ambiguous writes such as a partially imported D1 database before retrying.
4. After the registrar gate the runner switches CI credentials, merges the held configs, checks QA and stage and runs the production release. It restores SaaS hostnames, R2 settings and crons, rebuilds indexes and derived KV, re-queues the unfinished admin jobs, hands the source queues to the cutover bridge and verifies the live services.

## If the registrar move happens before the cutover

On 2026-12-05 the six domains were moved to the dedicated account before the cutover ran. Production was down from about 07:30 UTC (02:30 ET). Maintenance pages answered from 10:41 UTC, the real pages from about 15:50 UTC, and writes opened at 16:06 UTC (11:06 ET). This section is the path that recovered it. Use it only in that situation.

What happens: the registry delegates to the target nameservers at once. While a target zone is still pending, Cloudflare's edge keeps serving the hostname from the source zone. When Cloudflare activates the target zone (about ten minutes later for `alummahnow.net`), the source zone stops serving, and every hostname a Worker serves returns an error until that Worker runs in the target. Nothing in the source can answer for those hostnames again.

`dns-interim` does not help after activation. It adds DNS-only A and AAAA records in the target zone that carry the source edge addresses. That works only while the target zone is pending. Against an active zone the edge answers 403 ("DNS points to prohibited IP"). Remove the records with `interim=remove`.

Production goes first, alone. QA and stage wait. Run each step in the **Cloudflare account move** workflow with `env=prod` and `dry_run=false`, one run at a time (the workflow keeps only one waiting run). The **Cloudflare account move - side job** workflow runs next to a long step: it never takes the state lock.

1. `dns-prepare` (`APPLY dns-prepare prod`), then `secrets-relay` (`APPLY secrets-relay prod`).
2. `freeze/drain` with `allow_freeze=prod` and `source_ingress=closed`. The source hostnames are dead, so a hostname that no longer answers as the application passes the maintenance check; one that still answers must show maintenance. The counter drain and the dead-letter report reach the source Workers through service bindings.
3. Side job `stubs` (`APPLY stubs prod`). It creates every production Worker the target lacks as a stub and attaches the custom domains, so each hostname answers 503 with a valid certificate, `Retry-After` and a short English and Arabic message (HTML for pages, JSON for APIs) while the copy runs. A stub has no binding and no route.
4. The two media buckets (about 2 TB) through Super Slurper **from the dashboard** of the dedicated account. The API refuses to start those jobs (403), and the copy on a runner is far too slow for that size. Check the result with the side job `copy` (`APPLY copy <bucket>`): it copies only keys the target lacks, so a finished bucket reports nothing to copy.
5. `data-copy` with `copy_mode=final`, `allow_freeze=prod`, `source_ingress=closed` and `defer_buckets=al-ummah-now-media,al-ummah-now-media-originals`. It copies and verifies every other bucket, every D1 database row by row, and the selected KV namespaces.
6. `go-live` (`APPLY go-live prod`) with `phase=recreate-hostnames,rotate-plain-secrets`. It restores the R2 custom domains and event notifications (thumbnails and public media) and generates the plain secrets.
7. The **Cloudflare account move - first deploy** workflow with `confirm=DEPLOY prod`. It builds Auth, the videos apps, CMS and the sites from the refs production runs, applies the committed ID maps to each checkout in the runner, and deploys with the target credentials. It needs no GitHub token of its own and does not need the held config PRs merged. `only` re-runs one repository. The real Workers replace the stubs and keep their custom domains.
8. `go-live` with `phase=enable-target-writes,resume-target,bridge-source-queues`. Writes open on the target, crons are restored, each unfinished admin job gets one delivery, and the cutover bridge sends what the paused source queues still hold.

The freeze disables the GitHub-scheduled production workflows. `resume-target` leaves them off: until the organization's `CLOUDFLARE_*` secrets point at the dedicated account they would read and clean the frozen source. Switch the secrets, merge the four held config PRs, then run `go-live` with `phase=restore-workflows`. The release pipelines work again from that point. Until then a push to `main` that changes application code still tries to deploy QA into the old account: cancel that run.

If the freeze or the copy fails, the workflow's cleanup step thaws the source. With the source hostnames dead a thaw brings no traffic back, so fix the cause and run the step again.

### What the first deploy into a new account ran into

Each of these stopped the recovery once. All are handled in the tooling now, except where an owner step is named.

| Problem | Sign | Answer |
|---|---|---|
| The production snapshot was older than the newest resources | The search database was marked "rebuild" and not copied; two queues, one bucket, and the MCP Worker with its KV namespaces were never provisioned | Every D1 database is always copied. Run `inventory` again before a cutover. After the registrar move `inventory` keeps everything the earlier snapshot recorded and only adds what it lacks (see below) |
| Queue creation is flaky | `POST /queues` answers 500, code 10013 | Side job `ensure-queues` (`APPLY queues`, names in `bucket`) tries three times per queue. Both queues were created on a later attempt |
| A new account only allows SQLite-backed Durable Objects | Deploy fails with code 10099, "key-value backed Durable Object namespaces is no longer supported" | Every class is declared with `new_sqlite_classes`. The migration tags did not change, so the old account's Workers were not migrated again |
| The `alummahnow.org` zone had no Cloudflare for SaaS | The sites Worker's own-domain route (`*/*`) is refused with code 10022, and Wrangler sends the routes as one set, so every site answers 522 | The first deploy retries the sites Worker without that route. **Owner step:** enable Cloudflare for SaaS on `alummahnow.org` in the dedicated account, then run the first deploy with `only=ui` |
| A release older than the write freeze has no maintenance endpoint | `resume-target` waits for `cms.alummahnow.net` to report maintenance off and gets 404 | The go-live resume passes such a host and names it in the log |
| KV accepts no list limit under 10 | The final copy fails with code 10028 | The checkpoint check lists with a limit of 10 |
| A plain `inventory` run on the frozen source replaced the snapshot | The old account still lists a moved zone, so the step did not see that the zones had left; the new snapshot recorded the cleared crons and the paused queues as the settings | No effect on production: the target's crons come from the Wrangler configs on every deploy, and provisioning reads only retention and delivery delay from a queue. `inventory` now keeps the earlier snapshot whenever the environment is frozen. Do not thaw the old production account: the snapshot no longer holds its crons |

### Cloudflare Access

Neither account uses Cloudflare Access. The side job `access` (read-only, both accounts) reported `access.api.error.not_enabled` for the old and the new account on 2026-12-05: no Zero Trust organization, so no application, identity provider or service token. Each admin hostname is protected by its own sign-in, as before. Run the job again before the QA and stage moves if Access is ever turned on.

### Bringing the snapshot up to date after the registrar move

A resource that joined the configs after the snapshot is brought over like this, with production already live on the target. The MCP Worker came over this way on 2026-12-05, with its two KV namespaces and its Secrets Store secret:

1. `inventory` with `env=prod`. The frozen source shows cleared crons and paused queues, and a source that no longer lists the zones shows no DNS records, rules or custom domains. For a frozen environment the step therefore keeps everything the earlier snapshot recorded and adds only what it lacks. It refuses to drop a resource or Worker.
2. `provision` with `env=prod`. It creates only what is missing. Download the run's artifact and commit the new `scripts/cf-move/id-maps/prod.json` (no existing ID may change).
3. `secrets-relay` with `env=prod`.
4. The first deploy workflow with `only=app`. Its secrets check must pass.

Afterwards `dns-review` (`dry_run=true`) lists every record of the old account with what serves it. Compare the production names with the new nameservers: on 2026-12-05 every production hostname answered, and the MX and TXT records matched in number.

### QA and stage: emptied and reseeded, not copied

After the early registrar move, QA and stage were not copied: their target copies were emptied and reseeded. The side job `empty` (`scripts/cf-move/empty.ts`) does this for one environment. Dispatch it with `job=empty` and `env=stage` or `env=qa`. Without a confirm it is a dry run that lists every bucket, table and namespace with its count and what it would do. With `APPLY empty <env>` it deletes. Its guards:

- It acts only on the target account named in `id-maps/<env>.json`, and only on resources whose names end in `-<env>`.
- It works from allowlists only: 16 R2 buckets of application records and media, and a per-table list for the search and notifications D1. The search D1 also holds config (tiers, categories, switches, rails), admin jobs and comments, so every table not on the list is kept. Of `search_meta` it resets only the `sweep:` and `search:drift:` keys, and of `upload_rate_leases` only the `channel_create` reservations.
- It never touches CSAM evidence, reports, backups, sourcemaps or the analytics lake. KV namespaces are listed with their class and kept. Durable Objects are only listed.
- It deletes objects and rows only. Buckets, databases, schemas and migrations stay.
- The summary also lists, read-only, admin jobs by kind and state, admin deletions, and unfinished jobs grouped by masked error.

Status on 2026-12-06:

- Stage was emptied (run 47607125562) and reseeded (47608993655). The AUN and CMS stage releases were green. The UI release failed only on sites-stage (SaaS hostnames, error 10022).
- QA was stopped partway by a hold (run 47616816196) while the stage Bunny loss was investigated. It was finished once the hold was lifted (run 47621360420). That run deleted 1.52 million message objects, 5,185 media and live objects, 48,909 search rows and 4,035 notification rows. The first reseed (run 47631143731) failed with `channel_limit`, for the reason below. After AlUmmahNow#2374, QA was emptied again (run 47634032752) and reseeded (runs 47634494025 and 47634958841): 3 channels, 8 videos and 10 profiles.

What the stage run found:

- **A fresh Auth database erases the env's old run accounts.** The E2E run-account sweep (`apps/api-videos/src/lib/e2e/runUserSweep.ts`, every 10 minutes) erases every `e2e+…@e2e.alummahnow.net` profile that has no Auth user row. With a fresh Auth D1, that is every old run account. This is expected. Production never runs the sweep: `BUNNY_TEST_LIBRARY` is `false` and `ENVIRONMENT` is `production` (api-videos `wrangler.jsonc`), and the job checks again before it runs (`lib/admin/service.ts`).
- **The media CDN token held the old account's token.** The Secrets Store secret `media-cdn-api-token` still held a token for the old account's zone. Cache purges answered 401 and 50 `user.erase-media` jobs failed. The token was replaced through `media-cdn.yml`. Failed jobs of one kind are retried through the app's own Retry all failed with the **Admin jobs - retry failed** workflow (`admin-jobs-retry.yml`, QA or stage, confirm `APPLY retry <env> <kind>`). Without the confirm it only counts them. With `batch` (1 to 10) and `gap`, it retries that many at a time through each job's own Retry, for work that spends a shared budget. On 2026-12-06 all 50 stage jobs succeeded after three retries.
- **A burst of erasures hits the zone's purge rate limit.** Fifty jobs retried at once spent the zone's purge-by-prefix budget, and 28 failed again with 429. Since AlUmmahNow#2357, a round stopped only by the rate limit waits one to two minutes without using a try.
- **Emptying a video bucket hides that env's Bunny videos from it.** QA and stage share a Bunny test library. The hourly test-library purge (`lib/uploads/testLibraryPurge.ts`) deletes every Bunny video that has no record in its own env. Once a `videos-<env>` bucket is emptied, that env's purge treats every video in the library as leaked, the other env's included. Pause the purge in both envs before an `empty` and until the reseed is done. The old account's Workers run the same hourly purge: clear their crons as soon as the target serves the env. On 2026-12-06 the reseeded stage videos lost their Bunny copies. The deleter was the old account's `videos-stage` Worker, whose hourly purge ran against its own November records. The crons of all 18 old-account QA and stage Workers were then cleared, and both accounts' purges were held until 2026-12-08.
- **Channel reservations outlive the channels.** A `channel_create` row of `upload_rate_leases` counts toward its owner's channel limit for 24 hours while its channel is neither indexed nor tombstoned. The empty clears both of those, so it kept reservations that pointed at deleted channels, and the reseed hit `channel_limit` after one new channel. Since AlUmmahNow#2374 the empty also deletes `upload_rate_leases WHERE operation = 'channel_create'`. Upload leases and `upload_rate_windows` stay.
- **Skew protection on Workers deployed before the move.** A Worker's serving version deployed under the old account's workers.dev subdomain cannot be mapped for skew protection. The release skips it and logs that it was not checked (AlUmmahNow#2335).

## Retire only after verification

Wait at least 30 days after successful verification. Recheck the target and get explicit owner confirmation per environment. Dispatch `retire` with `RETIRE retire qa`, `RETIRE retire stage` or `RETIRE retire prod`. It refuses to run until the cutover bridge has run 13 hours and every bridged source queue is empty, and removes the bridge last. The shared store, zones, unrelated resources and all `al-ummah-now-csam-evidence*` buckets remain in place. Retain evidence and its per-object verification logs under the one-year preservation policy.

## Reference

- [Cloudflare zone migration](https://developers.cloudflare.com/fundamentals/manage-domains/move-domain/)
- [Cloudflare Super Slurper jobs API](https://developers.cloudflare.com/api/resources/r2/subresources/super_slurper/subresources/jobs/methods/create/)
- [Cloudflare R2 bucket locks](https://developers.cloudflare.com/r2/buckets/bucket-locks/)
- [Cloudflare D1 import and export](https://developers.cloudflare.com/d1/best-practices/import-export-data/)
- [Cloudflare D1 virtual table export](https://developers.cloudflare.com/changelog/post/2026-11-12-d1-export-virtual-tables/)
- [Cloudflare Secrets Store](https://developers.cloudflare.com/secrets-store/manage-secrets/)
