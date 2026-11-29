# Move Al Ummah Now to a dedicated Cloudflare account

The owner must approve the move and the maintenance window before any mutation. The source account is shared. Use GitHub Actions for every live operation, including production inventory. Complete a rehearsal with disposable accounts before beginning the real cutover.

## Inventory and decisions

1. Run the **Cloudflare account move** workflow with `step=inventory`, `env=qa` and `dry_run=false`. Repeat for stage and production. Review the redacted artifacts for D1 sizes, R2 storage and object counts, and dashboard-only resources. Resolve missing permissions and confirm differences between deployed and configured resources.
2. The read-only inventory found `alummahnow.app` on a Turnstile allowlist. It found no DNS records, Workers routes, or Worker custom domains for that zone. Recheck Page Rules and Redirect Rules with the supplemental token before treating the zone as unused.
3. Confirm subscriptions and certificates for all six Registrar domains. Record Access policies, identity providers, Email Routing recipients, Transform Rules, account ruleset dependencies, SaaS validation, and DNS records managed by Workers or R2. Resolve dashboard-only resources explicitly before preparing the target.
4. Schedule one registrar window for `alummahnow.net`, `.org`, `.com`, `.dev`, `.link` and `.app`. DNS and routes are shared by QA, stage and production.

## Prepare the protected runner

Register an isolated GitHub Actions runner with label `cf-move`. Restrict access to the `cloudflare-account-move` environment and configure required reviewers. Set `CF_MOVE_STATE_DIR` to an absolute, runner-owned private directory on persistent encrypted storage. Set `CF_MOVE_REPOS_DIR` to the parent of clean clones of AlUmmahNow, AlUmmahNowAuth, AlUmmahNowCMS, and AlUmmahNowUI at main. Install Node 22, pnpm, the lockfile's Wrangler 4, Git, gh, jq and rclone. Keep private snapshots, evidence logs and database exports out of GitHub artifacts and logs. Temporary D1 exports use the runner's temporary directory, so keep that directory on encrypted storage as well.

