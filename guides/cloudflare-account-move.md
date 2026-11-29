# Move Al Ummah Now to a dedicated Cloudflare account

The owner must approve the move and the maintenance window before any mutation. The source account is shared. Use GitHub Actions for every live operation, including production inventory. Complete a rehearsal with disposable accounts before beginning the real cutover.

## Inventory and decisions

1. Run the **Cloudflare account move** workflow with `step=inventory`, `env=qa` and `dry_run=false`. Repeat for stage. Review the redacted artifacts. Resolve missing permissions and confirm differences between deployed and configured resources.
2. Check DNS, Workers routes and domains, Page Rules, and Redirect Rules to confirm the purpose and expected behavior of `alummahnow.app`. A mobile identifier ending in `.app` does not establish use of the domain. The bot protection guide mentions the zone, and no route for it appeared in the four Wrangler config sets.
3. Confirm subscriptions and certificates for all six Registrar domains. Record Access policies, identity providers, Email Routing recipients, Transform Rules, account ruleset dependencies, SaaS validation, and DNS records managed by Workers or R2. Resolve dashboard-only resources explicitly before preparing the target.
4. Schedule one registrar window for `alummahnow.net`, `.org`, `.com`, `.dev`, `.link` and `.app`. DNS and routes are shared by QA, stage and production.

## Prepare the protected runner

Register an isolated GitHub Actions runner with label `cf-move`. Restrict access to the `cloudflare-account-move` environment and configure required reviewers. Set `CF_MOVE_STATE_DIR` to an absolute, runner-owned private directory on persistent encrypted storage. Set `CF_MOVE_REPOS_DIR` to the parent of clean clones of AlUmmahNow, AlUmmahNowAuth, AlUmmahNowCMS, and AlUmmahNowUI at main. Install Node 22, pnpm, the lockfile's Wrangler 4, Git, gh, jq and rclone. Keep private snapshots, evidence logs and database exports out of GitHub artifacts and logs. Temporary D1 exports use the runner's temporary directory, so keep that directory on encrypted storage as well.

Configure the source account ID, read-only inventory token and migration token as `CF_MOVE_SOURCE_ACCOUNT_ID`, `CF_MOVE_SOURCE_READ_API_TOKEN` and `CF_MOVE_SOURCE_API_TOKEN`. Keep these separate from the deployment credentials that will change in the cutover. Set `CF_MOVE_TARGET_ACCOUNT_ID` and `CF_MOVE_TARGET_API_TOKEN` once the dedicated account is ready. For R2 use per-account, bucket-scoped S3 access keys, named `CF_MOVE_SOURCE_R2_KEY`, `CF_MOVE_SOURCE_R2_SECRET`, `CF_MOVE_TARGET_R2_KEY`, and `CF_MOVE_TARGET_R2_SECRET`. Give the source S3 credentials read-only access. Set `CF_MOVE_REPOS_READ_TOKEN` if companion repo checkout needs cross-repository access. The write job uses `CF_MOVE_GH_TOKEN` for explicitly authorized GitHub changes.

On the protected runner, collect a read-only private snapshot of each environment using `persist_inventory=true`. Resolve each discovery issue before continuing. The workflow saves the source snapshot separately from the publishable summary. The cutover and retire commands use those original snapshots even after main switches to target IDs.

## Prepare the dedicated account

1. Dispatch `provision` for QA, stage and production with confirmations `APPLY provision qa`, `APPLY provision stage` and `APPLY provision prod`. Record the resulting ID maps. Configure the mandatory evidence retention lock and verify that evidence buckets are private.
2. Review the DNS import. The protected runner's `dns-review.json` contains `skipRecords`, `skipRulesets` and `skipPageRules` arrays of reviewed source IDs. Verify the pending zones, ownership and certificate plan. The importer omits Worker- and R2-generated hostnames so the destination services can create their own records. Check scanned records for conflicting proxied origins that could cause error 1000.
3. Run `dns-prepare --env prod` to write `zone-map.json`, then `config-rewrite --env prod` to prepare four draft PRs. Review config changes, hard-coded IDs outside Wrangler, and automation that assumes source queue, DNS or account IDs. Leave the PRs held until the cutover.
4. Set `CF_MOVE_SEED_SECRETS_FILE` to a runner-private file with a `store` dictionary of name-to-string values and a `worker` dictionary of script-to-name-to-string values. Use original secret material for encryption and signing keys. Stage account-scoped credentials and newly created Turnstile secrets from their authoritative source. The seeder reads the bundle without displaying its contents. Seed store entries before first Worker deployments and configure plain Worker secrets in the relevant deployment hooks. Confirm the required original keys through application-level checks such as decrypting a known record.
5. Run an initial R2 copy for each environment. Cloudflare Super Slurper requires S3 credentials for both buckets. Set `--rclone` during protected CLI execution to select the copy fallback. R2 verification reads object bytes and compares SHA-256 and size. Allow sufficient time and download capacity based on the inventory. Keep evidence logs under the same access controls as the evidence buckets.
6. Check D1 compatibility and destination space. Final import requires an empty destination. FTS exports with `sqlite3_cli_only` are for SQLite and cannot be reimported to D1. Rebuild search through `apps/api-videos/scripts/search-backfill.sh` once the target video API and search migrations are live. Restore derived feed and content snapshot KV from the application. Analytics Engine history stays in the source account.

## Deployment hooks and rehearsal

