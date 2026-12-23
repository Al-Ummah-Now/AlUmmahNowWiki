[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# AUN-AGENTS: Agent Access via Remote MCP & CLI

| | |
|---|---|
| **ID** | `AUN-AGENTS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (`apps/mcp`, `apps/api-videos`, `apps/processor`, `apps/media`, `apps/admin-api`, `apps/admin-web`, `apps/web`, `apps/websocket-server`, `packages/shared-types`, `packages/api-client` *(new)*, `packages/cli` *(new)*), [AlUmmahNowAuth](../repos/AlUmmahNowAuth.md) (`apps/auth`, `apps/profile`, `packages/auth-contract`), [openauth](../repos/openauth.md) (`packages/openauth`), [AlUmmahNowUI](../repos/AlUmmahNowUI.md) (`apps/dev`) |
| **Status** | **building**: phases 1–2 (Auth + openauth, videos backend and admin) done or in review; phase 3 (API client, MCP server) and phase 4 (`aun` CLI) in review; all behind switches that are off; see [Build status](#build-status). Decisions `AGT-D1`–`AGT-D23` **decided** |
| **Last updated** | 2026-12-03 |
| **Origin** | Owner request, 2026-12-02 ("spec an mcp for allowing agents to post videos to alummah now, and to drive the studio app — or connectors/cli") |

---

## Build status

Checked against the code on 2026-12-03. Auth's `AGENT_ACCESS` var is on in QA and stage (AlUmmahNowAuth#590) and off in production, where the release script requires it to stay off until the owner decides. The videos `agentAccess` switch is off everywhere (only a super admin turns it on, in Admin → Features), so agent routes answer 404 `feature_off` for everyone.

| Phase | What | PRs | Where it is |
|---|---|---|---|
| 1 | openauth: RFC 8707 resource indicators (`aud` = the resource), RFC 8693 token exchange with `act`, a consent hook, `iss` on the redirect, `client_id` (RFC 9068) on access tokens | openauth#73, openauth#74 | Released as `@al-ummah-now/openauth` 1.3.0 |
| 1 | Auth: client ID metadata documents (CIMD), PKCE + resource for agent clients, the consent page (en + ar, expired page), stored consents (migration 0057), the `aun-cli` client (0058), per-client revocation, the client/domain block list, admin scope hints; pins openauth 1.3.0 | AlUmmahNowAuth#576 | Merged; on in QA and stage with `AGENT_ACCESS` (AlUmmahNowAuth#590), off in production |
| 1–2 | Videos: every service refuses URL-audience (agent) tokens unless it is the agent resource; per-client revocations checked | AlUmmahNow#2256 | Merged to `main` (QA); production with the next release tag |
| 2 | Videos backend: the agent gate (switch → scope → block list → caller access → edge limiters → D1 counters, fails closed), tier fields `agentAccess` / `agentRequestsPerMinute` / `agentWritesPerDay`, per-user overrides (migrations 0143/0144), `RequestOrigin` agent stamps, `POST /api/videos/upload/pull` (queue `al-ummah-now-video-pull`, 3 retries, then the DLQ), erase on account deletion | AlUmmahNow#2257 | Merged to `main` (QA); production with the next release tag; switch off |
| 2 | Videos admin (§8.3): agent access on the Tiers page and the user page, Operations › Agents (block list, apps in use, URL pulls) | AlUmmahNow#2258 | Open, CI green, held for the owner's review (frames in `review-shots/agents-2258/`) |
| 3 | `packages/api-client`: a typed client generated from the api-videos contract (`pnpm --filter @al-ummah/api-client generate`; the contract test names it when the contract changes), `ApiClientError` with the shared error codes and en/ar messages | AlUmmahNow#2262 | Merged to `main` |
| 3 | `apps/mcp` (`mcp[.qa\|.stage].alummahnow.net/mcp`): MCP 2026-07-28 (`server/discover`, stateless tools, `input_required` with HMAC-signed `requestState`) and the 2025-11-25 handshake (KV sessions, single-use `confirm_token`); accepts only tokens for its own resource, refuses revoked apps/sessions/people; each call exchanges the person's token at Auth (RFC 8693) for a 15-minute videos API token and calls api-videos through the service binding, so the agent gate applies. Tools of groups A–B from a pluggable provider (AGT-D14), listed by scope, en + ar; writes take `idempotency_key`, destructive ones confirm. The scope map moved to `@al-ummah/shared-types` | AlUmmahNow#2264 | Open, CI running; nothing deploys |
| 3 | Deploy: `apps.ts` rules, secrets manifest, QA deploy, stage/production deploys after the promote with `mcp-smoke.ts` and auto-rollback; state key from **Provision generated secrets**; gateway client secret a Secrets Store placeholder (`unset`) until Auth's `rotate-client-secret.ts --store-secret` writes it | AlUmmahNow#2265, AlUmmahNowAuth#582 and #589 (merged) | Merged 2026-12-03. Live on QA (`mcp.qa.alummahnow.net`); stage and production deploy with the next release tag (`mcp.stage` doesn't exist yet). The gateway's secret is set on QA and stage, and Auth accepts it. Production keeps the `unset` placeholder. End to end on QA: see [End-to-end check](#end-to-end-check) |
| 3 | Auth: the gateway's token-exchange client `aun-mcp-gateway` (migration 0059, same id everywhere) and `AGENT_MCP_CLIENT_ID` in every env | AlUmmahNowAuth#581 | Merged |
| 1–2 | www and scholar sites check the token audience when they read a session (`audience` = their own client id): an agent's token or another app's is no session | AlUmmahNowUI#173 | Merged (closes AlUmmahNowUI#172) |
| 2 | Account Hub (§8.3): the "Connected apps and agents" card with Revoke access; `last_used_at` on stored consents (migration 0060), written at most once an hour per person and app on an agent's refresh or the gateway's exchange | AlUmmahNowAuth#584 | Merged 2026-12-05 (`618cbec`) after an audit of the rebased head (`review-shots/agents-auth-580/2026-12-05/head-031f4ac/`). Hidden while agent access is off |
| 4 | `packages/cli` (`aun`): browser sign-in with PKCE on a loopback callback per resource (`--mcp` for agents), tokens in the OS credential store or an encrypted file keyed by `AUN_KEYRING_PASSPHRASE` (refused with neither), refresh under a cross-process lock, logout revokes; groups A–B commands with confirmations and exit codes 0/1/2; resumable uploads with Studio's file fingerprint; `aun mcp` stdio bridge with a local tool source seam (AGT-D14). `aun auth login --device` waits for the device flow to carry the resource (AlUmmahNowAuth#583); `aun studio` comes with AUN-AGENTS-LOCAL | AlUmmahNow#2266 | Merged to `main` |
| 5 | Group C (videos, chapters, audio tracks, publishing and scheduling, bulk, Trash, review, notes): api-videos asks for `videos:publish` when an agent's edit or bulk edit makes an existing video public; 11 MCP tools (a scope needed inside a tool gets the same step-up challenge); `aun videos …` and `aun notes …` commands (chapters from a text file, audio in 10 MB chunks, a missing scope prints the sign-in to widen it). The agent route map adds delete-all notes and channel reprocess under `videos:write` | AlUmmahNow#2267, #2268, #2269 | Merged |
| 5 | Group D (captions, caption jobs, titles from captions, the channel's Quran translations; `aun captions …`, `aun channels quran …`) | AlUmmahNow#2270 | Merged |
| 5 | Group E part 1 (playlists, live streams with the key masked unless `reveal_secret`, live chat, comments; `aun playlists/live/comments …`). The route map adds posting to live chat under `comments:moderate` | AlUmmahNow#2271 | Merged |
| 5 | Group E part 2 (community posts and Scholar Cards, analytics, the YouTube import, social auto-post, the scholar site; `aun posts/cards/analytics/import youtube/social/sites …`). Social routes join `social:write` and the new `sites:write` scope opens the site routes; `connect/confirm` stays closed (the person confirms in Studio). Webhook secrets are masked unless `reveal_secret`; site changes need the `etag` read (`If-Match`). Google and social sign-ins go through the `/connect` relay (§5.4). A GIF post now keeps its uploaded URL (contract 1.6.0) | AlUmmahNow#2274 | Merged |
| 5 | Studio's GIF composer uploads the GIF (upload only, no URL field) and the post keeps its real width, height and duration, read from the file by api-videos (AlUmmahNow#2272). Orchestrator audit 2026-12-03, approved 2026-12-03 (Lawh), site-wide: a post body keeps its own side (`dir=auto`, so English is left-aligned on Arabic pages; this replaces AUDIT-2's start-edge rule for post bodies), and like and comment counts stay hidden until the first one (a lone «٠» read as a dot) | AlUmmahNow#2278 | Merged 2026-12-06 (`06bcad3`). Main had moved the composer into Studio (Content → Posts), so the fix is in `components/studio/posts/PostForm.tsx`; frames in `review-shots/community-gif-2278/2026-12-06/head-fd015a9/` |
| 5 | `/connect` relay checks the browser's sign-in before the page (§5.4): Auth gives `aun-mcp-gateway` the authorization-code grant, `openid` and `/connect/callback` (migration 0061; no resource, no consent screen; the account routes refuse its token); the gateway signs the browser in silently and answers 403 `identity_mismatch` when the person differs; that browser can't continue and the link stays for its own person (AlUmmahNow#2273). The pages are the error/info card family with real actions (orchestrator audit 2026-12-03, approved 2026-12-03 (Lawh)) | AlUmmahNowAuth#585, AlUmmahNow#2279 | #2279 merged 2026-12-06 (`2a0894e`; frames in `review-shots/agents-connect-2279/2026-12-05/head-5eb5f8a/`). AlUmmahNowAuth#585 merged 2026-12-06 (`de0410f`, `afa3812`), released stage → production by the Auth Release run; on QA, Auth now sends the gateway's silent check back to `/connect/callback` (`login_required` without a session) instead of refusing it, so `/connect` no longer answers 503. Not yet checked end to end with a signed-in QA account |
| 5 | MCP Apps after the CSP/CORS spike (needs the owner's Claude.ai and ChatGPT accounts) | — | Not started |

Before `AGENT_ACCESS` is turned on in production:

- every service refuses URL-audience tokens: done in AlUmmahNow#2256 for the videos workers and in AlUmmahNowUI#173 for www and the scholar sites (the CMS reads no Auth session);
- Account Hub lists connected agent apps with "Revoke access": AlUmmahNowAuth#584 (approved 2026-12-03 (Lawh), merged 2026-12-05).

Turning the MCP server on, in order: merge AlUmmahNowAuth#576 and #581 (Auth releases on merge), merge AlUmmahNow#2264, run **Provision generated secrets** (env `all`) for `mcp-state-key`, merge AlUmmahNow#2265, release, then per env `rotate-client-secret.ts --db <auth D1> --client aun-mcp-gateway --store-secret <store id>:mcp-gateway-client-secret[-qa|-stage]`. Until then every exchange is refused and tools answer `service_unavailable`. Add `--token-url https://auth[.qa|.stage].alummahnow.net/token --auth-only` to check the new secret. The gateway's client may only use the token exchange, so Auth answers 403 `unauthorized_client` once the secret passes, and 401 `invalid_client` when it is wrong (AlUmmahNowAuth#589). Done for QA and stage on 2026-12-03. A real exchange also needs `AGENT_ACCESS` on in that environment's Auth.

### End-to-end check

The release spec `apps/web/e2e/release/agent-mcp.spec.ts` (AlUmmahNow#2296) runs one real agent sign-in and tool call against a deployed environment: `release-e2e.yml` with `env` = `qa` or `stage` and `spec` = `agent-mcp`. Its steps:

1. An admin allows agents for a fresh run account (`PUT /api/content/users/:id/agent-access`, override `allow`, with a reason).
2. The account signs in as `aun-cli`: `/authorize` with PKCE, `resource=https://mcp.<env>.alummahnow.net/mcp` and a loopback redirect on a free port. It allows the app on the consent screen. Auth sends the code to the loopback listener, and the code becomes a token whose `aud` is only the gateway.
3. It calls the read-only tool `aun_whoami` through the gateway. The gateway exchanges the token at Auth as `aun-mcp-gateway` and calls the videos API. With the `agentAccess` switch on, the answer names the account and `aun-cli`. With it off, the videos API's gate answers 404 `feature_off`, which shows the exchange worked (a failed exchange is a 401 or `service_unavailable`).
4. The account signs out of all devices (Auth `/account/sign-out-all`). The same call is refused with 401 within 90 seconds, and the refresh token no longer works.
5. Cleanup: the override goes back to none and the run account is erased (the run's teardown checks it is gone).

A manual QA run (`release-e2e.yml` dispatched with `env=qa`, AlUmmahNow#2297) also gets the seeded QA super admin (`qa-superadmin`, the admin E2E suite's account, password from the `QA_SEED_PASSWORD` secret). When the switch is off, that account turns `agentAccess` on for the run with `PUT /api/features/agentAccess`, step 3 checks the full `aun_whoami` answer plus a second read-only tool, `aun_list_channels`, and cleanup puts the switch back as it was. Stage and release runs never get that account.

Revocation is checked through sign-out everywhere. The per-app Revoke access in Account Hub (AlUmmahNowAuth#584) was approved 2026-12-03 (Lawh), merged 2026-12-05.

| Date | Env | Run | Result |
|---|---|---|---|
| 2026-12-03 | QA | 47238270335, 47238952149 | Pass. The `agentAccess` switch is off, so step 3 got the gate's `feature_off`; the refusal after sign-out and the dead refresh token passed; run accounts erased |
| 2026-12-03 | QA, switch on for the run | 47245367089 | Pass. The QA super admin turned `agentAccess` on; `aun_whoami` answered for the run account as `aun-cli`, `aun_list_channels` answered; after sign-out everywhere the call was refused with 401 within 90 seconds and the refresh token failed; the switch went back to off, the override was cleared and the run accounts were erased |
| 2026-12-03 | stage | 47238873362 | Not run yet. Stage has Auth's agent access on, but not the videos agent backend (AlUmmahNow#2257) or the gateway: step 1 got 404 and `mcp.stage` doesn't exist. Both reach stage with the next release tag, whose stage E2E runs this spec; run accounts erased, nothing written |

---

## 1. Goal, Personas & Non-Goals

Enable AI assistants and scripts to run Al Ummah Now creator workflows end to end on behalf of an authenticated creator, through two interfaces sharing **one typed API surface**:

1. **Remote MCP Server (`mcp.alummahnow.net/mcp`)** — implements the latest [MCP `2026-07-28` specification](https://modelcontextprotocol.io/specification/2026-07-28/changelog) over stateless Streamable HTTP (`POST /mcp`, `server/discover`, `Mcp-Method`/`Mcp-Name`, MRTR `InputRequiredResult`, `ttlMs` / `cacheScope`, OAuth 2.1 + PKCE + CIMD) with KV-backed `2025-11-25` compatibility for current hosted clients ([§4.1](#41-mcp-2026-07-28--2025-11-25-compat-claude--chatgpt-requirements)), plus a local `stdio` bridge (`aun mcp`) for coding agents.
2. **Official CLI (`@al-ummah/cli`, binary `aun`)** — scriptable CLI mirroring every Studio operation for terminal automation, chunked resumable TUS uploads, and local pipelines.

**Full "Drive the Studio App" Parity:** Covers everything creators and channel teammates do across Web Studio ([AUN-CREATOR-STUDIO](AUN-CREATOR-STUDIO-web-creator-studio.md)), Mobile Studio ([E18](E18-studio-mobile.md)), and Desktop Studio ([E19](E19-studio-desktop.md)): channel management (excluding permanent channel delete), ownership move offers, team members and personal invites, uploads (TUS + async URL pull + batch), thumbnails, Shorts, metadata, chapters, captions/translations/Quran editions, binary multi-audio tracks, publish/schedule/premieres, playlists, live streams & chat moderation, comments moderation & blocks, community posts/media & scholar cards, private video study notes, analytics & retention, brand kit & upload defaults, YouTube import, social connections/autopost/webhooks, scholar site pages, and 30-day video soft delete/restore (no permanent deletes).

### 1.1 Target Personas

| Persona | Primary Client | Main Workflows |
|---|---|---|
| **Creator using an AI assistant** | Claude Connectors, ChatGPT Apps | Pull or upload a recording, draft chapters/tags/captions, check analytics, hold or reply to comments, confirm schedule/publish |
| **Technical creator / media team** | `aun` CLI in shell/CI, Claude Code / Codex (`aun mcp`) | Resumable TUS batch uploads of long recordings, synced thumbnails/subtitles/audio tracks, scripted playlist curation, `--json` pipelines |
| **Scholar / institution migrating archives** | `aun` CLI + Remote MCP | Async URL pull from institutional archives, YouTube import setup, Quran edition & Arabic/English translation drafts, release schedules |

### 1.2 Explicit Non-Goals

- **No shared/static API keys:** Every call runs as an individual signed-in user through AlUmmahNowAuth OAuth 2.1 with explicit consent and per-client revocation.
- **No viewer-only social automation:** Agents do not subscribe/unsubscribe to channels, like/dislike videos or posts, vote in polls, set viewer **live reminders** (`POST/DELETE /api/live-streams/:id/reminders` in `apps/api-videos/src/endpoints/live/liveReminders.ts`), or post viewer comments on other channels (Studio replies/moderation and channel community posts are in scope).
- **No admin/payment mutations:** No `admin-api` routes, billing/monetisation setup ([D4](decisions.md#d4-monetisation)), or approval-workflow bypasses ([AUN-WORKFLOWS](AUN-WORKFLOWS-approval-workflows.md)).
- **No permanent deletes:** Agents can only soft-delete videos (30-day restore). Permanent video deletion (`DELETE /api/videos/:id/permanent`, `bulk-purge`) and permanent channel deletion (`DELETE /api/channels/:id`) stay in Web/Native Studio and Admin only (`AGT-D10`).
- **No unmoderated auto-publishing:** Agents never bypass [AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md) or [E28](E28-ai-moderation.md); AI never deletes content.
- **No Stripe / no always-on infrastructure:** Stay serverless on Cloudflare Workers, D1, KV, R2, Queues, and existing Containers ([O1](decisions.md#o1-cost-conscious-design)). Never mention internal budget caps.

---

## 2. Fixed Platform Constraints (Owner Decisions)

| Constraint | Wiki / Code Source | Enforcement in `AUN-AGENTS` |
|---|---|---|
| **Creator tiers** | [O47](decisions.md#o47-uploads-are-open-to-every-account), [CHAT-CREATOR-TIERS](CHAT-CREATOR-TIERS-creator-tiers.md), `packages/shared-types/src/creator-tiers.ts` | Agent access requires both caller capability (`CreatorTier.agentAccess` or `creator_agent_overrides`) and master feature switch (`agentAccess`, default `false`). |
| **Hidden when off** | [Product rules](../guides/product-rules.md), [AUN-FEATURES](AUN-FEATURES-feature-switches.md), [O39](decisions.md#o39-one-features-page-server-enforced), `features.ts` | Read `GET /api/me/features`. While `agentAccess` is `false`, Studio/Profile UI hides all agent links and API/MCP routes return `404 feature_off` with zero upsell text. |
| **Auth / Video role separation** | [Authentication](../guides/authentication.md), [Roles](../guides/roles.md), [AUN-CHANNEL-ROLES](AUN-CHANNEL-ROLES-channel-roles.md), `channel-roles.ts` | AlUmmahNowAuth issues identity and OAuth scopes only and depends on zero apps. Channel roles (`owner`/`admin`/`editor`/`moderator`) stay in `api-videos` R2 channel records and are evaluated live per request. |
| **Always async with DLQ** | [O26](decisions.md#o26-always-async-with-admin-visible-errors), `apps/api-videos/src/lib/admin/jobs.ts` | Heavy operations (URL pull, transcoding, captions, translations, playlists, YouTube import) run via Cloudflare Queues with retries + DLQ and per-job visibility in Admin Troubleshooting. |
| **Soft delete only (30 days)** | [Data lifecycle](../guides/data-lifecycle.md), `apps/api-videos/src/lib/videoTrash.ts` | Single-video delete uses soft delete (`admin_deletions`, 30-day restore) with no extra prompt. Bulk soft delete requires confirmation. Permanent deletion (videos and channels) is disabled for agents and stays in Studio and Admin only (`AGT-D10`). |
| **Moderation parity & safety** | [AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md), [E28](E28-ai-moderation.md) | Agent uploads enter the exact same pre-publication review and AI safety pipeline as Studio uploads. AI only holds; humans decide. |
| **Provenance & audit** | [AUN-ORIGIN](AUN-ORIGIN-request-origin.md), `request-origin.ts`, `admin-audit.ts`, `/api/channels/:id/audit` | Every write records `"via <client name>"` / `«عبر <client name>»` from verified OAuth client identity, shown in Studio and Videos Admin Audit. |
| **Bilingual EN & AR rules** | [Copy tone](../guides/copy-tone.md), [Numbers & dates](../guides/numbers-and-dates.md), [Glossary](../guides/glossary.md) | All tool metadata, elicitation prompts, consent copy, and errors ship in `en` and `ar`, using `مرئي / مرئيات` and Eastern Arabic digits `٠–٩` (`ar-u-nu-arab`, no grouping). |

---

## 3. Architecture & Shared API Surface

```
  Claude / ChatGPT              Coding Agent (IDE)             Scripts / CI / Terminal
  (Streamable HTTP +            (stdio via `aun mcp`           (`aun` CLI + OS Keychain
   OAuth 2.1 + MRTR/UI)          bridging to apps/mcp)          + TUS 50 MB chunks)
           |                              |                              |
           v                              v                              |
  +-----------------------------------------------+                      |
  | apps/mcp                                      |                      |
  | - mcp.alummahnow.net / mcp.{qa,stage}.*       |                      |
  | - POST /mcp (2026-07-28 + KV 2025-11-25)      |                      |
  | - /.well-known/oauth-protected-resource/mcp   |                      |
  | - MRTR InputRequiredResult + ui:// MCP Apps   |                      |
  | - /connect?e=... phishing-bound OAuth relay   |                      |
  +-----------------------+-----------------------+                      |
                          | Service Binding (API_VIDEOS)                 | Direct HTTPS
                          | + RFC 8693 exchanged token                   | (aud = videos.api)
                          |   (aud=videos.api, act.sub=mcp)              |
                          v                                              v
  +------------------------------------------------------------------------------------+
  | apps/api-videos (videos.api.alummahnow.net / videos.api.{qa,stage}.alummahnow.net) |
  | - OpenAPI (/api/openapi.json) -> shared generated SDK (`packages/api-client`, new) |
  | - OAuth JWT + Audience + client_id Revocation + Scopes + bot-protection agent gate |
  | - `requireFeature('agentAccess')` + caller gate + live owner/member `channelId`    |
  | - Resumable TUS (/api/videos/tus) + Async URL Pull (/api/videos/upload/pull)       |
  +-----------------------------------------+------------------------------------------+
                                            | Enqueues jobs / writes R2 / reads D1
                                            v
                   Cloudflare Queues + DLQ -> apps/processor + apps/media (FFmpeg)
                   R2 (originals/hls/channels) · D1 (audit/jobs/tiers/search)
                   KV (`IDEMPOTENCY_KV`, `MCP_SESSIONS_KV`, `TOKEN_REVOCATIONS`, kill-switch)
```

### 3.1 Workers, Packages & Environment Hostnames

Hostnames follow [Environments](../guides/environments.md) (`.qa.` / `.stage.` after the service label):

| Component | Repo & Path | QA / Stage / Prod Host | Responsibility |
|---|---|---|---|
| **Remote MCP Worker** *(new)* | `AlUmmahNow/apps/mcp` | `mcp.qa.alummahnow.net` · `mcp.stage.alummahnow.net` · `mcp.alummahnow.net` | Streamable HTTP `POST /mcp` (`2026-07-28` stateless primary; KV-backed `2025-11-25` compat), PRM metadata, `server/discover`, JWT + `aud` + scope verification, dynamic `tools/list`, MRTR `InputRequiredResult`, `/connect` phishing-safe OAuth relay, `ui://` MCP Apps. No Durable Objects ([O1](decisions.md#o1-cost-conscious-design); `AGT-D1`, `AGT-D13`). |
| **Shared API Client** *(new)* | `AlUmmahNow/packages/api-client` | Internal workspace package | TypeScript client generated from `api-videos` `/api/openapi.json` ([AR-1](AR-1-api-roadmap-phase-1.md)), shared by `apps/mcp` and `packages/cli` so endpoints, schemas, and `ApiErrorBody` handling never diverge. |
| **Official CLI** *(new)* | `AlUmmahNow/packages/cli` | `@al-ummah/cli` (`aun`) | Node 22+ TypeScript CLI distributed via npm, Homebrew, and GitHub releases: Studio subcommands (`aud=https://videos.api.alummahnow.net`), chunked TUS uploader, and `aun mcp` pure `stdio` bridge to `apps/mcp`. |
| **Core Video API** | `AlUmmahNow/apps/api-videos` | `videos.api.{qa,stage,}.alummahnow.net` | Canonical enforcement: `agentAccess` switch, caller `agentAccess`/override gate, owner tier quotas, JWT `aud` + `scope` + `client_id` revocation, `m2m: true` `RequestOrigin`, async URL pull, `"via <client name>"` audit. |
| **Ingest Queue / Processor** | `AlUmmahNow/apps/processor` + `apps/media` | Internal workers/container | Async URL-pull multipart ingest into R2 originals (`VIDEO_INGEST_PULL_QUEUE` + `VIDEO_INGEST_PULL_DLQ`), then `planIngest()` -> `enqueueTranscode` (`TRANSCODE_QUEUE`) -> `apps/media` `handleTranscodeStart` + AI moderation (`E28`) + review (`AUN-VIDEO-REVIEW`). (`VideoUploadCompleted` -> `apps/processor` pushes realtime status only.) |
| **Auth & Consent** | `AlUmmahNowAuth/apps/auth`, `openauth` | `auth.{qa,stage,}.alummahnow.net` | Consent UI (`prompt=consent`), top-level `client_id` + `scope` on user access tokens, RFC 8707 `resource` -> `aud`, RFC 9207 `iss`, RFC 8693 token exchange (`apps/mcp` confidential client), open CIMD resolution + audited client/domain denylist (kill switch), per-client revocation `c:<user_id>:<client_id>` mirrored to KV. *(Critical path requires an `openauth` release + `AlUmmahNowAuth` version bump.)* |
| **Account Hub** | `AlUmmahNowAuth/apps/profile` | `profile.auth.{qa,stage,}.alummahnow.net` | Lists connected OAuth agents/CLI clients, granted scopes, last-used timestamp, and one-click revoke ([AUTH-ACCOUNT-HUB](AUTH-ACCOUNT-HUB-account-hub.md) §B4). |

### 3.2 Solving Bot Protection, Audience & CORS in `api-videos`

1. **`scriptedClientBlock()` & `requireHuman()` (`apps/api-videos/src/middleware/bot-protection.ts`):** In production with `TURNSTILE_MODE=enforce`, `BAD_AGENT` User-Agents receive `403 forbidden_client`, and `requireHuman()` blocks `POST` comments, community posts, live chat, and reports without Turnstile unless `client` is in `NATIVE_CLIENT_IDS`.
   - **Spec:** Extend `bot-protection.ts` / `lib/bot-guard.ts` to allow **verified agent requests**: requests bearing a valid Auth JWT (`aud=https://videos.api.alummahnow.net`, top-level `client_id` or `act.client_id` belonging to a pre-registered client or a valid CIMD client not blocked by the client/domain denylist, plus `X-AUN-Client: aun-mcp/<ver>` or `aun-cli/<ver>`). Never trust headers without JWT proof.
   - Verified agent calls bypass the unauthenticated script UA block and Turnstile UI, and pass instead through dedicated Edge Rate Limiting bindings (`AGENT_READ_LIMITER`, `AGENT_WRITE_LIMITER` matching the `*_LIMITER` naming in `apps/api-videos/wrangler.jsonc`), `agentAccess` switches, and per-client kill switches. Unauthenticated scripted requests keep `403 forbidden_client`.
2. **`checkAudience` & `AUD_MODE=enforce` (`packages/shared-types/src/token-audience.ts:124-128`, `middleware/auth.ts:100`):**
   - `token-audience.ts` currently holds a static UUID allowlist (`FIRST_PARTY_CLIENT_IDS`) and `audienceMode()` defaults unset values to `'log'`.
   - **Hard invariant & launch prerequisite:** (a) Hard-reject tokens whose `aud` equals `https://mcp.{qa,stage,}.alummahnow.net/mcp` on `api-videos` **unconditionally in all `AUD_MODE`s (`off`, `log`, `enforce`)** as a pre-check in `middleware/auth.ts`; (b) make **`AUD_MODE=enforce`** a mandatory launch prerequisite on `api-videos` and `apps/mcp`; and (c) extend `token-audience.ts` `checkAudience` to allow first-party UUIDs plus `https://videos.api.alummahnow.net` (and QA/stage equivalents).
   - `apps/mcp` exchanges the user's `aud=mcp` token at `auth.alummahnow.net` via RFC 8693 ([§4.2](#42-closing-auth-gaps-alummahnowauth--openauth)) for an access-only `aud=https://videos.api.alummahnow.net` token before calling `API_VIDEOS`. Direct CLI calls authenticate directly with `resource=https://videos.api.alummahnow.net`.
3. **CORS (`apps/api-videos/src/index.ts:184-190` and `apps/mcp`):**
   - `apps/api-videos/src/index.ts:186` currently permits `['Content-Type', 'Authorization', 'X-Requested-With', 'X-Turnstile-Token', 'X-AUN-Bot-Bypass', 'channelId', 'userId', 'Tus-Resumable', 'Upload-Length', 'Upload-Metadata', 'Upload-Offset', 'Upload-Defer-Length', 'Upload-Concat', 'X-App-Locale', 'If-None-Match']` with `credentials: false`. Neither `X-AUN-Client` nor `If-Match` is allowed today.
   - Add **`X-AUN-Client`**, **`If-Match`**, and **`Idempotency-Key`** to `api-videos` `allowHeaders`, and add explicit host MCP App sandbox origin support in `allowOrigin` for `ui://aun/uploader` direct TUS uploads using Bearer `uploadToken` (keeping `credentials: false`).
   - On `apps/mcp`, allow `Mcp-Method`, `Mcp-Name`, `Authorization`, `X-App-Locale`, `MCP-Protocol-Version`, and (for `2025-11-25` compat sessions) `Mcp-Session-Id`.

---

## 4. Authentication, OAuth 2.1, Consent, Roles & Revocation

### 4.1 MCP (`2026-07-28` + `2025-11-25` Compat), Claude & ChatGPT Requirements

Verified `2026-12-02` against primary specifications ([MCP `2026-07-28` Changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog), [Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), [Discovery](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery), [Claude Connector Building](https://claude.com/docs/connectors/building/index), [Claude Connector Auth](https://claude.com/docs/connectors/building/authentication), [Claude Code MCP](https://code.claude.com/docs/en/mcp), [OpenAI Plugins MCP Server](https://developers.openai.com/plugins/build/mcp-server), [OpenAI Plugins Auth](https://developers.openai.com/plugins/build/auth)):

1. **Why Dual-Era Support Is Required Today & How It Stays Stateless/DO-Free (`AGT-D13`):**
   - As of `2026-12-02`, hosted `claude.ai` connectors ([Claude Building Docs](https://claude.com/docs/connectors/building/index)) target `2025-03-26` / `2025-06-18` / `2025-11-25` (`2026-07-28` only for beta file transfers); ChatGPT Apps ([OpenAI MCP Server Docs](https://developers.openai.com/plugins/build/mcp-server)) show SDK 1.x (`initialize`, `Mcp-Session-Id` / `stateless_http=True`); and [Claude Code](https://code.claude.com/docs/en/mcp) runs both v1 (`2025-11-25`) and v2 (`2026-07-28`), falling back cleanly to `2025-11-25` when `initialize` is used. Dropping `2025-11-25` would break ChatGPT and legacy Claude clients (`"Legacy clients have no fall-forward mechanism"` per [MCP Versioning](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)).
   - **Recommended Transport Architecture (`apps/mcp`):**
     - **Era negotiation (`MCP-Protocol-Version` & `server/discover`):** Detect era per request from the `MCP-Protocol-Version` header (or `_meta.io.modelcontextprotocol/protocolVersion` / `initialize`). `server/discover` advertises `supported: ["2026-07-28", "2025-11-25"]`; any unsupported version returns HTTP `400` JSON-RPC **`UnsupportedProtocolVersionError` (`code: -32022`)**.
     - **Primary (`2026-07-28`):** Stateless `POST https://mcp.alummahnow.net/mcp` (`server/discover`, per-request `_meta.io.modelcontextprotocol/*`, headers `Mcp-Method` and `Mcp-Name`, `resultType: "complete" | "input_required"` MRTR). No sessions or `Mcp-Session-Id`.
     - **Legacy Compatibility (`2025-11-25`, DO-free):** Stateless legacy `2025-11-25` clients that never call `initialize` (e.g., ChatGPT `stateless_http=True`) run stateless `2025-11-25` semantics plus `confirmToken` directly via `MCP-Protocol-Version: 2025-11-25`. Clients that do open with `initialize` receive a random `Mcp-Session-Id` stored in **`MCP_SESSIONS_KV`** (`1h` sliding TTL) holding `{ sub, clientId, protocolVersion: '2025-11-25', clientCapabilities }`, checked against `token.sub` on every call; `DELETE /mcp` deletes the KV entry (`204 No Content`). `GET /mcp` returns **`405 Method Not Allowed`** (disabling unsolicited standalone server-push SSE sockets so Workers need no Durable Objects). Because `2025-11-25` cannot complete server-initiated `elicitation/create` across separate HTTP POSTs without a stateful Durable Object, confirmed writes on `2025-11-25` use a **two-step `confirmToken` flow** (dry-run preview stores `{ confirmToken, sub, tool, argsHash }` in `IDEMPOTENCY_KV` for 10 min; caller retries with `confirm_token`) alongside host tool confirmation and MCP Apps.
2. **Protected Resource Metadata (`RFC 9728`) & Path to Wider Scopes:**
   - Canonical `resource` includes the path: **`https://mcp.alummahnow.net/mcp`** (`https://mcp.{qa,stage}.alummahnow.net/mcp`).
   - Serve `GET https://mcp.alummahnow.net/.well-known/oauth-protected-resource/mcp` (and root `/.well-known/oauth-protected-resource` fallback):
     - `resource`: `"https://mcp.alummahnow.net/mcp"`
     - `authorization_servers`: `["https://auth.alummahnow.net"]` (primary issuer first)
     - `scopes_supported`: **all resource scopes** from §4.3 (`videos:read videos:write videos:publish videos:delete captions:write playlists:write live:write comments:moderate analytics:read channels:read channels:write social:write sites:write import:write` — **never `offline_access`**)
     - `bearer_methods_supported`: `["header"]`, `resource_documentation`: `"https://alummahnow.dev/en/agents/"`
   - Initial unauthenticated `/mcp` returns **`401 Unauthorized`** with `WWW-Authenticate: Bearer resource_metadata="https://mcp.alummahnow.net/.well-known/oauth-protected-resource/mcp", scope="videos:read channels:read"`.
   - **Step-up path to wider scopes:** Consent UI allows choosing scopes (default read or full requested set). When a caller holding narrow scopes hits a higher-privilege tool (or queries `aun_whoami`, which stays visible to show granted vs missing scopes), **`apps/mcp` returns HTTP `403 Forbidden` with standard RFC 6750 header `WWW-Authenticate: Bearer error="insufficient_scope", scope="<current + required scopes>", resource_metadata="https://mcp.alummahnow.net/.well-known/oauth-protected-resource/mcp"`**, AND (for tool-level JSON-RPC challenges in ChatGPT/host UIs) `isError: true` + **`_meta["mcp/www_authenticate"]`** carrying the identical `Bearer ...` challenge string ([OpenAI Auth Docs](https://developers.openai.com/plugins/build/auth)).
3. **Authorization Server Metadata (`RFC 8414` / OIDC Discovery):**
   - `openauth/packages/openauth/src/discovery.ts:36,42` advertises `"token"` in `response_types_supported` and `"implicit"` in `grant_types_supported` for existing legacy flows; OAuth 2.1 agent/MCP/CLI flows never use `implicit` or `response_type=token` (PKCE `authorization_code` + `device_code` only).
   - **Discovery output changes in `discovery.ts`:** Keep existing `"implicit"` and `"token"` entries untouched so first-party callers remain unchanged, and add:
     - `client_id_metadata_document_supported: true`
     - `token_endpoint_auth_methods_supported`: include `"none"` (required with CIMD for Claude), `"client_secret_basic"`, `"client_secret_post"`, and `"private_key_jwt"` (when signature assertion support is wired)
     - `grant_types_supported`: add `"urn:ietf:params:oauth:grant-type:token-exchange"`
     - `code_challenge_methods_supported: ["S256"]`
     - `authorization_response_iss_parameter_supported: true` (RFC 9207)
     - `scopes_supported`: `openid`, `profile`, `email`, `offline_access` (kept in AS metadata so Claude requests `offline_access`) + all §4.3 resource scopes.
4. **OAuth 2.1 + PKCE (`S256`) + Resource Indicators (`RFC 8707`):** Mandatory PKCE `S256` ([AUTH-R2](AUTH-R2-auth-oauth.md)). `/token` accepts `application/x-www-form-urlencoded` and meets Claude's 10s (`/authorize` / token) and 30s (refresh) timeouts.
5. **Client Registration Strategy (`AGT-D3`):**
   - **Pre-registered clients (`oauth_clients`):** `aun-cli` (`127.0.0.1` loopback + RFC 8628 `device_code`), `apps/mcp` confidential token-exchange client, Claude (`https://claude.ai/api/mcp/auth_callback`), and ChatGPT (`https://chatgpt.com/connector_platform_oauth_redirect`).
   - **Open CIMD (`AGT-D3`):** Any third-party app that publishes a valid metadata document at an HTTPS URL `client_id` may connect (including Claude `https://claude.ai/oauth/claude-code-client-metadata` and ChatGPT `https://chatgpt.com/oauth/client.json` / `https://chatgpt.com/oauth/{callback_id}/client.json`), with **no admin approval allowlist**. Safe open-CIMD protections are mandatory:
     - **Spec-strict document validation:** Fetch over HTTPS only (SSRF guard blocking private/loopback/link-local/metadata IPs & raw IP literals), require `<=3s` fetch timeout and `<=32 KB` body limit, cache in KV, require JSON `client_id` to strictly equal the document URL, and enforce exact `redirect_uris` matching (accepting port-agnostic `http://localhost/callback` and `http://127.0.0.1/callback` for native clients).
     - **Consent clarity:** Auth's bilingual consent screen displays the client's verified domain prominently and flags both loopback redirects and unverified/unknown third-party clients.
     - **Tier gating & user revocation:** Agent access stays gated per creator tier/override (`AGT-D4`) and channel role, and every granted client is revocable per user (`c:<user_id>:<client_id>`).
     - **Admin client/domain denylist (kill switch):** Admins can block any `client_id` or domain via a denylist (not an allowlist). Blocks are enforced at both **Auth** and **`apps/mcp`**, and every change is recorded in `admin_audit_log`.
   - **Open DCR (`RFC 7591`):** Permanently disabled (`registration_endpoint` omitted); re-enabling requires an explicit ADR.
6. **Tool Auth Annotations & Secondary OAuth:** Include `securitySchemes: [{ type: "oauth2", scopes: [...] }]` and `_meta["securitySchemes"]`, tag `aun_whoami` with `_meta["openai/profile"]: true`, and never use URL elicitation for primary Al Ummah Now login.

### 4.2 Closing Auth Gaps (`AlUmmahNowAuth` & `openauth`)

Code inspection identified **eight specific gaps** across `AlUmmahNowAuth` and `openauth` (note the critical deployment path: `openauth` npm release -> `AlUmmahNowAuth` dependency bump -> deploy Auth -> deploy `apps/mcp` / `api-videos`):

1. **Consent Screen & Stored Grants (`AlUmmahNowAuth/apps/auth/src/routes/authorize.ts:179-186` currently returns `501` for `prompt=consent`):**
   - Implement bilingual Fawanees consent UI (`en`/`ar`, RTL) backed by `alummahnow_agent_consents` in Auth D1.
   - Prominently display verified client domain/name, **redirect URI hostname**, an explicit warning banner on unknown/unrecognized third-party CIMD clients, and a loopback warning on `localhost` / `127.0.0.1` redirects ([Claude Auth Docs](https://claude.com/docs/connectors/building/authentication#callback-urls)). Never query `api-videos` from Auth ([Authentication](../guides/authentication.md)).
2. **Top-Level `client_id`, `scope` & `locale` Claims on User Access Tokens (`openauth` `access-token-claims.ts:11-34` & `issuer.ts:1326-1358`):**
   - Currently `access-token-claims.ts` reserves `"client_id"` and `"scope"` (`RESERVED` set), and `issuer.ts` only handles `scope` on `client_credentials` without emitting `client_id` or `scope` on user tokens.
   - Update `openauth` `issuer.ts` to validate and preserve user `scope` across `authorization_code`, `device_code`, and `refresh_token` grants, emit top-level **`client_id`** (`value.clientID`), **`scope`**, and **`locale`** (`en` | `ar`) on issued JWT access tokens, and register all §4.3 scopes in `AlUmmahNowAuth/packages/auth-contract/client-scopes.ts`.
3. **RFC 8707 `resource` -> `aud` Binding (`openauth/packages/openauth/src/issuer.ts:1332` & `packages/shared-types/src/token-audience.ts`):**
   - Replace `aud: value.clientID` (`issuer.ts:1332`) with strict RFC 8707 `resource` validation against registered canonical resource URIs (`https://mcp.{qa,stage,}.alummahnow.net/mcp`, `https://videos.api.{qa,stage,}.alummahnow.net`), minting `aud = resource` (defaulting to `value.clientID` only for existing first-party non-resource flows).
   - Update `token-audience.ts` `checkAudience`: hard-reject `aud=mcp` on `api-videos` in every `AUD_MODE`; require `AUD_MODE=enforce` at launch; accept `https://videos.api.{qa,stage,}.alummahnow.net` alongside `FIRST_PARTY_CLIENT_IDS`.
4. **RFC 9207 `iss` on Authorization Redirects (`openauth` `issuer.ts:962-963, 2856-2859` & `discovery.ts`):**
   - Append `iss` to all authorization code and error redirect URLs and advertise `authorization_response_iss_parameter_supported: true` in `discovery.ts` (enables ChatGPT's stable `https://chatgpt.com/connector_platform_oauth_redirect`).
5. **Open Client ID Metadata Documents (CIMD) & Client/Domain Denylist:**
   - Implement HTTPS CIMD metadata resolution in Auth (HTTPS only, SSRF-blocked, `client_id` strictly equal to the document URL, strict `redirect_uris` match, `<=3s` timeout, `<=32 KB`, `KV` cached) so any app publishing valid metadata can connect with no approval allowlist.
   - Maintain an admin-managed **client/domain denylist (kill switch)** enforced at both **Auth** (`/authorize`, `/token`) and **`apps/mcp`** (request verification) and audited in `admin_audit_log`, alongside per-tier `agentAccess` gating (`AGT-D4`) and per-client user revocation.
6. **Port-Agnostic Loopback Redirects (`localhost` + `127.0.0.1`):**
   - Support port-agnostic matching for both `http://127.0.0.1/callback` and `http://localhost/callback` for CIMD native clients (`Claude Code`), paired with the §4.2.1 consent host warning.
7. **RFC 8693 Token Exchange (`openauth/packages/openauth/src/issuer.ts:1541-2066` & `:1257`):**
   - `openauth`'s `/token` handler (`issuer.ts:1541-2066`) currently supports only `authorization_code`, `refresh_token`, and `client_credentials` (`device_code` is handled in `openauth/packages/openauth/src/device.ts`, not `/token`), and checks `client.grant_types` only for `client_credentials` (`issuer.ts:1951`). Adding `urn:ietf:params:oauth:grant-type:token-exchange` requires:
     - **(a) Confidential Auth client:** Register `apps/mcp` in `AlUmmahNowAuth/apps/auth/src/confidential-clients.ts`, authenticating at `/token` via `client_secret_basic` or `client_secret_post` using secret `MCP_CLIENT_SECRET` stored in Cloudflare Worker secrets (rotated with dual-secret overlap window matching Auth admin).
     - **(b) Strict grant constraints:** Reject any client whose `grant_types` omits `urn:ietf:params:oauth:grant-type:token-exchange`; verify `subject_token_type = urn:ietf:params:oauth:token-type:access_token`, signature, unexpired `exp`, revocation list, and `subject_token.aud === https://mcp.{qa,stage,}.alummahnow.net/mcp`; enforce requested `scope ⊆ subject_token.scope`; pin target `resource` strictly to `https://videos.api.{qa,stage,}.alummahnow.net`.
     - **(c) Access-only output (not a gap):** `generateTokens()` (`issuer.ts:1257`) already accepts `{ generateRefreshToken: false }` (used at `:1877`). The token-exchange handler simply calls **`generateTokens(ctx, grant, { generateRefreshToken: false })`** so exchanged tokens never mint or persist a refresh token.
     - **(d) RFC 8693 §4.1 `act`, `sid` & `auth_time` claims:** The grant MUST copy **`sid`** and **`auth_time`** from `subject_token` into `generateTokens` (`value.sid`, `value.authTime`) and mint a **fresh `jti`**, because `api-videos` `token-revocation.ts:52,83` evaluates `auth_time ?? iat` and `s:<sid>`. Issued JWT carries `aud: "https://videos.api.alummahnow.net"`, user `sub`, intersected `scope`, `locale`, `client_id` (`subject_token.client_id`), `sid`, `auth_time`, fresh `jti`, and **`act: { sub: "https://mcp.alummahnow.net/mcp", client_id: "<subject_token.client_id>", client_name: "<verified client display name>" }`**.
     - **(e) Caching & fail-closed:** `apps/mcp` caches exchanged `videos.api` tokens in KV keyed by `sha256(subject_token.jti + ":" + scope)` until `min(subject.exp, exchanged.exp) - 30s`; if Auth `/token` fails or times out, `apps/mcp` **fails closed (`503 service_unavailable`)** — never sending `aud=mcp` tokens or identity headers to `api-videos`.
     - **(f) Deployment order:** `openauth` release -> `AlUmmahNowAuth` version bump & deploy -> `apps/mcp` / `api-videos` deploy.
8. **Per-Client Revocation Propagation (`c:<user_id>:<client_id>`) & Role Changes:**
   - Auth already defines per-client revocation via **`clientScopeKey(userId, clientId)`** (`c:<user_id>:<client_id>`) and **`revokeScope(stores, clientScopeKey(userId, clientId), 'client_signed_out')`** (`AlUmmahNowAuth/apps/auth/src/revocation/revocation-list.ts:208,212`, used by `install-routes.ts:79`), but `revokeScope` at `:241-251` currently mirrors only `s:` keys into `TOKEN_REVOCATIONS` KV (leaving `c:` keys in D1 only).
   - **Spec:** Extend `revokeScope` (`revocation-list.ts:241`) to mirror **`c:` keys alongside `s:` keys (`scopeKey.startsWith('s:') || scopeKey.startsWith('c:')`)** into `TOKEN_REVOCATIONS` KV, and update **`isTokenRevoked`** (`token-revocation.ts:83`) across **`api-videos`**, **`admin-api`**, **`websocket-server`**, and **`apps/mcp`** to also look up **`c:<sub>:<client_id>`** (using top-level `claims.client_id`, falling back to `claims.act?.client_id` for exchanged tokens). Both Account Hub's "Revoke access" button and Auth admin's existing client sign-out call this same `clientScopeKey` + `revokeScope(..., 'client_signed_out')` path (~10–30s propagation). Site role changes refresh on `onRefresh` (`refresh-check.ts:61-73` uses `deleted_at`/`status`, `index.ts:681-689` re-reads RBAC roles); channel roles (`channel-roles.ts`) are checked live against R2 on every `api-videos` call.

### 4.3 OAuth Scopes Matrix

| Scope | Grants | Required Live Channel Role / Cap (`channel-roles.ts`) | Risk Tier |
|---|---|---|---|
| `openid profile email offline_access` | Identity claims + 30-day sliding rotating refresh token (AS metadata only; omitted from PRM) | — | Standard |
| `videos:read` | Videos, Shorts, schedules, upload status, chapters, captions, audio tracks, upload defaults, trash list, review state, personal study notes read | `video.view_private` (`owner`, `admin`, `editor`) + public metadata | Read |
| `videos:write` | TUS initiate/resume/complete, async URL pull, thumbnail upload, video metadata, chapters, audio track 10 MB chunk upload, recitation metadata, personal study notes write, review appeal/resubmit | `video.upload` / `video.edit` (`owner`, `admin`, `editor`) | Write |
| `videos:publish` | Publish now, schedule, bulk schedule, create/swap premiere, change an existing non-public video to `public` or `unlisted` | `video.schedule` / `video.edit` + owner tier + review rules | Elevated Write |
| `videos:delete` | Single-video 30d soft delete, restore, bulk soft delete (confirmation required for bulk soft delete; permanent deletion excluded) | `video.delete` (`owner`, `admin`; `editor` own uploads via `canDeleteVideo`) | Destructive |
| `captions:write` | Upload `.srt`/`.vtt`/`.sbv` (<= `MAX_SUBTITLE_FILE_SIZE` 1 MB), transcribe & translate jobs (`captionMinutesMonth` + grants), caption drafts, AI title suggestions, Quran editions | `video.edit` (`owner`, `admin`, `editor`) | Metered Write |
| `playlists:write` | Playlists CRUD, add/remove/bulk/reorder items, upload-adds, job polling | `playlist.manage` (`owner`, `admin`, `editor`) | Write |
| `live:write` | Live streams CRUD, masked/revealed RTMP ingest, start/end stream, chat settings | `live.manage` (`owner`, `admin`) + live tier | Elevated Write |
| `comments:moderate` | Comments inbox, approve/hold/pin/heart/reply/delete, bulk moderation, live chat moderation, commenter blocks | `comment.moderate` / `live.moderate` (`owner`, `admin`, `moderator`) | Moderate |
| `analytics:read` | Channel overview, top content, metrics timeseries, video analytics, retention curves, CSV export | `analytics.view` (`owner`, `admin`) | Read |
| `channels:read` | Accessible channels, team members, personal channel invites inbox, move offers, channel audit log, brand kit/assets, upload defaults | `members.view` / `channel.view_private` (`owner`, `admin`; `editor`/`mod` see own role) | Read |
| `channels:write` | Channel profile, avatar/cover, handle (owner), sections, tabs, team invites & non-owner role changes, invite accept/decline, ownership move offers, brand kit/assets, upload defaults (permanent channel delete excluded) | `channel.edit` / `members.manage` / `members.manage_admins` / `channel.handle` | Destructive / Admin |
| `social:write` | Community posts CRUD, community image/GIF upload, scholar cards, social connect/confirm/accounts, templates, deliveries, webhooks, share-kit | `post.manage` / `channel.edit` | Write |
| `sites:write` | Scholar site settings, preview, pages CRUD, page revisions restore (`sites.router.ts`) | `channel.edit` | Write |
| `import:write` | YouTube import `/connect`-bound Google OAuth, selection, playlist matches, start/retry/cancel, link-back CSV | `video.upload` + owner tier | Elevated Write |

### 4.4 CLI Authentication, `aun mcp` & Credential Storage

1. **`aun auth login` (CLI Direct):** Opens system browser with RFC 8252 `127.0.0.1:<port>/callback` PKCE `S256` flow targeting `resource=https://videos.api.alummahnow.net` (or `--device` RFC 8628 in headless SSH/CI). Multi-profile via `--profile <name>` and `--env qa|stage|prod`.
2. **`aun auth login --mcp` & `aun mcp`:** `aun mcp` is a **pure `stdio`-to-Streamable-HTTP bridge to `mcp.alummahnow.net/mcp`**. It authenticates with `resource=https://mcp.alummahnow.net/mcp` stored in its **own OS keychain entry per profile** (`aun:<profile>:mcp`, separate from `aun:<profile>:api`).
   - Run `aun auth login --mcp` explicitly beforehand (or on first interactive TTY run of `aun mcp`; if stdin/stdout has no TTY and no valid `:mcp` session exists, `aun mcp` fails immediately instructing the user to run `aun auth login --mcp`).
   - `aun mcp` refreshes expired `:mcp` access tokens **strictly in-process in memory** (saving rotated refresh tokens back to `:mcp` keychain, never emitting tokens over stdio).
3. **OS Keyring & Headless Encrypted Storage:** Tokens live in OS credential storage (`macOS Keychain`, `Linux Secret Service`, `Windows Credential Manager`). On headless servers without a keyring, `~/.config/alummahnow/credentials.enc` (`0600`) encrypts payloads using either an **OS-keychain-wrapped master key or a passphrase read from `$AUN_KEYRING_PASSPHRASE`** (failing closed if neither exists — never storing a key file beside credentials where coding agents can read it).
4. **No Raw Token Output:** Forbid `aun auth token --print` or any subcommand/flag printing raw access or refresh tokens to stdout.

---

## 5. Acting Channel, Parity Surface (MCP Tools, CLI, Resources, Apps)

### 5.1 Explicit Per-Call Acting Channel

Web Studio uses `"Acting as"` ([Help & tour](../guides/help-and-tour.md)); `api-videos` reads `channelId` (`channelIdMiddleware`). `apps/mcp` holds **no mutable active channel on the server**:
- If `channel_id` is omitted on a channel-scoped call and the user accesses **1 channel**, default to it.
- If the user accesses **>1 channel**: **MCP returns MRTR `InputRequiredResult` Form** listing those channels so the user selects one (`confirmToken` on `2025-11-25`); **CLI exits `2` and prints available channel IDs and `@handle`s** (or reads `--channel <id|@handle>`, `$AUN_CHANNEL`, or client profile default).
- Personal endpoints (`/api/upload-defaults`, `/api/library/notes*`, `/api/channel-invites*`, `/api/youtube-import/*`) run under user scope (`sub`) with no `channelId` header.

### 5.2 Shared Tool & CLI Surface (Full Studio Parity)

All MCP tools use names `<=64` chars, declare `annotations`, ChatGPT `securitySchemes`, accept optional `idempotency_key` (stored 24h in **`IDEMPOTENCY_KV`**), and return `resultType: "complete"` or MRTR `"input_required"` (`confirm_token` for `2025-11-25` compat).

#### Group A — Identity, Channels, Team, Invites, Ownership, Brand Kit & Defaults

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Hints (`RO`/`Destr`/`Idem`) & Guards |
|---|---|---|---|---|
| `aun_whoami` | `aun auth whoami` | `GET /api/me/features` + `GET /api/channels/access` + quotas/scopes | `channels:read` | `RO=true, Destr=false, Idem=true`. Always listed; `_meta["openai/profile"]: true` (`id=sub`). |
| `aun_list_channels` | `aun channels list` | `GET /api/channels/access` | `channels:read` | `RO=true, Destr=false, Idem=true` |
| `aun_get_channel` | `aun channels get <ch>` | `GET /api/channels/:id`, `/about`, `/tabs`, `/sections` | `channels:read` | `RO=true, Destr=false, Idem=true` |
| `aun_create_channel` | `aun channels create` | `POST /api/channels` (`createChannel` switch + `maxChannels`) | `channels:write` | `RO=false, Destr=false, Idem=false` |
| `aun_update_channel` | `aun channels update <ch>` | `PUT /api/channels/:id`, `avatar`/`cover`, `tabs`, `sections*` | `channels:write` | `RO=false, Destr=false, Idem=true`. (`DELETE /api/channels/:id` is permanent and excluded; `AGT-D10`.) |
| `aun_list_channel_members` | `aun channels members list <ch>` | `GET /api/channels/:id/members`, `GET /api/channels/:id/audit` | `channels:read` | `RO=true, Destr=false, Idem=true` |
| `aun_manage_channel_members` | `aun channels members <invite\|set-role\|remove\|cancel-invite>` | `POST/DELETE /api/channels/:id/invites*`, `PUT/DELETE /api/channels/:id/members/:userId` | `channels:write` | **`Destr=true`. Confirm required** showing `{ targetUserOrEmail, role, channel }`. **Agents can NEVER set `owner` (`403`).** |
| `aun_manage_channel_invites` | `aun channels invites <list\|accept\|decline>` | `GET /api/channel-invites`, `POST /api/channel-invites/:id/accept`, `/decline` | `channels:read` / `channels:write` | `accept` & `decline` are `Destr=true` + confirmation required. |
| `aun_manage_move_offers` | `aun channels transfer ...` | `GET /api/channels/:id/move-receivers`, `GET/POST /api/channels/:id/move-offers`, `GET/DELETE /api/move-offers*`, `POST /accept`, `/decline` | `channels:read` / `channels:write` | Ownership transfer actions are `Destr=true` + confirmation required. |
| `aun_manage_brand_kit` | `aun studio brand-kit ...` | `GET/PUT /api/studio/brand-kit`, `GET/POST/DELETE /api/studio/assets*` | `channels:read` / `channels:write` | `RO` / `Write` |
| `aun_manage_upload_defaults` | `aun defaults ...` | `GET/POST/PUT/DELETE /api/upload-defaults*` | `channels:read` / `channels:write` | `RO` / `Write` |

#### Group B — Uploads, Resumable TUS, Async URL Pull & Thumbnails

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Notes & Hints |
|---|---|---|---|---|
| `aun_initiate_upload` | `aun videos upload <file>` | `POST /api/videos/upload/initiate` + 50 MB TUS chunks + `/complete` | `videos:write` | Omitting visibility follows channel upload defaults (`GET /api/upload-defaults` or Studio default via `uploadVisibility`); no upload prompt (`AGT-D7`). `structuredContent` holds `videoId`, `tusUrl`. Scoped 15-min `uploadToken` goes **ONLY in `_meta.aunUploadToken`**, never `structuredContent`/`content`. |
| `aun_pull_video_from_url` | `aun videos pull <url>` | **New:** `POST /api/videos/upload/pull` (SSRF check + Queue + DLQ) | `videos:write` | `openWorld=true, RO=false, Idem=true`. Uses `agentAccess` + `uploads` tier quotas; omitted visibility follows channel upload defaults (`AGT-D7`). |
| `aun_initiate_batch_upload` | `aun videos batch-upload <files...>` | `POST /api/videos/upload/batch/initiate` (`MAX_BATCH_SIZE = 15`, `upload-limits.ts:87`) | `videos:write` | `RO=false, Idem=true` |
| `aun_get_upload_status` | `aun videos status <videoId>` | `GET /api/videos/:id/upload-status`, `/upload/resume/:videoId` | `videos:read` | `RO=true, Idem=true` |
| `aun_upload_thumbnail` | `aun videos thumbnail <id> <file\|url>` | `POST /api/videos/:id/thumbnail` (`validateImageBuffer` + `checkThumbnailShape`, max 2 MB, min 320x180) | `videos:write` | CLI uploads multipart; MCP pulls safe HTTPS URL <=2 MB or opens `ui://aun/uploader` (`uploadToken`). |

#### Group C — Videos, Shorts, Metadata, Chapters, Multi-Audio, Scheduling, Notes, Review & Trash

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Hints & Notes |
|---|---|---|---|---|
| `aun_list_content` | `aun videos list` / `shorts list` | `GET /api/channels/:id/content`, `/summary`, `/videos`, `/shorts`, `/deleted-videos` | `videos:read` | `RO=true, Idem=true` |
| `aun_get_video` | `aun videos get <id>` | `GET /api/videos/:id`, `/chapters`, `/recitation`, `/schedule`, `/playback` | `videos:read` | `RO=true, Idem=true` |
| `aun_update_video` | `aun videos update <id>` | `PUT /api/videos/:id`, `PUT /recitation-metadata` | `videos:write` (or `videos:publish` if switching existing video to public) | Switching an existing non-public video to `public` requires `videos:publish` + confirmation (`Destr=false`, MRTR / `confirmToken` / `--yes`). Does not affect new-upload defaults (`AGT-D7`). |
| `aun_set_chapters` | `aun videos chapters set <id>` | `PUT /api/videos/:id/chapters` | `videos:write` | `RO=false, Idem=true` |
| `aun_manage_audio_tracks` | `aun videos audio ...` | `GET/POST/PATCH/DELETE /api/videos/:videoId/audio-tracks*`, `PUT /api/videos/:videoId/audio-tracks/:trackId/upload?offset=N` (raw <=10 MB chunks, `endpoints/audio/upload.ts`), `/complete`, `/detect`, `/retry` | `videos:read` / `videos:write` | CLI streams 10 MB binary chunks (`audio upload`); enforces `audioTracks` switch & `audioTracksPerVideo`. |
| `aun_publish_or_schedule` | `aun videos publish <id>` / `schedule` / `premiere` | `POST /api/videos/:id/publish-now`, `POST/PATCH/DELETE /schedule`, `POST /premiere` | `videos:publish` | Confirmation required when changing an existing video to public via `publish-now` (`premiere_bad_time` 5m..1y). |
| `aun_bulk_videos` | `aun videos bulk <update\|schedule\|delete\|restore>` | `POST /api/videos/bulk-*`, `/bulk/undo`, `POST /api/channels/:id/content/reprocess` | per op | **`bulk-delete` (30-day soft delete) is `Destr=true` + confirmation required.** `bulk-purge` is excluded (`AGT-D10`). |
| `aun_delete_video` | `aun videos delete <id>` | `DELETE /api/videos/:id` (30-day soft delete to Trash) | `videos:delete` | **`Destr=false`, NO confirmation prompt** (30-day recoverable; no `--permanent` flag; `AGT-D10`). |
| `aun_restore_video` | `aun videos restore <id>` | `POST /api/videos/:id/restore` | `videos:delete` | `RO=false, Destr=false, Idem=true` |
| `aun_review_action` | `aun videos review <appeal\|resubmit> <id>` | `POST /api/videos/:id/review/appeal`, `/resubmit` | `videos:write` | Appeals/resubmits held videos; agents cannot self-approve. |
| `aun_manage_notes` | `aun notes <list\|create\|update\|delete\|export>` | `GET/POST/PUT/DELETE /api/library/notes*`, `GET /api/library/notes/export.md` | `videos:read` / `videos:write` | Enforces `studyNotes` switch & `CreatorTier.notesMax` quota. Delete-all is `Destr=true` + confirm. |

#### Group D — Captions, Translations, AI Title Suggestions & Quran Editions

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Notes & Hints |
|---|---|---|---|---|
| `aun_list_captions` | `aun captions list <videoId>` | `GET /api/videos/:videoId/subtitles*`, `/drafts*`, `/jobs`, `/minutes`, `/translated-metadata` | `videos:read` | `RO=true, Idem=true` |
| `aun_upload_captions` | `aun captions upload <videoId>` | `POST /api/videos/:videoId/subtitles` (`.srt`, `.vtt`, `.sbv`, **max `MAX_SUBTITLE_FILE_SIZE = 1024 * 1024` (1 MB)**, `subtitle.ts:158` mapped to `400 captions_too_large`), `PUT /default`, `PUT /drafts/:lang`, `POST /publish` | `captions:write` | `Idem=true` |
| `aun_start_caption_job` | `aun captions transcribe\|translate <videoId>` | `POST /api/videos/:videoId/captions/jobs`, `/translations`, `/jobs/:jobId/cancel` | `captions:write` | Consumes `captionMinutesMonth` + grants (`O26`). Checks `captionsTranscribe` / `captionsTranslate`. |
| `aun_manage_caption_titles` | `aun captions titles ...` | `GET/POST/PUT/DELETE /api/videos/:videoId/captions/title-suggestion`, `POST /bulk/caption-titles` | `captions:write` | `Idem=true` |
| `aun_manage_quran_settings` | `aun channels quran ...` | `GET/PUT/DELETE /api/channels/:channelId/quran-translations*`, `GET/PUT /translation-settings`, `GET /api/quran/translations` | `captions:write` | Checks `quranEditions` & `viewerTranslatedTitles`. |

#### Group E — Playlists, Live Streams, Comments, Community, Analytics, Import, Social & Sites

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Notes & Hints |
|---|---|---|---|---|
| `aun_manage_playlists` | `aun playlists ...` | `GET/POST/PATCH/DELETE /api/playlists*`, `/videos/bulk`, `/videos/remove`, `/videos/order`, `/upload-adds`, `/jobs/:jobId*` | `channels:read` / `playlists:write` | Full playlist CRUD, ordered bulk ops, upload-adds rules |
| `aun_manage_live_streams` | `aun live ...` | `GET/POST/PATCH/DELETE /api/live-streams*`, `/ingest`, `/start`, `/end`, `PATCH /:id/premiere` | `videos:read` / `live:write` | `/ingest` masks stream key unless `reveal_secret: true` (audit-logged; `AGT-D11`). Ending/deleting active stream is `Destr=true`. |
| `aun_moderate_live_chat` | `aun live chat ...` | `GET /api/live-streams/:id/chat`, `/held`, `POST /chat`, `/chat/:mid/moderate`, `PATCH /chat/settings` | `comments:moderate` | Enforces `liveChat` switch (`failClosed`). |
| `aun_moderate_comments` | `aun comments ...` | `GET /api/channels/:id/comments*`, `/videos/:id/comments*`, `/approve\|hold\|pin\|heart`, `POST /comments`, `DELETE`, `/comments/bulk`, `/blocks*` | `comments:moderate` | Creator replies, moderation, commenter blocks |
| `aun_manage_community` | `aun posts ...` / `aun cards ...` | `GET/POST/PUT/DELETE /api/community/channels/:channelId/posts*`, `POST /api/community/media/upload/images`, `/gif` (`upload-images.ts`, `upload-gif.ts`), `/cards*`, `/cards/preview`, `/cards/jobs/:jobId` | `social:write` | Posts CRUD + image/GIF upload + Scholar Cards |
| `aun_get_analytics` | `aun analytics ...` | `GET /api/analytics`, `/summary`, `/metrics`, `/channels/:id`, `/videos/:id`, `/videos/:id/retention`, `/channels/:id/analytics/top-content` | `analytics:read` | CLI supports `--format json\|csv\|table`; MCP returns structured data + `ui://aun/analytics-card`. |
| `aun_manage_youtube_import` | `aun import youtube ...` | `GET /available`, `/status`, `POST /oauth/start` -> **URL MRTR via `/connect`**, `GET/PUT/POST /:importId*`, `GET /link-back.csv` | `import:write` | Enforces `youtubeImport` switch ([AUN-YT-IMPORT](AUN-YT-IMPORT-move-from-youtube.md)). |
| `aun_manage_social` | `aun social ...` | `GET /api/social/channel/:id`, `POST /connect` -> **URL MRTR via `/connect`**, `POST /connect/confirm`, `GET /telegram/:code`, `PATCH/DELETE /accounts/:accountId`, `/deliveries*`, `/webhooks*`, `/share-kit/:videoId`, `PUT /templates` | `social:write` | Webhook secrets masked by default (`AGT-D11`). |
| `aun_manage_scholar_site` | `aun sites ...` | `GET/PUT /api/sites/channel/:id`, `POST /preview`, `GET/POST/PUT/DELETE /pages*`, `/restore` | `sites:write` | Optimistic locking via `If-Match`. Enforces `siteDomains`. |

*(Every CLI command supports `--json`, `--locale en|ar`, and `--yes`.)*

### 5.3 Discovery, Caching Hints & Resources (`alummah://`)

- **`tools/list` caching (`2026-07-28` [Caching Spec](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching)):** Because `tools/list` filters tools per caller (`AGT-D12`) and returns localized strings matching caller locale (§7.3), every `tools/list` response MUST carry **`cacheScope: "private"`** and **`ttlMs: 0`**, preventing cross-tenant or cross-locale shared caching. Note `aun_whoami` always stays visible to expose current scopes and trigger step-up re-authorization cleanly.
- **Resources (`alummah://`, `cacheScope: "private"`):** `alummah://me/context`, `alummah://channels/{channelId}`, `alummah://channels/{channelId}/videos/{videoId}`, `alummah://channels/{channelId}/videos/{videoId}/captions/{lang}`, `alummah://channels/{channelId}/analytics?range=28d`.

### 5.4 Confirmations & Phishing-Safe Elicitation (`MRTR` & `2025-11-25` Compat)

- **`2026-07-28` MRTR (`InputRequiredResult`, `resultType: "input_required"`):** Used unconditionally for channel disambiguation (when >1 channel and `channel_id` omitted), changing an **existing** non-public video to public (`aun_publish_or_schedule` `publish-now` or `aun_update_video` switching an existing video to `public`), and every `Destr=true` action (`aun_bulk_videos` soft `delete`, `aun_manage_channel_members`, `aun_manage_channel_invites` accept/decline, `aun_manage_move_offers`, ending/deleting active live streams, deleting all notes). **New uploads omitting visibility follow channel upload defaults without an upload confirmation prompt (`AGT-D7`), single-video 30-day soft delete (`aun_delete_video`) does NOT prompt, and permanent video/channel deletes are disabled for agents (`AGT-D10`).**
- **`2025-11-25` compat fallback:** Uses KV-backed two-step `confirmToken` (10 min TTL, bound to `sub` + `argsHash`) instead of stateful SSE `elicitation/create`.
- **URL-Mode Phishing Protection ([`Elicitation §Phishing`](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation#phishing)):** Never return raw Google/social authorize URLs. Return **`https://mcp.alummahnow.net/connect?e=<nonce>`**; opening it verifies the browser's AlUmmahNowAuth session matches the initiating MCP `sub` (`403 identity_mismatch` otherwise) before redirecting to the third-party OAuth URL.
  - **As built (AlUmmahNow#2274):** the nonce is random, single-use and kept 10 minutes in `IDEMPOTENCY_KV` with the caller's `sub`. `GET /connect` shows a page naming the destination host with a Continue button, so a chat app unfurling the link uses nothing up. `POST /connect` uses the nonce and answers `303` to the stored link; a used or expired one answers `410`. A client declaring `elicitation.url` gets an `input_required` URL elicitation, and its answer completes the call without starting the sign-in again; other clients get the link in the result. The identity check happens where the account is linked: the social `connect/confirm` and the import's `oauth/finish` accept only the signed-in person who started the flow.
  - **Sign-in check (AlUmmahNow#2279 and AlUmmahNowAuth#585, merged):** before the page shows, `GET /connect` sends the browser to Auth as `aun-mcp-gateway` (`openid` only, PKCE S256 and the client secret, `prompt=none` first), back to `/connect/callback`. The check's state lives 10 minutes in `IDEMPOTENCY_KV`, bound to an HttpOnly `__Host-aun_connect` cookie, and finishes only in the browser that started it. When Auth names another person, the page answers 403 with `identity_mismatch` and that browser can't continue. The link stays for its own person: "Sign in as someone else" checks again with Auth's account chooser (`prompt=select_account`), and only the person who asked can pass. When it is the same person, the record keeps the cookie's hash and only that browser gets the Continue page and can `POST`. A browser that isn't signed in gets one real sign-in; a refusal after that is a page, never a loop. If Auth fails or the token isn't the gateway's own, the answer is 503 and the link stays. Without the gateway client configured, the answer is 503, never the page without the check. A `HEAD` (a link preview) starts nothing.
  - **Pages (orchestrator audit 2026-12-03, approved 2026-12-03 (Lawh)):** every relay page is the error/info card family (`aun-error-page.css`), with the shared header (logo, language, Light/Dark), the Fawanees theme and its lantern street, and the other sites in the footer. The gateway serves byte copies of these files from `apps/mcp/public`, checked by a test. Each page has real actions. Continue (Continue / Cancel): Cancel ends the link. Signed in as someone else: Sign in as someone else, or Back to Al Ummah Now. Sign-in didn't finish: Sign in, which shows Auth's form again. Try again in a moment: Try again. The link has ended: Back to Al Ummah Now. Pages keep the language of the person who asked; the language button keeps the page (`?lang=`, or `/connect/notice` for a notice).

### 5.5 MCP Apps (`ui://`), `uploadToken` Spec & Rejected Alternative

**Recommendation (`AGT-D2`, gated by CSP/CORS spike):** Ship selective MCP Apps (`ui://aun/...`) for 4 workflows, with plain-text + Studio deep-link fallback (`https://videos.alummahnow.net/studio/...`):

1. **`ui://aun/uploader`:** Browser widget streaming 50 MB TUS chunks directly to `https://videos.api.alummahnow.net/api/videos/tus` plus thumbnail (`<=2 MB`).
   - Resource declares `_meta.ui.csp.connectDomains: ["https://videos.api.alummahnow.net"]` (with QA/stage hosts per env).
   - **`uploadToken` specification:** Minted by `apps/api-videos` during `POST /api/videos/upload/initiate` (signed JWT using `UPLOAD_TOKEN_SECRET`, with explicit pinned **`alg` allowlist** excluding `'none'`), carrying **`{ mode: 'upload_widget', sub, client_id, videoId, channelId, aud: 'https://videos.api.alummahnow.net/api/videos/tus', scope: 'tus:write thumbnail:write', jti, iat, exp }`** with a **15-minute TTL (`exp = iat + 900`)**. `api-videos` middleware strictly verifies pinned `alg`, `aud`, and `mode === 'upload_widget'`, accepts the token **only** on **`UPLOAD_CONTINUE_PATHS`** (`POST /api/videos/tus`, `POST /api/videos/upload/complete`, `HEAD/PATCH /api/videos/tus/*`, matching `videoId`) and **`POST /api/videos/:id/thumbnail`** (matching `videoId`), and on every use confirms the TUS session (`KV`) or target video still exists and is **not deleted**. Because `uploadToken` is a bearer capability equivalent to a signed TUS URL, it must **never be written to logs, traces, or error reports**. Returned **only in tool-result `_meta.aunUploadToken`** (never `structuredContent` or `content`): plainly, `_meta` hides the token from the LLM context window while still passing through the host runtime, whereas OpenAI's security guidance advises keeping OAuth/access tokens out of tool results altogether — therefore `uploadToken` is constrained strictly as an ephemeral single-video capability URL equivalent.
   - **Open CSP Risk ([`anthropics/claude-ai-mcp#40`](https://github.com/anthropics/claude-ai-mcp/issues/40)):** Open bug (updated `2026-11-17`, checked `2026-12-02`) shows Claude.ai mishandling `_meta.ui.csp` directives in widget sandboxes. **`AGT-D2` is gated on a spike** testing `_meta.ui.csp.connectDomains` + `PATCH /api/videos/tus` CORS in live Claude.ai and ChatGPT before implementation.
2. **`ui://aun/publish-card`**, **`ui://aun/captions-review`**, **`ui://aun/analytics-card`**: Interactive publish confirmation, Quran caption diff, and retention chart cards in Fawanees tokens.

**Considered & Rejected Alternative — `io.modelcontextprotocol/files`:** Evaluated [Claude File Transfers](https://claude.com/docs/connectors/building/files) (`accessed 2026-12-02`) and rejected it for video uploads: requires whole-file single `PUT`/`POST` without chunked TUS resume (incompatible with Workers' `MAX_R2_PATCH_BYTES = 100_000_000` for multi-GB lectures), expires `include` tokens in ~5–20 minutes, requires manual Anthropic domain approval per storage host, omits ChatGPT/stdio support, and prohibits MRTR questions on upload calls.

---

## 6. Uploads, Async URL Pull, Quotas & Industry Benchmarks

### 6.1 Industry Benchmark Comparison (`accessed 2026-12-02`)

| Platform | Direct / Resumable Upload | URL Pull / Remote Ingest | Quotas & Rate Limits | Takeaways for Al Ummah Now |
|---|---|---|---|---|
| **YouTube Data API v3** ([Resumable Upload](https://developers.google.com/youtube/data/guides/using_resumable_upload_protocol), [Quota Cost](https://developers.google.com/youtube/v3/determine_quota_cost)) | 2-step `videos.insert` (`Location` URI + `PUT` chunks multiples of 256 KB; `Content-Range: bytes */*`). Up to 256 GB / 12h. | No native URL pull on `videos.insert`. | ~10,000 units/day default project quota (`videos.insert` = 1,600 -> ~6 uploads/day); failures consume quota. | Per-user + per-tier quotas beat shared developer project buckets; refund failed initiates cleanly (`upload-limits.ts`). |
| **Vimeo API** ([Server Upload](https://help.vimeo.com/hc/en-us/articles/12427702539665-How-to-upload-videos-from-a-server), [Video Upload](https://developer.vimeo.com/api/upload/videos)) | `POST /me/videos` (`upload.approach: "tus"`). | `upload.approach: "pull"` from public HTTP/HTTPS range URLs. | `/me` exposes `upload_quota.space` + periodic reset; `429` + `X-RateLimit-*`. | Mirror `tus` + async `pull` parity and report quotas on `aun_whoami`. |
| **Mux Video API** ([Direct Uploads](https://www.mux.com/docs/api-reference/video/direct-uploads), [Limits](https://www.mux.com/docs/core/make-api-requests)) | `POST /video/v1/uploads` one-time GCS URL (1h timeout; asset created only on finish). | `POST /video/v1/assets` accepts `input: [{ url }]` (HTTP/HTTPS/SFTP pull). | Isolated buckets + priority buckets; `x-ratelimit-*` headers + webhooks. | Emit `X-RateLimit-*` headers and track async jobs rather than polling loops. |

### 6.2 Verified Platform Upload Constraints

- **Video formats (`apps/web/src/lib/upload/video-formats.ts`):** `.mp4, .m4v, .mov, .webm, .mkv, .avi, .wmv, .flv` + magic bytes.
- **TUS chunk & session constants:** `MAX_R2_PATCH_BYTES = 100_000_000` (`apps/api-videos/src/lib/media/r2-tus.ts`), `DEFAULT_TUS_CHUNK_SIZE = 50 * 1024 * 1024` (`apps/web/src/lib/upload/resilient-tus.ts:30`), `TUS_UPLOAD_SESSION_TTL_SECONDS = 7 * 24 * 3600` (`apps/api-videos/src/endpoints/video/tus/tusProxy.ts:66`), `MAX_BATCH_SIZE = 15` (`upload-limits.ts:87`), and `/api/videos/tus` is in **`UPLOAD_CONTINUE_PATHS`** (`upload-limits.ts:85`, while TUS `HEAD`/`PATCH` remain unlimited).
- **Subtitles & Thumbnails:** Subtitles cap at **`MAX_SUBTITLE_FILE_SIZE = 1024 * 1024` (1 MB)** (`packages/shared-types/src/subtitle.ts:158`; map `SubtitleService` size rejection in `subtitlesUpload.ts` from `500` to **`400 captions_too_large`**). Thumbnails use **`validateImageBuffer`** + `checkThumbnailShape` (`videoThumbnailUpload.ts:101`), max 2 MB, min 320x180.
- **CLI Uploader (`packages/cli`):** Resumes the way Studio does: initiate sends the file fingerprint (name, size, modified time, SHA-256 of the first and last MiB, `apps/web/src/lib/upload/fingerprint.ts`), so running the same upload again gets the unfinished upload back (`reused`, `tusUploadId`) and continues from the offset the server holds (HEAD, then PATCH); no local state file. `408`/`429`/`5xx` and network failures back off (honouring `Retry-After`), a `409` continues from the server's offset, and `aun videos status <id> --resume` shows `GET /api/videos/upload/resume/:videoId`.

### 6.3 Async URL-Pull Ingestion (`POST /api/videos/upload/pull`)

- **Gating:** Requires `agentAccess` switch (`agentAccess`), `videos:write`, and `CreatorTier.uploads` + `perHour`/`perDay`/`maxConcurrent` checks. (No separate URL-pull flag.)
- **Pre-flight Validation (<=3s):** HTTPS only (`<=2048` chars); DNS SSRF guard blocking private/loopback/link-local/metadata IPs & raw IP literals; `HEAD` (max 3 redirects re-checking SSRF; `Range: bytes=0-1023` fallback) checking known `Content-Length` and video MIME/magic bytes.
- **Async Pipeline (`planIngest()` -> `enqueueTranscode` -> `TRANSCODE_QUEUE` -> `apps/media` `handleTranscodeStart`):** Worker/Container streams multipart chunks into R2 originals, runs `planIngest()` (`apps/api-videos/src/lib/media/ingest.ts:34`), completes the upload in `lifecycle.ts`, and calls **`enqueueTranscode`** (`apps/api-videos/src/lib/uploads/lifecycle.ts:150`) -> **`TRANSCODE_QUEUE`** -> `apps/media` **`handleTranscodeStart`** (`apps/media/src/index.ts:191`) + `AUN-VIDEO-REVIEW` + `E28` moderation. (Note: `MessageType.VideoUploadCompleted` -> `apps/processor/src/messageProcessor.ts:295` pushes realtime status updates only and does not start transcodes.) Up to 3 retries on `VIDEO_INGEST_PULL_QUEUE`; failures move to `VIDEO_INGEST_PULL_DLQ`, call `refundUploadSession`, record `pull_source_404` / `pull_timeout` / `pull_source_unreachable` / `pull_source_bad_format` / `pull_source_too_large` in `admin/jobs` (`video_pull_ingest`), and surface in **Admin → Operations → Troubleshooting**.

### 6.4 Quotas, Rate Limits, Caller Resolution & Migration

- **D1 Migration (`apps/api-videos/migrations/search/0143_agent_access.sql`, after `0142_caption_jobs_status_idx.sql`):**
  1. `ALTER TABLE creator_tiers` adding `agent_access INTEGER NOT NULL DEFAULT 0`, `agent_requests_per_minute INTEGER`, `agent_writes_per_day INTEGER`.
  2. `CREATE TABLE IF NOT EXISTS creator_agent_overrides (user_id TEXT PRIMARY KEY, override TEXT NOT NULL CHECK (override IN ('allow', 'deny')), reason TEXT, updated_by TEXT NOT NULL, updated_at TEXT NOT NULL) WITHOUT ROWID`. *(Uses `WITHOUT ROWID` like `creator_tiers`, and lives in its own table so `dropSuperAdminTier()` at `creatorTiers.ts:328-335` and `assignTier()` never silently wipe an admin's `allow`/`deny` override.)*
  3. Regenerate **`migrations/search.schema.snapshot.sql`** (`npm run check:schema` enforces snapshot parity in CI).
- **`CREATOR_TIER_BOUNDS` & Admin Tiers UI (`packages/shared-types/src/creator-tiers.ts:248-260`):** Add `agentRequestsPerMinute: { min: 1, max: 10_000 }` and `agentWritesPerDay: { min: 1, max: 100_000 }`, plus Tiers-editor toggle/inputs and User-detail override toggle gated by **`creators:manage`** (`packages/shared-types/src/admin-content.ts:36`, audited in `admin_audit_log`).
- **Separate Caller Gate (`creatorTiers.ts:346-379`):** Because `resolveCreator()` returns the *owner's* tier for team channels and short-circuits super admins, add dedicated **`resolveAgentCallerAccess(db, userId, roles)`** evaluating the caller's own tier + `creator_agent_overrides` (for `superAdmin`, permitted unless `override === 'deny'`). Media limits (`perHour`, `perDay`, `maxConcurrent`, `liveHoursMonth`, `captionMinutesMonth` + grants, `notesMax`) continue resolving via `resolveCreator` against the **channel owner** (or user for `notesMax`).
- **`agentWritesPerDay` is counted strictly per user** across all channels touched. Dedicated `*_LIMITER` bindings (`AGENT_READ_LIMITER`, `AGENT_WRITE_LIMITER`) return `X-RateLimit-*` and `429 rate_limited` + `Retry-After`.

---

## 7. Feature Switch, `feature_off`, Bilingual Copy & Locale Resolution

### 7.1 Feature Registry & Routes (`AUN-FEATURES` / `O39`)

Add **`'video_pull_ingest'`** to the `FeatureJob` union (`packages/shared-types/src/feature-registry.ts:43`) and register **`agentAccess`** in `feature-registry.ts`, `USER_FEATURE_KEYS` (`features.ts`), and `FEATURE_ROUTES` (`feature-routes.ts`):

```ts
{
  key: 'agentAccess',
  group: 'create',
  name: { en: 'Agent access (MCP and CLI)', ar: 'وصول الوكلاء (MCP و CLI)' },
  help: {
    en: 'Creators with agent access on their tier cannot connect assistants via MCP or run the CLI. Studio and all user uploads in the browser and apps stay on.',
    ar: 'لن يتمكن المنشئون الذين تشمل باقتهم وصول الوكلاء من ربط المساعدات عبر MCP أو تشغيل أداة CLI، بينما يظل الاستوديو والرفع عبر المتصفح والتطبيقات قيد العمل.',
  },
  offMessage: {
    en: 'Agent access isn’t available right now.',
    ar: 'وصول الوكلاء غير متاح الآن.',
  },
  default: false,
  toggle: 'superAdmin',
  confirm: 'both',
  requires: [],
  userFeatureKeys: ['agentAccess'],
  setupHref: '/operations/agents',
  jobs: ['video_pull_ingest'],
  offline: 'lastKnownElseHidden',
}
```

`GET /api/me/features` sets `features.agentAccess = switchOn && callerPermitted`. When `false`, Studio/Profile hide all links (`product-rules.md`), and `api-videos` (for agent/CLI callers) + `apps/mcp` return `404 feature_off`.

### 7.2 Standard Error Codes & Bilingual UI Copy (`en` & `ar`, `٠–٩` Digits, «مرئي / مرئيات»)

Real HTTP/API error codes live in `@al-ummah/shared-types/src/api-error.ts` using only **`API_ERROR_ACTIONS`** (`retry`, `sign_in`, `update_app`, `contact_support`, `none`) plus a `{limit}` template interpolation helper (`agent_quota_daily`). Arabic numbers format with `Intl.NumberFormat('ar-u-nu-arab', { useGrouping: false })`:

| Error Code (`api-error.ts`) | English (`en`) | Arabic (`ar`) | `API_ERROR_ACTIONS` |
|---|---|---|---|
| `feature_off` (`agentAccess`) | `Agent access isn’t available right now.` | `وصول الوكلاء غير متاح الآن.` | `none` |
| `agent_quota_daily` | `You’ve reached today’s limit of {limit} agent writes. Try again tomorrow.` | `وصلت إلى الحد اليومي لعمليات الوكلاء وهو {limit} عملية. حاول مرة أخرى غدًا.` | `retry` |
| `captions_too_large` | `Subtitle files must be 1 MB or smaller.` | `يجب ألا يتجاوز حجم ملف الترجمة ١ ميجابايت.` | `none` |
| `pull_source_404` | `The source URL returned Not Found (404). Check the link and try again.` | `أرجع الرابط المصدر خطأ عدم العثور (٤٠٤). تحقّق من الرابط ثم حاول مرة أخرى.` | `none` |
| `pull_timeout` | `Downloading from that URL timed out. Check the host speed or upload via Studio or the CLI.` | `انتهت مهلة التنزيل من هذا الرابط. تحقّق من استجابة الخادم أو ارفع عبر الاستوديو أو أداة CLI.` | `retry` |
| `pull_source_unreachable` | `We couldn’t download this video URL. Check that it’s a direct HTTPS link and try again.` | `تعذّر تنزيل هذا المرئي من الرابط المحدد. تأكد أنه رابط HTTPS مباشر ثم حاول مرة أخرى.` | `none` |
| `pull_source_too_large` | `This file exceeds your tier’s upload size limit.` | `يتجاوز حجم هذا المرئي الحد المسموح به في باقتك.` | `none` |
| `pull_source_bad_format` | `This URL did not point to a supported video file.` | `لا يشير هذا الرابط إلى ملف مرئي مدعوم.` | `none` |

Non-error UI, elicitation, consent, and audit strings live in a dedicated **`packages/shared-types/src/agent-copy.ts`** bilingual copy map (never mixed into `api-error.ts`):

| Copy Key (`agent-copy.ts`) | English (`en`) | Arabic (`ar`) | Surface |
|---|---|---|---|
| `confirm_bulk_delete` | `Move {count} videos to Trash? They can be restored for 30 days.` | `نقل {count} مرئيات إلى سلة المهملات؟ يمكنك استعادتها خلال ٣٠ يومًا.` | MRTR / `--yes` |
| `confirm_publish_now` | `Publish "{title}" to your channel right now? Pre-publication review still applies.` | `نشر المرئي «{title}» على قناتك الآن؟ ستظل المراجعة قبل النشر سارية.` | MRTR / `--yes` |
| `confirm_member_change` | `Grant {role} access on "{channel}" to {target}?` | `منح صلاحية {role} على قناة «{channel}» إلى {target}؟` | MRTR / `--yes` |
| `consent_unknown_client_warning` | `"{clientName}" is not an Al Ummah Now app. Verify its domain ({domain}) before granting access.` | `«{clientName}» ليس تطبيقًا من الأمة الآن. تحقّق من نطاقه ({domain}) قبل منح الصلاحية.` | Auth Consent UI |
| `consent_loopback_warning` | `This app redirects to your local computer ({host}). Approve only if you started this sign-in.` | `يعيد هذا التطبيق التوجيه إلى جهازك المحلي ({host}). لا توافق إلا إذا بدأت تسجيل الدخول بنفسك.` | Auth Consent UI |
| `audit_via_label` | `via {clientName}` | `عبر {clientName}` | Audit & Studio |

### 7.3 Locale Resolution & `ApiErrorBody` Mapping

`ApiErrorBody` (`packages/shared-types/src/api-error.ts:23-28`) returns **one** localized `message` plus `lang: 'en' | 'ar'` matching the request's `X-App-Locale` header. Therefore:
- **Locale selection rule:** `X-App-Locale: en|ar` HTTP header (or CLI `--locale`) -> JWT `locale` claim -> `'en'`.
- `apps/mcp` and `packages/cli` forward `X-App-Locale`, localize `tools/list` metadata (`title`, `description`, MRTR `requestedSchema`) to that resolved locale (`cacheScope: "private"`), and map returned `ApiErrorBody.code` + fallback text through the shared `@al-ummah/shared-types` `api-error.ts` catalogue for the user's resolved locale.

---

## 8. Safety, Prompt Injection, Review & Audit

### 8.1 Prompt-Injection Mitigations

- **Untrusted Data Envelope:** User-authored titles, descriptions, comments, live-chat messages, transcripts, and imported metadata are returned inside `{ untrusted_content: true, data: ... }` with control characters and directional spoofing overrides stripped.
- **No Silent Privilege Escalation or Irreversible Loss:** Bulk soft delete, changing an existing non-public video to public, member invite/role-change/remove, personal invite accept/decline, ownership move offers, and ending/deleting active live streams require interactive confirmation (MRTR / `confirmToken` / `--yes`). Permanent video and channel deletions are disabled for agents (`AGT-D10`), and `/members/:userId` never modifies `owner`.
- **URL-Mode Phishing Protection & Redaction:** All URL elicitations route via `/connect?e=...` checking `sub`; RTMP stream keys and webhook secrets are masked (`****`) unless `reveal_secret: true` (audit-logged; `AGT-D11`).

### 8.2 Pre-Publication Review & AI Moderation Parity

Agent uploads follow [AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md) and [E28](E28-ai-moderation.md) identically: when an agent initiates a new upload without stating visibility, it inherits the channel's usual upload defaults (via `GET /api/upload-defaults` default template or Studio's `uploadVisibility` default, publishing right away if defaults say so; `AGT-D7`) with no upload confirmation prompt. Pre-publication review (`in_review`) and AI moderation run identically to human uploads; AI only holds and never deletes, and agents cannot self-approve. Confirmation applies only when explicitly transitioning an existing non-public video to public (no conflict with creation defaults).

### 8.3 Audit Trail, `RequestOrigin`, Account Hub & Videos Admin Surfaces

- **`RequestOrigin` (`packages/shared-types/src/request-origin.ts`):** Today `RequestOrigin` has no `clientId` or `clientName`, and `surfaceOf()` classifies unknown HTTP clients matching `BOT_UA` as `'bot'`. Extend `RequestOrigin` with optional **`clientId?: string`** and **`clientName?: string`**, and have verified agent/CLI requests pass **`m2m: true`** into `surfaceOf()` (`request-origin.ts:88`) so they always classify as `surface: 'api'` with verified `clientId`/`clientName` (from JWT `act`/`client_id`) stamped onto `site_settings_log`, `admin_audit_log`, and R2 `channel_audit` (`"via <client name>"`).
- **Account Hub (`profile.auth.alummahnow.net`, [AUTH-ACCOUNT-HUB](AUTH-ACCOUNT-HUB-account-hub.md) §B4):** "Connected apps & agents" lists granted clients, domain/type, scopes, last-used, and **Revoke access** (`clientScopeKey` `c:<user_id>:<client_id>` via `revokeScope(..., 'client_signed_out')`).
  - **As built (AlUmmahNowAuth#584, merged 2026-12-05):** Auth `GET /account/connections?lang=ar` and `DELETE /account/connections/{clientId}`, with the person's own token from a first-party app (an agent's token gets 403). Both answer 404 while agent access is off. The Profile proxy turns that list 404 into `200 { off: true }`, so the browser logs no failed load on every Account Hub visit, and the page hides the card. The list is one entry per app with its resources' scopes merged, identity scopes dropped and labels in the page's language. Each entry shows the app's domain, or "Registered app" for our CLI, and when it was allowed and last used, newest use first. `last_used_at` (migration 0060) is written at most once an hour per person and app, on an agent's refresh or the gateway's exchange. Revoke writes the client scope, forgets the stored consents (the next sign-in asks again) and audits `account.revoke_connected_app`. The Profile app proxies both calls; Revoke asks first in the page's own dialog. After Revoke, the card shows a notice naming the app (success tint, Close). Dates name the month in both languages ("28 Nov 2026", «٢٨ نوفمبر ٢٠٢٦»). In the details line, each fact wraps as a whole, and a separator never ends or starts a line. Passkeys use the same layout (orchestrator audit 2026-12-03, approved 2026-12-03 (Lawh)).
- **Videos Admin (`admin-web`):** Features page (`agentAccess`), Creator Tiers editor (`agentAccess`, `agentRequestsPerMinute`, `agentWritesPerDay`), User detail page (`creator_agent_overrides` via `creators:manage`), **Operations → Agents** (client/domain denylist kill switch, active CIMD clients, counters, audit filter), and **Operations → Troubleshooting** (`video_pull_ingest` queue/DLQ jobs).

---

## 9. Docs Site (`alummahnow.dev`), Feature Registry & Test Plan

### 9.1 Developer Docs (`AlUmmahNowUI` / `apps/dev`)

Bilingual RTL pages under `/{en,ar}/agents/` matching [AUN-DEV-SITE](AUN-DEV-SITE-developer-and-partner-site.md) (*Planned* badge until shipped):
- `/{en,ar}/agents/` — Overview, OAuth 2.1 + PRM (`https://mcp.alummahnow.net/mcp`) + CIMD + RFC 9728 discovery details, Claude Connectors & ChatGPT setup guides, privacy and moderation links.
- `/{en,ar}/agents/cli/` — `@al-ummah/cli` (`aun`) install, `aun auth login` (`--mcp`, `--device`), OS keyring & `$AUN_KEYRING_PASSPHRASE` rules, `--channel`, `--json`, resumable TUS, exit codes.
- `/{en,ar}/agents/reference/` — Generated MCP tool & CLI command reference synced from OpenAPI + `apps/mcp` tool schemas.

### 9.2 Planned Feature Registry Entry (`features/registry.json`)

```json
{
  "id": "agent-access",
  "name": {
    "en": "Agent access (MCP & CLI)",
    "ar": "وصول الوكلاء (MCP و CLI)"
  },
  "status": "planned",
  "apps": [
    "api",
    "auth",
    "videos",
    "videos-admin",
    "profile"
  ],
  "wiki": "epics/AUN-AGENTS-agent-access-mcp-cli.md"
}
```

### 9.3 Test & Verification Plan

**Hard rule: Tests NEVER call paid AI.** Pre-publication moderation tests run against **`FixtureModerationProvider`** in `apps/processor/src/review/pipeline.ts` & `apps/processor/src/review/provider.ts` ([AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md)). Follow [ci-test-selection.md](../guides/ci-test-selection.md).

1. **Auth & OAuth Conformance (`AlUmmahNowAuth`, `openauth`):**
   - PRM at `/.well-known/oauth-protected-resource/mcp` (`offline_access` omitted from PRM, kept in AS metadata), PKCE `S256`, RFC 8707 `resource` -> `aud`, RFC 9207 `iss`, open CIMD SSRF + `client_id == URL` + `redirect_uris` + 3s/32KB limits + audited client/domain denylist enforced at Auth & `apps/mcp`, port-agnostic `localhost`/`127.0.0.1`, unknown-client & loopback consent warnings.
   - RFC 8693 token exchange (`apps/mcp` confidential client only, `aud=mcp` subject required, `scope ⊆ subject.scope`, access-only via `generateTokens(..., { generateRefreshToken: false })`, `sid` and `auth_time` copied from `subject_token` with fresh `jti`, `act.sub = https://mcp.alummahnow.net/mcp`, KV cache by `jti`, fail-closed `503`), plus top-level `client_id` & `scope` claims and `isTokenRevoked` checking `c:<sub>:<client_id>` (including `act.client_id` fallback and `s:<sid>`) across `api-videos`, `admin-api`, `websocket-server`, and `apps/mcp`.
2. **MCP (`2026-07-28` + KV `2025-11-25`) & `api-videos` Integration:**
   - Hard rejection of `aud=mcp` on `api-videos` across all `AUD_MODE`s; `AUD_MODE=enforce` verified.
   - `uploadToken` pinned `alg`, `aud`, `mode === 'upload_widget'`, 15-min TTL, live upload-session/not-deleted check, route restriction (`UPLOAD_CONTINUE_PATHS` + matching `videoId` thumbnail only), never logged, and absent from `structuredContent` & `content`.
   - Caller gate (`resolveAgentCallerAccess`) vs owner quotas (`resolveCreator`); `dropSuperAdminTier` preserves `creator_agent_overrides`; `E2E_FEATURES_OFF` `404 feature_off`; `npm run check:schema` passes after `0143_agent_access.sql`.
   - Step-up `403 WWW-Authenticate: Bearer error="insufficient_scope"` + `_meta["mcp/www_authenticate"]`, `tools/list` `cacheScope: "private"` & `ttlMs: 0`, `server/discover` supported versions + `-32022` `UnsupportedProtocolVersionError`.
   - Single soft delete unprompted (`Destr=false`); permanent deletes (`DELETE /api/videos/:id/permanent`, `bulk-purge`, `DELETE /api/channels/:id`) absent from agent tools/scopes; omitted upload visibility inherits channel upload defaults (`AGT-D7`) without conflicting with existing-video-to-public confirmation; bulk soft delete, changing an existing video to public, member invite/role change, invite accept, and move offers confirmed; `subtitlesUpload.ts` 1 MB limit returns `400 captions_too_large`; URL pull queue -> `planIngest()` -> `enqueueTranscode` -> `TRANSCODE_QUEUE` -> `handleTranscodeStart` + `FixtureModerationProvider`; `RequestOrigin` sets `m2m: true` & `clientId`/`clientName`.
3. **CLI & Connector Spike / E2E:**
   - Live Claude.ai & ChatGPT spike verifying `_meta.ui.csp.connectDomains` + `PATCH /api/videos/tus` CORS ([`claude-ai-mcp#40`](https://github.com/anthropics/claude-ai-mcp/issues/40)).
   - CLI: `aun auth login --mcp`, `--device`, fail-closed `$AUN_KEYRING_PASSPHRASE`, no `token --print`, `aun mcp` in-process token isolation, TUS 50 MB + audio 10 MB chunk uploads, `--json`, multi-channel `exit 2`, EN/AR catalogue formatting (`٠–٩`, `مرئي / مرئيات`).

---

## 10. Decisions (`AGT-D1`–`AGT-D13`)

Every decision is **decided** as of `2026-12-02` and mirrored in [decisions.md](decisions.md#agent-access-aun-agents).

| ID | Topic | Options Considered | Decision & Source |
|---|---|---|---|
| **AGT-D1** | MCP Server statefulness on Cloudflare | **(A)** Stateless Worker (`POST /mcp`) using KV only for upload/connect/idempotency & legacy compat sessions · **(B)** Durable Object per session | **Decided (A) — Stateless Worker with KV** *(orchestrator engineering call, 2026-12-02)* — aligns with MCP `2026-07-28` stateless core and avoids idle Durable Object cost under [O1](decisions.md#o1-cost-conscious-design). |
| **AGT-D2** | Include MCP Apps interactive UIs? | **(A)** Yes, conditional on CSP/CORS spike (`_meta.ui.csp.connectDomains`, `claude-ai-mcp#40`) · **(B)** Links + CLI only | **Decided (A) — Conditional yes** *(owner via Lawh, 2026-12-02)* — ship four panels if live host CSP allows cross-origin TUS; otherwise keep links + CLI. |
| **AGT-D3** | Third-party client registration | **(A)** Pre-registered + open CIMD (any app publishing valid metadata; DCR off) · **(B)** Open DCR · **(C)** Pre-registered + allowlisted CIMD | **Decided (A) — Open CIMD + pre-registered; open DCR off** *(owner via Lawh, 2026-12-02: "Any app that publishes its details")* — drop allowlist; keep verified domain/loopback/unknown consent warnings, strict CIMD validation (`https`, `client_id == URL`, `redirect_uris`, <=3s, <=32 KB, cached), tier/revocation gates, and an audited client/domain denylist (kill switch) at Auth + `apps/mcp`. |
| **AGT-D4** | Which tiers include `agentAccess`? | **(A)** Off by default on Free & standard Creator; opt-in per tier by admins · **(B)** On for all Creator tiers | **Decided (A) — Opt-in per tier by admins** *(owner via Lawh, 2026-12-02)* — enforced an invite-only rollout under `O25` (superseded by [O47](decisions.md#o47-uploads-are-open-to-every-account); agent access itself stays opt-in per tier) with explicit `creator_agent_overrides` in D1. |
| **AGT-D5** | Missing `channel_id` behavior | **(A)** Auto-default on 1-channel accounts; else MCP sends MRTR Form & CLI exits `2` listing channels · **(B)** Mutable server session channel | **Decided (A) — Explicit `channel_id`** *(owner via Lawh, 2026-12-02)* — stateless concurrency makes mutable server channel state unsafe across parallel agent calls. |
| **AGT-D6** | Tier rule for teammates on another owner's channel | **(A)** Caller resolved separately via `resolveAgentCallerAccess` (`tier.agentAccess` or `creator_agent_overrides`, managed by `creators:manage`); owner quotas via `resolveCreator` · **(B)** Owner tier alone | **Decided (A) — Separate caller gate + owner media quotas** *(owner via Lawh, 2026-12-02)* — stops bypassed invites via team roles while billing storage/live/captions to the channel owner without losing overrides on `dropSuperAdminTier`. |
| **AGT-D7** | Default visibility when an agent uploads without flags | **(A)** Always draft & non-public · **(B)** Inherit channel upload defaults | **Decided (B) — Inherit channel upload defaults** *(owner via Lawh, 2026-12-02; reverses prior recommendation)* — follows usual channel upload defaults with Studio parity (no upload visibility prompt; pre-publication review & AI moderation apply identically); explicitly changing an existing video to public still requires confirmation. |
| **AGT-D8** | Request provenance naming in `RequestOrigin` | **(A)** Keep `surface: 'api'` (`m2m: true` in `surfaceOf`) and add `clientId`/`clientName` fields · **(B)** Add `'agent'` `ClientSurface` | **Decided (A) — `surface: 'api'` + `m2m: true` + `clientId`/`clientName`** *(orchestrator engineering call, 2026-12-02)* — prevents `BOT_UA` from classifying agents as `'bot'` while showing `"via <client name>"` on audit rows. |
| **AGT-D9** | How `apps/mcp` authenticates to `api-videos` | **(A)** Identity headers without JWT · **(B)** Raw `aud=mcp` token over Service Binding · **(C)** Service Binding (`API_VIDEOS`) + RFC 8693 Token Exchange minting access-only `aud=videos.api` JWT with `act: { sub: "https://mcp.alummahnow.net/mcp", client_id, client_name }` | **Decided (C) — Service Binding + RFC 8693 Token Exchange** *(orchestrator engineering call, 2026-12-02)* — `api-videos` always verifies an access-only `aud=videos.api` JWT, fails closed if Auth is down, and rejects `aud=mcp` tokens everywhere. |
| **AGT-D10** | Destructive, team-elevation & ownership writes | Soft delete only vs permanent delete through agents | **Decided — Soft delete only; no permanent deletes through agents** *(owner via Lawh, 2026-12-02; reverses permanent-delete part of prior recommendation)* — agents can soft-delete videos (30-day restore; single unprompted, bulk soft delete confirmed). Permanent video purge and channel delete (`DELETE /api/channels/:id`, permanent in `ChannelDelete`) stay in Studio and Admin only. Team role/invite/move changes, active stream end/delete, and changing an existing video to public require confirmation; `/members/:userId` never sets `owner`. |
| **AGT-D11** | Live RTMP ingest keys & webhook secrets exposure | **(A)** Masked (`****`) by default; explicit `reveal_secret: true` (audit-logged) · **(B)** Plaintext in every `get` response | **Decided (A) — Masked by default** *(owner via Lawh, 2026-12-02)* — keeps stream keys and HMAC secrets out of LLM transcripts and logs unless explicitly requested. |
| **AGT-D12** | Filtering `tools/list` & step-up scopes | **(A)** Filter `tools/list` (`cacheScope: "private"`, `ttlMs: 0`), keep `aun_whoami` visible, return `403 WWW-Authenticate: insufficient_scope` + `_meta["mcp/www_authenticate"]`, `404 feature_off` when switch is off · **(B)** Static public `tools/list` | **Decided (A) — Filtered `tools/list` + standard step-up challenge** *(orchestrator engineering call, 2026-12-02)* — obeys `product-rules.md`, prevents cross-user/locale cache leaks, and supports widening scopes cleanly. |
| **AGT-D13** | Supporting legacy `2025-11-25` MCP hosts alongside `2026-07-28` | **(A)** Dual-era (`MCP-Protocol-Version` header): `2026-07-28` stateless primary + `2025-11-25` compat (`initialize` KV session 1h or stateless `2025-11-25` without `initialize`, `GET -> 405`, `confirmToken` instead of SSE elicitation) · **(B)** `2026-07-28` only | **Decided (A) — Dual-era without Durable Objects** *(orchestrator engineering call, 2026-12-02)* — keeps stateless ChatGPT/Claude SDK 1.x hosts working while serving `2026-07-28` statelessly (`-32022` on other versions). |

---

## 10a. Desktop Studio on the same computer

This spec reaches only server routes. Driving the **running** desktop Studio app (local files, upload queue, hardware and pre-encode, editor, brand-kit titles, offline captions) is specified in the addendum [AUN-AGENTS-LOCAL](AUN-AGENTS-LOCAL-desktop-studio-control.md). This CLI gains `aun studio …` commands, and `aun mcp` also serves Studio's `studio_*` tools. Both talk to the running Studio over a same-user named pipe or Unix socket, with no TCP port. Studio makes the server calls with its own sign-in and marks agent-driven calls (`X-AUN-Agent`), so the `agentAccess` switch, the tier gate, agent limits and "via <assistant> in Studio" audit apply. There is no Auth change. Its decisions continue this page's numbering as `AGT-D14`–`AGT-D23`, all **decided** (owner via Lawh, 2026-12-02; `AGT-D18` 2026-12-03). Full wording in [AUN-AGENTS-LOCAL §10](AUN-AGENTS-LOCAL-desktop-studio-control.md#10-decisions-agt-d14agt-d23) and [decisions.md](decisions.md#agent-access-aun-agents).

| ID | Decision |
|---|---|
| **AGT-D14** | Agents reach Studio through the `aun` CLI (`aun studio …`, `aun mcp`) over a same-user named pipe or Unix socket; no TCP port, no separate helper. |
| **AGT-D15** | Off on each computer until the person turns on "Agents on this computer" in Studio Settings. |
| **AGT-D16** | The person approves each assistant once per computer, until it's removed in Settings. |
| **AGT-D17** | Server calls carry Studio's own sign-in, with the reported `X-AUN-Agent` marker; `api-videos` honours the marker only on Studio's sign-in and applies the agent gate, agent limits and "via <assistant> in Studio" audit. No Auth change. |
| **AGT-D18** | **Studio does it.** `aun studio …` asks Studio, and Studio makes every server call. Studio's sign-in is the only one needed; `aun studio` holds no tokens and does no OAuth of its own. |
| **AGT-D19** | Agents use files the person picks in Studio, or anything in folders they allow in Settings. |
| **AGT-D20** | A banner with Stop, changes shown live, undo shared with the person, and a 30-day activity list. |
| **AGT-D21** | If Studio is closed, `aun` opens it normally with the window visible and waits up to 30 s. |
| **AGT-D22** | Mac Shortcuts and Siri actions (App Intents) now; Windows' agent system once it's out of preview. |
| **AGT-D23** | Agents never download models; the person downloads them in Studio. |

---

## 11. Sources

### Internal Wiki & Decisions
- [epics/AUN-CREATOR-STUDIO-web-creator-studio.md](AUN-CREATOR-STUDIO-web-creator-studio.md), [E18-studio-mobile.md](E18-studio-mobile.md), [E19-studio-desktop.md](E19-studio-desktop.md)
- [epics/CHAT-UPLOADS-upload-resilience.md](CHAT-UPLOADS-upload-resilience.md), [AUN-YT-IMPORT-move-from-youtube.md](AUN-YT-IMPORT-move-from-youtube.md)
- [epics/AUTH-R1-auth-tokens.md](AUTH-R1-auth-tokens.md), [AUTH-R2-auth-oauth.md](AUTH-R2-auth-oauth.md), [AUTH-R3-auth-rbac.md](AUTH-R3-auth-rbac.md), [AUTH-IDP-identity-platform.md](AUTH-IDP-identity-platform.md), [OA-ADMIN-APIS-openauth-admin-apis.md](OA-ADMIN-APIS-openauth-admin-apis.md), [AUTH-ACCOUNT-HUB-account-hub.md](AUTH-ACCOUNT-HUB-account-hub.md)
- [epics/AR-1-api-roadmap-phase-1.md](AR-1-api-roadmap-phase-1.md), [AR-2-api-roadmap-phase-2.md](AR-2-api-roadmap-phase-2.md), [AR-3-api-roadmap-phase-3.md](AR-3-api-roadmap-phase-3.md)
- [epics/AUN-VIDEO-REVIEW-pre-publication-review.md](AUN-VIDEO-REVIEW-pre-publication-review.md), [E28-ai-moderation.md](E28-ai-moderation.md), [AUN-CAPTIONS-transcription-translation.md](AUN-CAPTIONS-transcription-translation.md), [AUN-FEATURES-feature-switches.md](AUN-FEATURES-feature-switches.md)
- [epics/AUN-DEV-SITE-developer-and-partner-site.md](AUN-DEV-SITE-developer-and-partner-site.md), [CHAT-CREATOR-TIERS-creator-tiers.md](CHAT-CREATOR-TIERS-creator-tiers.md), [AUN-ADMIN-NATIVE-native-admin-app.md](AUN-ADMIN-NATIVE-native-admin-app.md), [AUN-ORIGIN-request-origin.md](AUN-ORIGIN-request-origin.md)
- [epics/decisions.md](decisions.md) (`O1`, `O4`, `O47`, `O26`, `O35`, `O38`, `O39`, `O40`, `QF1`)
- Guides: [product-rules.md](../guides/product-rules.md), [roles.md](../guides/roles.md), [authentication.md](../guides/authentication.md), [copy-tone.md](../guides/copy-tone.md), [numbers-and-dates.md](../guides/numbers-and-dates.md), [localized-fields.md](../guides/localized-fields.md), [glossary.md](../guides/glossary.md), [help-and-tour.md](../guides/help-and-tour.md), [data-lifecycle.md](../guides/data-lifecycle.md), [bot-protection.md](../guides/bot-protection.md), [ci-test-selection.md](../guides/ci-test-selection.md), [environments.md](../guides/environments.md)
- [features/README.md](../features/README.md) & `scripts/check-registry.mjs`

### Verified Repo Implementation
- `AlUmmahNow`: `apps/api-videos/src/index.ts`, `apps/api-videos/wrangler.jsonc`, `apps/api-videos/src/routers/*.router.ts`, `apps/api-videos/src/middleware/{auth,bot-protection,upload-limits}.ts`, `apps/api-videos/src/endpoints/video/{videoThumbnailUpload,subtitlesUpload,tus/tusProxy}.ts`, `apps/api-videos/src/endpoints/audio/{audioTracks,upload}.ts`, `apps/api-videos/src/endpoints/live/liveReminders.ts`, `apps/api-videos/src/endpoints/library/notes.ts`, `apps/api-videos/src/endpoints/community/{upload-images,upload-gif}.ts`, `apps/api-videos/src/lib/{channelAccess,creatorTiers,videoTrash,studioLimits,api-error,token-revocation,admin/jobs,media/r2-tus,media/ingest,uploads/lifecycle,subtitles/index}.ts`, `packages/shared-types/src/{features,feature-registry,feature-routes,channel-roles,creator-tiers,request-origin,admin-audit,admin-content,api-error,token-audience,video,subtitle,queue}.ts`, `apps/web/src/lib/upload/{video-formats,resilient-tus}.ts`, `apps/web/src/lib/{studio/nav,constants/uploadConfig}.ts`, `apps/admin-api/src/{middleware/auth,lib/token-revocation}.ts`, `apps/websocket-server/src/{auth,websocket,token-revocation}.ts`, `apps/processor/src/{messageProcessor,review/pipeline,review/provider}.ts`, `apps/media/src/index.ts`.
- `AlUmmahNowAuth` & `openauth`: `apps/auth/src/{index,router,routes/authorize,confidential-clients,handlers/refresh-check,revocation/install-routes,revocation/revocation-list}.ts`, `packages/auth-contract/client-scopes.ts`, `packages/openauth/src/{issuer,access-token-claims,device,discovery}.ts`.

### External Specifications & Benchmarks (Accessed `2026-12-02`)
- Model Context Protocol (`2026-07-28` latest spec & compat): Changelog, Streamable HTTP, Versioning, Authorization, Discovery, Elicitation (`MRTR` & Phishing), Tools, Caching — https://modelcontextprotocol.io/specification/2026-07-28/changelog · https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http · https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning · https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization · https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery · https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation · https://modelcontextprotocol.io/specification/2026-07-28/server/tools · https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching
- MCP Apps & CSP Issue: https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/ · https://github.com/anthropics/claude-ai-mcp/issues/40 (open bug updated `2026-11-17`)
- Anthropic Claude Connectors & Claude Code MCP: https://claude.com/docs/connectors/building/index · https://claude.com/docs/connectors/building/authentication · https://claude.com/docs/connectors/building/submission · https://claude.com/docs/connectors/building/files · https://claude.com/docs/connectors/building/mcp-apps/quickstart · https://code.claude.com/docs/en/mcp
- OpenAI Plugins / ChatGPT Apps SDK: https://developers.openai.com/plugins/build/mcp-server · https://developers.openai.com/plugins/build/auth · https://developers.openai.com/plugins/reference
- YouTube Data API v3: https://developers.google.com/youtube/data/guides/using_resumable_upload_protocol · https://developers.google.com/youtube/v3/determine_quota_cost
- Vimeo API: https://help.vimeo.com/hc/en-us/articles/12427702539665-How-to-upload-videos-from-a-server · https://developer.vimeo.com/api/upload/videos
- Mux Video API: https://www.mux.com/docs/api-reference/video/direct-uploads · https://www.mux.com/docs/core/make-api-requests