Configure the source account ID, read-only inventory token and migration token as `CF_MOVE_SOURCE_ACCOUNT_ID`, `CF_MOVE_SOURCE_READ_API_TOKEN` and `CF_MOVE_SOURCE_API_TOKEN`. Keep these separate from the deployment credentials that will change in the cutover. Set the optional Actions secret `CF_MOVE_SOURCE_READ_TOKEN` for the missing dashboard views. Scope its account permissions to the source and its zone permissions to the six Al Ummah Now zones. Use account `Access: Apps and Policies Read` and `Account Rulesets Read`. The Email Routing list endpoint also documents `Email Routing Account Rules Read` for the shared account. Use zone `Page Rules Read`, `Email Routing Rules Read`, `Zone WAF Read`, `Cache Rules Read`, `Transform Rules Read`, `Sanitize Read`, `HTTP DDoS Managed Ruleset Read`, and `Single Redirect Read`. The release token remains unchanged. [Cloudflare token permissions](https://developers.cloudflare.com/fundamentals/api/reference/permissions/) · [Email Routing list permissions](https://developers.cloudflare.com/api/resources/email_routing/subresources/rules/methods/list/)

Set `CF_MOVE_TARGET_ACCOUNT_ID` and `CF_MOVE_TARGET_API_TOKEN` once the dedicated account is ready. For R2 use per-account, bucket-scoped S3 access keys, named `CF_MOVE_SOURCE_R2_KEY`, `CF_MOVE_SOURCE_R2_SECRET`, `CF_MOVE_TARGET_R2_KEY`, and `CF_MOVE_TARGET_R2_SECRET`. Give the source S3 credentials read-only access. Set `CF_MOVE_REPOS_READ_TOKEN` if companion repo checkout needs cross-repository access. The write job uses `CF_MOVE_GH_TOKEN` for explicitly authorized GitHub changes.

On the protected runner, collect a read-only private snapshot of each environment using `persist_inventory=true`. Resolve each discovery issue before continuing. The workflow saves the source snapshot separately from the publishable summary. The cutover and retire commands use those original snapshots even after main switches to target IDs.

## Prepare the dedicated account

1. Dispatch `provision` for QA, stage and production with confirmations `APPLY provision qa`, `APPLY provision stage` and `APPLY provision prod`. Record the resulting ID maps. Configure the mandatory evidence retention lock and verify that evidence buckets are private.
2. Review the DNS import. The protected runner's `dns-review.json` contains `skipRecords`, `skipRulesets` and `skipPageRules` arrays of reviewed source IDs. Verify the pending zones, ownership and certificate plan. The importer omits Worker- and R2-generated hostnames so the destination services can create their own records. Check scanned records for conflicting proxied origins that could cause error 1000.
3. Run `dns-prepare --env prod` to write `zone-map.json`, then `config-rewrite --env prod` to prepare four draft PRs. Review config changes, hard-coded IDs outside Wrangler, and automation that assumes source queue, DNS or account IDs. Leave the PRs held until the cutover.
4. Relay the Secrets Store. Cloudflare's API never returns stored values, and several of them are encryption keys for existing data, so the target copies must be byte-identical. First dispatch `secrets-relay` with `dry_run=true`. It runs on the protected runner and prints the binding list from the private snapshot: every name in the source store, including the names no config references (the original inventory found 90 entries and 76 references), with generated binding names. It reads local files only and deploys nothing. Then dispatch `secrets-relay` with `APPLY secrets-relay <env>`:
   - The workflow generates a random digest key and bearer for the run and masks both.
   - The runner deploys `cf-move-relay-src-<run>` into the source account with the existing `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. It has one Secrets Store binding per name. The step refuses to run when those credentials no longer point at the source account, so relay before the CI credential switch.
   - Before deploying, the runner mints a token in the target account with `CF_MOVE_TARGET_API_TOKEN`. The token is account-owned, allows only Secrets Store writes on the target account and expires in 2 hours. The runner masks it, checks it with the verify call and reads its policies back. A token with any broader scope is revoked at once and the step fails. If minting fails, the step fails. The relay never falls back to the migration token. `CF_MOVE_TARGET_API_TOKEN` therefore needs the account permission **Account API Tokens Edit** in addition to its other permissions.
   - The relay Worker reads each value and creates it in the target store, or updates it if it exists, in batches of 20. It uses only the minted token.
   - `cf-move-relay-dst-<run>` in the target account binds the copies. Both Workers return HMAC-SHA256 digests keyed with the run's key, never values, and the runner compares them name by name.
   - Worker secrets go in through `wrangler secret bulk` from a temporary file that is removed straight after, never on a command line.
   - Both Workers are deleted and the minted token is revoked when the step ends, including on failure. Anything that cannot be removed fails the step and is named in the log. `secrets-relay/pending.json` in the state directory records the Worker names and token id, never values. An `always()` workflow step runs `secrets-relay --cleanup` from that record if the process died first. A new relay run refuses to start while the record exists.

   The step writes `secrets-relay/report.json` in the state directory and publishes it as the `cf-move-secrets-relay-<env>` artifact. The report holds names, relay status, presence and match booleans, with no values or digests. Any missing or mismatched name fails the step and is listed by name. Fix the cause and dispatch again. A rerun writes only the names the last report did not verify, but checks every name again.

   A source secret without the `workers` scope cannot be bound. The step lists those names before it deploys anything. Add the scope in the source store, then rerun. Cutover preflight requires the relay report for this account pair to show every inventoried name matched. Keep the source store until the target data has been verified. Without `store_only`, the step then writes plain Worker secrets from the protected bundle (`CF_MOVE_SEED_SECRETS_FILE`, `worker` entries only). Plain Worker secrets that rotate during cutover are generated there and need no original value.
5. Run an initial R2 copy for each environment. Cloudflare Super Slurper requires S3 credentials for both buckets. Set `rclone=true` in workflow dispatch to select the copy fallback. R2 verification reads object bytes and compares SHA-256 and size. Allow sufficient time and download capacity based on the inventory. Keep evidence logs under the same access controls as the evidence buckets.
6. Check D1 compatibility and destination space. Final import requires an empty destination. FTS exports with `sqlite3_cli_only` are for SQLite and cannot be reimported to D1. Rebuild search through `apps/api-videos/scripts/search-backfill.sh` once the target video API and search migrations are live. Restore derived feed and content snapshot KV from the application. Analytics Engine history stays in the source account.

## Deployment hooks and rehearsal

Before approving a window, install and rehearse each command in `hooks.json` in the protected state directory. An entry is an array containing an executable and its arguments. Commands run from the state directory. They must either succeed idempotently or fail with a nonzero status. Record durable action IDs for any dispatched workflows, pinned PR heads, and production tags in protected state.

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

If the owner needs to carry out the four credential operations manually on the protected runner, use the existing visibility for each organization secret. For a selected secret, supply its existing repo allowlist with `--repos`. These commands require an authenticated org administrator and target values already in the protected environment.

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