Before approving a window, install and rehearse each command in `hooks.json` in the protected state directory. An entry is an array containing an executable and its arguments. Commands run from the state directory. They must either succeed idempotently or fail with a nonzero status. Record durable action IDs for any dispatched workflows, pinned PR heads, and production tags in protected state.

| Hook | Contract |
| --- | --- |
| `preflight` | Verify the target configuration, accounts, pending target zones, token scopes, evidence retention, search and data capacity, certificates, required secrets and held PRs. Quiesce conflicting deployment automation and verify preconditions for Registrar. |
| `maintenance-on`, `verify-maintenance` | Stop and independently verify source writes on every environment, including workers.dev, uploads, external producers, and in-flight requests. Keep queue consumers operational until drain. |
| `flush-durable-counters` | Verify persisted video and post view deltas have reached their backing stores, with no pending alarms or writes. Existing socket sessions reconnect. Confirm the transcode container and upload sessions have drained or been accounted for. |
| `record-dead-letters` | Record any pending DLQ backlog on the Admin Errors page while it can be read and verified. The hook receives `CF_MOVE_QUEUE`, `CF_MOVE_QUEUE_ID` and `CF_MOVE_DLQ_COUNT`. |
| `switch-ci-secrets` | Replace the deployment account and API token in the GitHub organization and Auth repository. Preserve the intended organization secret repository scope. Switch worker-specific account token and ID bindings where required. |
| `merge-configs` | Merge only the four reviewed config PRs at their approved heads. Match each head commit and handle branch protection. Control auto-deploy triggers so the release order and target account remain correct. |
| `qa-deploy-e2e`, `stage-deploy-e2e` | Deploy each repo to the target in dependency order, install per-Worker secrets, keep schedules and delivery controlled, and check the relevant E2E workflows. A failed gate stops later deployment. |
| `production-release` | Use the normal release tags for the pinned target configs and wait for the tag workflows. Respect stage gates and keep maintenance active. Verify the account selected by each release. |
| `reconcile-target-integrations` | Verify SaaS status and certificates, Access and email policies, R2 domains and notifications, Worker routes, Images, Workers AI, queues and consumers. Confirm third-party SaaS hostnames validate on the target. |
| `rebuild-search-and-kv` | Use the existing search backfill script against target APIs with their environment-specific internal keys. Verify index ownership and completeness. Rebuild feed and content snapshots. |
| `maintenance-off`, `verify-live` | Restore intended target queue delivery and remove maintenance only after data, routes, certificates and schedules are verified. Run live smoke checks and record results. |
| `retire-r2-objects` | Delete objects only from the exact approved non-evidence source bucket given in `CF_MOVE_BUCKET`, with jurisdiction in `CF_MOVE_R2_JURISDICTION`. Verify the bucket is empty before the runner deletes it. |

The repository does not currently supply implementations for these site-specific hooks. Complete and exercise them before the owner approves the window. The migration also needs a rehearsal of D1 export/import, R2 checksum throughput, account-scoped token rotation, and the controlled deploy handoff across the four repositories.

## Cutover and resume

1. Dispatch `cutover` with `env=prod`, `dry_run=false`, and `confirm=APPLY cutover prod`. The runner freezes all three environments, drains work queues, pauses delivery and makes the final data copy. It verifies D1 counts, KV values and TTLs, and R2 bytes. Investigate mismatches while keeping the source frozen.
2. The runner pauses at the Registrar checkpoint until all six target zones are active. The owner disables DNSSEC and releases zone holds as required, requests each inter-account move in the source Registrar dashboard, and accepts each in the target within five days. Review the target plan, nameservers and certificates. Transferred registrations are locked for 30 days. Cloudflare does not document a rollback for this inter-account operation. [Cloudflare Registrar move](https://developers.cloudflare.com/registrar/account-options/inter-account-transfer/)
3. Dispatch the same cutover again with the same protected state directory. The journal resumes at the first unfinished step. Inspect `cutover.jsonl` and the underlying CI run before retrying a failed phase. Reconcile ambiguous writes such as a partially imported D1 database before retrying.
4. After the registrar gate the runner switches CI credentials, merges the held configs, checks QA and stage and runs the production release. It restores SaaS hostnames, R2 settings and crons, rebuilds indexes and derived KV and verifies the live services.

## Retire only after verification

Wait at least 30 days after successful verification. Recheck the target and get explicit owner confirmation per environment. Dispatch `retire` with `RETIRE retire qa`, `RETIRE retire stage` or `RETIRE retire prod`. The shared store, zones, unrelated resources and all `al-ummah-now-csam-evidence*` buckets remain in place. Retain evidence and its per-object verification logs under the one-year preservation policy.

## Reference

- [Cloudflare zone migration](https://developers.cloudflare.com/fundamentals/manage-domains/move-domain/)
- [Cloudflare Super Slurper jobs API](https://developers.cloudflare.com/api/resources/r2/subresources/super_slurper/subresources/jobs/methods/create/)
- [Cloudflare R2 bucket locks](https://developers.cloudflare.com/r2/buckets/bucket-locks/)
- [Cloudflare D1 import and export](https://developers.cloudflare.com/d1/best-practices/import-export-data/)
- [Cloudflare D1 virtual table export](https://developers.cloudflare.com/changelog/post/2026-11-12-d1-export-virtual-tables/)
- [Cloudflare Secrets Store](https://developers.cloudflare.com/secrets-store/manage-secrets/)
