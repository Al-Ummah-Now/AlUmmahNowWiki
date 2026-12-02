[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# AUN-AGENTS: Agent Access via Remote MCP & CLI

| | |
|---|---|
| **ID** | `AUN-AGENTS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (`apps/mcp`, `apps/api-videos`, `apps/processor`, `apps/media`, `apps/admin-api`, `apps/admin-web`, `apps/web`, `packages/shared-types`, `packages/api-client` *(new)*, `packages/cli` *(new)*), [AlUmmahNowAuth](../repos/AlUmmahNowAuth.md) (`apps/auth`, `apps/profile`, `packages/auth-contract`), [openauth](../repos/openauth.md) (`packages/openauth`), [AlUmmahNowUI](../repos/AlUmmahNowUI.md) (`apps/dev`) |
| **Status** | **planned** (spec revised 2026-12-02 after review; awaiting owner decisions `AGT-D1`–`AGT-D12` and `AGT-D2` CSP spike before implementation) |
| **Last updated** | 2026-12-02 |
| **Origin** | Owner request, 2026-12-02 ("spec an mcp for allowing agents to post videos to alummah now, and to drive the studio app — or connectors/cli") |

---

## 1. Goal, Personas & Non-Goals

Enable AI assistants and scripts to run Al Ummah Now creator workflows end to end on behalf of an authenticated creator, through two interfaces sharing **one typed API surface**:

1. **Remote MCP Server (`mcp.alummahnow.net/mcp`)** — implements the latest [MCP `2026-07-28` specification](https://modelcontextprotocol.io/specification/2026-07-28/changelog) over Streamable HTTP (stateless, per-request `_meta`, `server/discover`, `InputRequiredResult`, `ttlMs` / `cacheScope`, OAuth 2.1 + PKCE + CIMD) with dual-era [`2025-11-25` backward compatibility](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) for older hosts, plus a local `stdio` bridge (`aun mcp`) for coding agents.
2. **Official CLI (`@al-ummah/cli`, binary `aun`)** — scriptable, CI-friendly command-line tool mirroring every Studio operation for terminal automation, chunked resumable TUS uploads, and local workflows.

**Full "Drive the Studio App" Parity:** Covers everything creators and channel teammates do across Web Studio ([AUN-CREATOR-STUDIO](AUN-CREATOR-STUDIO-web-creator-studio.md)), Mobile Studio ([E18](E18-studio-mobile.md)), and Desktop Studio ([E19](E19-studio-desktop.md)): channel management, ownership move offers, team members and personal invites, uploads (TUS + async URL pull + batch), thumbnails, Shorts, metadata, chapters, captions/translations/Quran editions, binary multi-audio tracks, publish/schedule/premieres, playlists, live streams & chat moderation, comments moderation & blocks, community posts/media & scholar cards, private video study notes, analytics & retention, brand kit & upload defaults, YouTube import, social network connections/autopost/webhooks, scholar site pages, and 30-day soft delete/restore.

### 1.1 Target Personas

| Persona | Primary Client | Main Workflows |
|---|---|---|
| **Creator using an AI assistant** | Claude Connectors, ChatGPT Apps | Pull or upload a recording, draft chapters/tags/captions, check analytics, hold or reply to comments, confirm schedule/publish |
| **Technical creator / media team** | `aun` CLI in shell/CI, Claude Code / Codex (`aun mcp`) | Resumable TUS batch uploads of long recordings, synced thumbnails/subtitles/audio tracks, scripted playlist curation, `--json` pipelines |
| **Scholar / institution migrating archives** | `aun` CLI + Remote MCP | Async URL pull from institutional archives, YouTube import setup, Quran edition & Arabic/English translation drafts, release schedules |

### 1.2 Explicit Non-Goals

- **No shared/static API keys:** Every call runs as an individual signed-in user through AlUmmahNowAuth OAuth 2.1 with explicit consent and per-client revocation.
- **No viewer-only social automation:** Agents do not subscribe/unsubscribe to channels, like/dislike videos or posts, vote in polls, set viewer **live reminders** (`POST/DELETE /api/live-streams/:id/reminders` in `liveReminders.ts`), or post viewer comments on other channels (Studio replies/moderation and channel community posts are in scope).
- **No admin/payment mutations:** No `admin-api` routes, billing/monetisation setup ([D4](decisions.md#d4-monetisation)), or approval-workflow bypasses ([AUN-WORKFLOWS](AUN-WORKFLOWS-approval-workflows.md)).
- **No unmoderated auto-publishing:** Agents never bypass [AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md) or [E28](E28-ai-moderation.md); AI never deletes content.
- **No Stripe / no always-on infrastructure:** Stay serverless on Cloudflare Workers, D1, KV, R2, Queues, and existing Containers ([O1](decisions.md#o1-cost-conscious-design)). Never mention internal budget caps.

---

## 2. Fixed Platform Constraints (Owner Decisions)

| Constraint | Wiki / Code Source | Enforcement in `AUN-AGENTS` |
|---|---|---|
| **Invite-only creators & tiers** | [O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers), [CHAT-CREATOR-TIERS](CHAT-CREATOR-TIERS-creator-tiers.md), `packages/shared-types/src/creator-tiers.ts` | Agent access requires both tier capability (`CreatorTier.agentAccess` or admin per-user override) and master feature switch (`agentAccess`, default `false`). |
| **Hidden when off** | [Product rules](../guides/product-rules.md), [AUN-FEATURES](AUN-FEATURES-feature-switches.md), [O39](decisions.md#o39-one-features-page-and-server-enforced-switches), `features.ts` | Read `GET /api/me/features`. While `agentAccess` is `false`, Studio/Profile UI hides all agent links and API/MCP routes return `404 feature_off` with zero upsell text. |
| **Auth / Video role separation** | [Authentication](../guides/authentication.md), [Roles](../guides/roles.md), [AUN-CHANNEL-ROLES](AUN-CHANNEL-ROLES-channel-roles.md), `channel-roles.ts` | AlUmmahNowAuth issues identity and OAuth scopes only and depends on zero apps. Channel roles (`owner`/`admin`/`editor`/`moderator`) stay in `api-videos` R2 channel records and are evaluated live per request. |
| **Always async with DLQ** | [O26](decisions.md#o26-always-async-with-admin-visible-errors), `apps/api-videos/src/lib/admin/jobs.ts` | Heavy operations (URL pull, transcoding, captions, translations, playlists, YouTube import) run via Cloudflare Queues with retries + DLQ and per-job visibility in Admin Troubleshooting. |
| **Soft delete (30 days)** | [Data lifecycle](../guides/data-lifecycle.md), `apps/api-videos/src/lib/videoTrash.ts` | Deletes use soft delete (`admin_deletions`, 30-day restore). Permanent purge requires `videos:delete` + interactive confirmation (MCP MRTR Form or CLI `--yes --confirm-permanent`). |
| **Moderation parity & safety** | [AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md), [E28](E28-ai-moderation.md) | Agent uploads enter the exact same pre-publication review and AI safety pipeline as Studio uploads. AI only holds; humans decide. |
| **Provenance & audit** | [AUN-ORIGIN](AUN-ORIGIN-request-origin.md), `request-origin.ts`, `admin-audit.ts`, `/api/channels/:id/audit` | Every write records `"via <client name>"` / `«عبر <client name>»` from verified OAuth client identity, shown in Studio and Videos Admin Audit. |
| **Bilingual EN & AR rules** | [Copy tone](../guides/copy-tone.md), [Numbers & dates](../guides/numbers-and-dates.md), [Glossary](../guides/glossary.md) | All tool metadata, elicitation prompts, consent copy, and errors ship in `en` and `ar`, using `مرئي / مرئيات` and Eastern Arabic digits `٠–٩` (`ar-u-nu-arab`, no grouping). |

---

## 3. Architecture & Shared API Surface

```
  Claude / ChatGPT              Coding Agent (IDE)             Scripts / CI / Terminal
  (Streamable HTTP +            (stdio via `aun mcp`           (`aun` CLI + OS Keychain
   OAuth 2.1 + MRTR + UI)        bridging to apps/mcp)          + TUS 50 MB chunks)
           |                              |                              |
           v                              v                              |
  +-----------------------------------------------+                      |
  | apps/mcp                                      |                      |
  | - mcp.alummahnow.net / mcp.{qa,stage}.*       |                      |
  | - POST /mcp (2026-07-28 + 2025-11-25 compat)  |                      |
  | - /.well-known/oauth-protected-resource/mcp   |                      |
  | - MRTR InputRequiredResult + ui:// MCP Apps   |                      |
  | - /connect?e=... phishing-bound OAuth relay   |                      |
  +-----------------------+-----------------------+                      |
                          | Service Binding (API_VIDEOS)                 | Direct HTTPS
                          | + RFC 8693 exchanged token                   | (aud = videos.api)
                          v                                              v
  +------------------------------------------------------------------------------------+
  | apps/api-videos (videos.api.alummahnow.net / videos.api.{qa,stage}.alummahnow.net) |
  | - OpenAPI (/api/openapi.json) -> shared generated SDK (`packages/api-client`, new) |
  | - OAuth JWT + Audience + Revocation + Scopes + bot-protection verified-agent gate  |
  | - `requireFeature('agentAccess')` + tier/override gate + live `channelId` RBAC     |
  | - Resumable TUS (/api/videos/tus) + Async URL Pull (/api/videos/upload/pull)       |
  +-----------------------------------------+------------------------------------------+
                                            | Enqueues jobs / writes R2 / reads D1
                                            v
                   Cloudflare Queues + DLQ -> apps/processor + apps/media (FFmpeg)
                   R2 (originals/hls/channels) · D1 (audit/jobs/tiers/search)
                   KV (`IDEMPOTENCY_KV`, `TOKEN_REVOCATIONS`, agent client kill-switch)
```

### 3.1 Workers, Packages & Environment Hostnames

Hostnames follow [Environments](../guides/environments.md) (`.qa.` / `.stage.` after the service label):

| Component | Repo & Path | QA / Stage / Prod Host | Responsibility |
|---|---|---|---|
| **Remote MCP Worker** *(new)* | `AlUmmahNow/apps/mcp` | `mcp.qa.alummahnow.net` · `mcp.stage.alummahnow.net` · `mcp.alummahnow.net` | Streamable HTTP `POST /mcp` (`2026-07-28` primary; `2025-11-25` compat), PRM metadata, `server/discover`, JWT + `aud` + scope verification, dynamic `tools/list`, MRTR `InputRequiredResult`, `/connect` phishing-safe OAuth relay, `ui://` MCP Apps. Stateless Worker ([O1](decisions.md#o1-cost-conscious-design); see `AGT-D1`). |
| **Shared API Client** *(new)* | `AlUmmahNow/packages/api-client` | Internal workspace package | TypeScript client generated from `api-videos` `/api/openapi.json` ([AR-1](AR-1-api-roadmap-phase-1.md)), shared by `apps/mcp` and `packages/cli` so endpoints, schemas, and `ApiErrorBody` handling never diverge. |
| **Official CLI** *(new)* | `AlUmmahNow/packages/cli` | `@al-ummah/cli` (`aun`) | Node 22+ TypeScript CLI distributed via npm, Homebrew, and GitHub releases: Studio subcommands (`aud=https://videos.api.alummahnow.net`), chunked TUS uploader, and `aun mcp` pure `stdio` bridge to `apps/mcp`. |
| **Core Video API** | `AlUmmahNow/apps/api-videos` | `videos.api.{qa,stage,}.alummahnow.net` | Canonical enforcement: `agentAccess` switch, `CreatorTier.agentAccess` + per-user override, JWT `aud` + `scope`, live channel role RBAC, bot-protection verified-agent path, async URL pull + quota, `"via <client name>"` audit. |
| **Ingest Queue / Processor** | `AlUmmahNow/apps/processor` + `apps/media` | Internal workers/container | Async URL-pull multipart ingest into R2 originals (`VIDEO_INGEST_PULL_QUEUE` + `VIDEO_INGEST_PULL_DLQ`), then existing `ingestMedia` + FFmpeg + AI moderation (`E28`) + review (`AUN-VIDEO-REVIEW`). |
| **Auth & Consent** | `AlUmmahNowAuth/apps/auth`, `openauth` | `auth.{qa,stage,}.alummahnow.net` | Consent UI (`prompt=consent`), user scopes on user grants, RFC 8707 `resource` -> `aud`, RFC 9207 `iss`, RFC 8693 token exchange, CIMD resolution + allowlist, per-client revocation `g:<uid>:<cid>`. |
| **Account Hub** | `AlUmmahNowAuth/apps/profile` | `profile.auth.{qa,stage,}.alummahnow.net` | Lists connected OAuth agents/CLI clients, granted scopes, last-used timestamp, and one-click revoke ([AUTH-ACCOUNT-HUB](AUTH-ACCOUNT-HUB-account-hub.md) §B4). |

### 3.2 Solving Bot Protection, Audience & CORS in `api-videos`

1. **`scriptedClientBlock()` & `requireHuman()` (`apps/api-videos/src/middleware/bot-protection.ts`):** In production with `TURNSTILE_MODE=enforce`, `BAD_AGENT` User-Agents receive `403 forbidden_client`, and `requireHuman()` blocks `POST` comments, community posts, live chat, and reports without Turnstile unless `client` is in `NATIVE_CLIENT_IDS`.
   - **Spec:** Extend `bot-protection.ts` / `lib/bot-guard.ts` to allow **verified agent requests**: requests bearing a cryptographically valid Auth JWT for a registered/allowlisted agent or CLI client (matching verified `client_id` / `act.client_id`, `aud=https://videos.api.alummahnow.net`, and `X-AUN-Client: aun-mcp/<ver>` or `aun-cli/<ver>`). Never trust headers alone.
   - Verified agent calls bypass the unauthenticated script UA block and Turnstile UI, and pass instead through dedicated Edge Rate Limiting bindings (`AGENT_READ_LIMITER`, `AGENT_WRITE_LIMITER` matching the existing `*_LIMITER` naming in `apps/api-videos/wrangler.jsonc`), `agentAccess` switches, and per-client kill switches. Unauthenticated scripted requests keep `403 forbidden_client`.
2. **`checkAudience` / `AUD_MODE` (`packages/shared-types/src/token-audience.ts`, `middleware/auth.ts`):**
   - `token-audience.ts` currently holds a static UUID allowlist (`FIRST_PARTY_CLIENT_IDS`). Extend it to accept first-party client IDs **plus** the canonical `api-videos` resource URI (`https://videos.api.alummahnow.net`, or QA/stage equivalents).
   - **Strict boundary:** Tokens minted for MCP (`aud = https://mcp.alummahnow.net/mcp`) are accepted **only by `apps/mcp`** and **rejected on the public `videos.api.alummahnow.net` edge**. `apps/mcp` obtains a downscoped API token (`aud = https://videos.api.alummahnow.net`, carrying `act: { client_id, client_name }`) via RFC 8693 Token Exchange ([§4.2](#42-closing-auth-gaps-alummahnowauth--openauth), `AGT-D9`) before calling `API_VIDEOS`. Direct CLI calls authenticate with `resource=https://videos.api.alummahnow.net`.
3. **CORS (`apps/api-videos/src/index.ts:184-190` and `apps/mcp`):**
   - Currently `apps/api-videos/src/index.ts:186` lists `['Content-Type', 'Authorization', 'X-Requested-With', 'X-Turnstile-Token', 'X-AUN-Bot-Bypass', 'channelId', 'userId', 'Tus-Resumable', 'Upload-Length', 'Upload-Metadata', 'Upload-Offset', 'Upload-Defer-Length', 'Upload-Concat', 'X-App-Locale', 'If-None-Match']` with `credentials: false`. Notice **`X-AUN-Client` and `If-Match` are missing today**.
   - Add **`X-AUN-Client`**, **`If-Match`**, and **`Idempotency-Key`** to `api-videos` `allowHeaders`, and add explicit host MCP App sandbox origin support in `allowOrigin` (for `ui://aun/uploader` direct TUS uploads using Bearer `uploadToken`, keeping `credentials: false`).
   - On `apps/mcp`, allow Streamable HTTP headers **`Mcp-Method`**, **`Mcp-Name`**, **`Authorization`**, **`X-App-Locale`**, **`MCP-Protocol-Version`**, and legacy compat header **`Mcp-Session-Id`** ONLY for `2025-11-25` clients.

---

## 4. Authentication, OAuth 2.1, Consent, Roles & Revocation

### 4.1 MCP (`2026-07-28` + `2025-11-25` Compat), Claude & ChatGPT Requirements

Verified `2026-12-02` against primary specifications ([MCP `2026-07-28` Changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog), [Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), [Discovery](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery), [Claude Connector Auth](https://claude.com/docs/connectors/building/authentication), [OpenAI Plugins Auth](https://developers.openai.com/plugins/build/auth)):

1. **Streamable HTTP Transport (`2026-07-28` & Compat):**
   - Primary endpoint: **`POST https://mcp.alummahnow.net/mcp`** (stateless; no `Mcp-Session-Id`, no `initialize` handshake). Clients send per-request `_meta.io.modelcontextprotocol/protocolVersion`, `clientCapabilities`, `clientInfo` plus Streamable HTTP headers `Mcp-Method` and `Mcp-Name` (`SEP-2243`), and receive `200 application/json` or request-scoped `text/event-stream` (`X-Accel-Buffering: no`), plus **`server/discover`** RPC (`SEP-2575`). Confirmations/questions return **`InputRequiredResult`** (`resultType: "input_required"` with `inputRequests` / `requestState`) per MRTR (`SEP-2322`); normal results carry `resultType: "complete"`.
   - Dual-era compatibility ([`Versioning`](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)): clients sending `initialize` (legacy `2025-11-25`) are served via a thin `2025-11-25` compat handler without breaking stateless operation, while legacy `GET`/`DELETE /mcp` return `405 Method Not Allowed` for `2026-07-28` requests (`Last-Event-ID` ignored).
2. **Protected Resource Metadata (`RFC 9728`):**
   - Canonical `resource` MUST include the path: **`https://mcp.alummahnow.net/mcp`** (`https://mcp.{qa,stage}.alummahnow.net/mcp`).
   - Serve `GET https://mcp.alummahnow.net/.well-known/oauth-protected-resource/mcp` (primary path-insertion URI per RFC 9728 & Claude/MCP discovery order) AND `/.well-known/oauth-protected-resource` (root fallback):
     - `resource`: `"https://mcp.alummahnow.net/mcp"`
     - `authorization_servers`: `["https://auth.alummahnow.net"]` (primary issuer first; Claude reads only the first entry)
     - `scopes_supported`: resource scopes only (`videos:read`, `videos:write`, `channels:read`, `analytics:read` — **never `offline_access`**, keeping PRM strictly resource-scoped)
     - `bearer_methods_supported`: `["header"]`
     - `resource_documentation`: `"https://alummahnow.dev/en/agents/"`
   - Unauthenticated requests to `/mcp` MUST return HTTP **`401 Unauthorized`** with `WWW-Authenticate: Bearer resource_metadata="https://mcp.alummahnow.net/.well-known/oauth-protected-resource/mcp", scope="videos:read channels:read"`.
3. **Authorization Server Metadata (`RFC 8414` / OIDC Discovery):**
   - Extend `openauth/packages/openauth/src/discovery.ts` to advertise:
     - `client_id_metadata_document_supported: true`
     - `token_endpoint_auth_methods_supported`: include `"none"` (required alongside CIMD so Claude selects CIMD instead of DCR; [Claude Connector Auth](https://claude.com/docs/connectors/building/authentication#dcr-and-cimd-details)) and `"private_key_jwt"` (signed client assertion supported by ChatGPT and Claude CIMD; advertised when `private_key_jwt` verification is wired in `openauth`)
     - `code_challenge_methods_supported: ["S256"]` (already emitted)
     - `authorization_response_iss_parameter_supported: true` (RFC 9207 `iss` in every auth & error response)
     - `scopes_supported`: `openid`, `profile`, `email`, `offline_access` (kept in AS metadata so Claude appends `offline_access` for refresh tokens!) + resource scopes from §4.3.
4. **OAuth 2.1 + PKCE (`S256`) + Resource Indicators (`RFC 8707`):** Mandatory PKCE `S256` on every user flow ([AUTH-R2](AUTH-R2-auth-oauth.md)). Every `/authorize` and `/token` call sends `resource` (`https://mcp.alummahnow.net/mcp` or `https://videos.api.alummahnow.net`). `/token` MUST accept `application/x-www-form-urlencoded` and answer well within Claude's 10s (`/authorize` discovery/token) and 30s (refresh) timeouts.
5. **Client Registration Strategy (`AGT-D3`):**
   - **Pre-registered clients (`oauth_clients` in Auth D1):** `aun-cli` (public PKCE with RFC 8252 `127.0.0.1` loopback + RFC 8628 `device_code`), optional Anthropic-held portal credentials (`https://claude.ai/api/mcp/auth_callback` ONLY — hosted Claude apps do not use `claude.com`), and OpenAI ChatGPT App credentials (`https://chatgpt.com/connector_platform_oauth_redirect`).
   - **Client ID Metadata Documents (CIMD) with Admin Allowlist (`AGT-D3`):** Support HTTPS URL `client_id` for Claude Connectors / Claude Code (`https://claude.ai/oauth/claude-code-client-metadata`) and ChatGPT (`https://chatgpt.com/oauth/client.json` once RFC 9207 `iss` is live, else callback-ID CIMD `https://chatgpt.com/oauth/{callback_id}/client.json`). Accept **port-agnostic loopback redirects on both `http://localhost/callback` and `http://127.0.0.1/callback`** (explicitly required by Claude Code, [Claude Auth Docs](https://claude.com/docs/connectors/building/authentication#callback-urls)). Fetch CIMD JSON once (timeout <=3s, strict SSRF guard, <=32 KB, KV cached), restricted to an **admin-approved domain/CIMD URL allowlist** matching invite-only policy.
   - **Open Dynamic Client Registration (`RFC 7591`):** Permanently disabled (`registration_endpoint` omitted). Re-enabling requires an explicit ADR only if a required first-tier MCP host drops both CIMD and pre-registered credentials.
6. **Tool-Level Auth & No Primary Auth via Elicitation:**
   - Per ChatGPT Plugins Auth ([OpenAI Plugins Auth](https://developers.openai.com/plugins/build/auth), [Reference](https://developers.openai.com/plugins/reference)), tool descriptors include `securitySchemes: [{ type: "oauth2", scopes: [...] }]` and `_meta["securitySchemes"]`, and insufficient-scope runtime errors emit HTTP `403` / tool `isError: true` with `_meta["mcp/www_authenticate"]` containing `error="insufficient_scope"` + `error_description`. Include `get_profile` / `aun_whoami` with `_meta["openai/profile"]: true` and stable opaque `id` (`sub`) for ChatGPT multi-account support.
   - Per MCP `2026-07-28`, URL-mode Elicitation MUST never be used for Al Ummah Now primary sign-in; it runs only for external third-party OAuth (`YouTube Import`, `Social Connect`) routed through `mcp.alummahnow.net/connect`.

### 4.2 Closing Auth Gaps (`AlUmmahNowAuth` & `openauth`)

Code inspection identified **six specific gaps** in `AlUmmahNowAuth` and `openauth` that this epic closes:

1. **Consent Screen & Stored Grants (`AlUmmahNowAuth/apps/auth/src/routes/authorize.ts:179-186` currently returns `501` for `prompt=consent`):**
   - Implement bilingual Fawanees consent UI (`en`/`ar`, RTL) backed by `alummahnow_agent_consents` in Auth D1.
   - Display: verified client name & domain/logo, **prominently display the redirect URI host** (with an explicit warning badge when redirecting to `localhost` / `127.0.0.1` loopback, per MCP/Claude spec), user email (`sub`), requested scopes in plain words, and notice that channel writes follow current channel roles.
   - Trigger consent on first authorization or scope expansion (`scope_upgrade`); silent SSO skips consent only when an active consent record covers >= the requested scopes. Preserve `Auth` independence ([Authentication](../guides/authentication.md)): Auth never calls `api-videos` during `/authorize` or `/token`.
2. **User-Delegated Scopes (`openauth/packages/openauth/src/issuer.ts`, `packages/auth-contract/client-scopes.ts`):**
   - Today `issuer.ts` carries `scope` on `client_credentials`, not user grants. Preserve, validate, and embed granted user `scope` across `authorization_code`, `device_code`, and `refresh_token` grants + JWT `scope` claim, and register all §4.3 scopes in `client-scopes.ts`.
3. **RFC 8707 `resource` -> `aud` Binding (`openauth/packages/openauth/src/issuer.ts:1332` & `packages/shared-types/src/token-audience.ts:20-105`):**
   - `issuer.ts:1332` currently hardcodes `aud: value.clientID`. Update `openauth` to validate requested `resource` against registered canonical URIs (`https://mcp.alummahnow.net/mcp`, `https://videos.api.alummahnow.net` and QA/stage counterparts) and mint `aud = resource`.
   - Extend `token-audience.ts` `checkAudience` to allow first-party UUIDs plus `https://videos.api.alummahnow.net`. Reject `aud=https://mcp.alummahnow.net/mcp` on the public `videos.api` edge.
4. **RFC 9207 `iss` in Authorization Responses (`openauth/packages/openauth/src/issuer.ts:962-963, 2856-2859` & `discovery.ts`):**
   - Include `iss` on every successful (`code`, `state`, `iss`) and error (`error`, `error_description`, `state`, `iss`) authorization redirect, and advertise `authorization_response_iss_parameter_supported: true` in `discovery.ts` (required for ChatGPT stable callback URI).
5. **RFC 8693 Token Exchange + Client Metadata / CIMD + `localhost`/`127.0.0.1` Loopback Support:**
   - Support CIMD HTTPS metadata resolution (allowlisted domains, KV-cached, <=3s timeout), port-agnostic `localhost` + `127.0.0.1` loopback redirects, and RFC 8693 Token Exchange (`grant_type=urn:ietf:params:oauth:grant-type:token-exchange`) so `apps/mcp` exchanges an incoming user MCP token (`aud=mcp`) into a downscoped `api-videos` token (`aud=videos.api`, preserving `sub`, `scope`, `locale`, plus `act: { sub, client_id, client_name }`).
6. **Token Refresh, Frozen Site Roles, Live Channel Roles & Per-Client Revocation:**
   - **Account status & site roles (`refresh-check.ts:61-73` & `apps/auth/src/index.ts:681-689`):** `refresh-check.ts` checks `user.deleted_at !== null || user.status === 'deleted'` and `user.status !== 'active'` (note: D1 has no `disabled_at` column), and `onRefresh` in `index.ts:681-689` already re-reads RBAC roles for refreshed tokens. Access tokens stay valid up to 15 min (`ACCESS_TOKEN_TTL`), unless revoked via `TOKEN_REVOCATIONS` KV (`u:<userId>`, `s:<sid>`, propagating within ~10–30s).
   - **Per-client revocation key (`g:<userId>:<clientId>`):** Write composite revocation keys on Account Hub disconnect or Admin kill so access tokens and refresh families for one agent die within ~10–30s without signing out web/native Studio.
   - **Channel roles (`owner`/`admin`/`editor`/`moderator`):** Evaluated live per request in `api-videos` (`memberMayActAs`, `canOnVideo`) against R2 channel records — role changes take effect immediately on the very next call.
   - **Locale claim (`locale: 'en' | 'ar'`):** Included in issued access tokens from the user's Auth/profile language preference so `apps/mcp` can localize `tools/list` cleanly ([§7.3](#73-locale-selection-rule)).

### 4.3 OAuth Scopes Matrix

Default minimum scope in PRM / initial discovery: `videos:read channels:read`. Note `openid profile email offline_access` stay in Auth metadata so OIDC clients request them appropriately.

| Scope | Grants | Required Live Channel Role / Cap (`channel-roles.ts`) | Risk Tier |
|---|---|---|---|
| `openid profile email offline_access` | Identity claims + 30-day sliding rotating refresh token | — (authenticated user) | Standard |
| `videos:read` | Videos, Shorts, schedules, upload status, chapters, captions, audio tracks, upload defaults, trash list, review state, personal study notes read | `video.view_private` (`owner`, `admin`, `editor`) + public metadata | Read |
| `videos:write` | TUS initiate/resume/complete, async URL pull, thumbnail upload, video metadata, chapters, audio track chunk upload, recitation metadata, personal study notes write, review appeal/resubmit | `video.upload` / `video.edit` (`owner`, `admin`, `editor`) | Write |
| `videos:publish` | Publish now, schedule, bulk schedule, create/swap premiere, change visibility to `public`/`unlisted` | `video.schedule` / `video.edit` + tier + review rules | Elevated Write |
| `videos:delete` | Soft delete / bulk delete (30d trash), restore, permanent purge (requires extra confirmation) | `video.delete` (`owner`, `admin`; `editor` own uploads only via `canDeleteVideo`) | Destructive |
| `captions:write` | Upload `.srt`/`.vtt`/`.sbv`, create/cancel transcribe & translate jobs (meters `captionMinutesMonth` + grants), edit/publish drafts, AI title suggestions, Quran translation settings | `video.edit` (`owner`, `admin`, `editor`) | Metered Write |
| `playlists:write` | Playlists CRUD, add/remove/bulk/reorder items, upload-adds rules, job polling | `playlist.manage` (`owner`, `admin`, `editor`) | Write |
| `live:write` | Live streams CRUD, masked/revealed RTMP ingest, start/end live stream, live chat settings | `live.manage` (`owner`, `admin`) + live tier | Elevated Write |
| `comments:moderate` | Comments inbox, approve/hold/pin/heart/reply/delete, bulk moderation, live chat moderation, channel commenter blocks | `comment.moderate` / `live.moderate` (`owner`, `admin`, `moderator`) | Moderate |
| `analytics:read` | Channel overview, top content, metrics timeseries, per-video analytics, retention curves, CSV export | `analytics.view` (`owner`, `admin`) | Read |
| `channels:read` | List channels, read team members, outgoing invites, personal channel invites inbox, move offers, channel audit log, brand kit/assets, upload defaults | `members.view` / `channel.view_private` (`owner`, `admin`; `editor`/`mod` see own role) | Read |
| `channels:write` | Channel profile, avatar/cover, handle (owner), sections, tabs, team invites & non-owner role changes, accept/decline personal invites, ownership move offers (owner), brand kit/assets, upload defaults, soft-delete channel (owner) | `channel.edit` / `members.manage` / `members.manage_admins` / `channel.handle` / `channel.delete` | Destructive / Admin |
| `social:write` | Community posts CRUD, community image/GIF upload, scholar cards, social connect/confirm/accounts, templates, deliveries, webhooks, share-kit | `post.manage` / `channel.edit` | Write |
| `sites:write` | Scholar site settings, preview, pages CRUD, page revisions restore (`sites.router.ts`) | `channel.edit` | Write |
| `import:write` | YouTube import `/connect`-bound Google OAuth, selection, playlist matches, start/retry/cancel, link-back CSV | `video.upload` + tier | Elevated Write |

### 4.4 CLI Authentication & Token Handling

Pick **one unambiguous security model** for the CLI (`@al-ummah/cli` / `aun`):

1. **`aun auth login`:** Opens system browser with RFC 8252 `http://127.0.0.1:<port>/callback` PKCE `S256` flow targeting `resource=https://videos.api.alummahnow.net` (or `--device` for RFC 8628 `device_code` in headless SSH/CI). Multi-profile support via `--profile` and `--env qa|stage|prod`.
2. **OS Keyring Storage & Protected Headless Fallback:**
   - Tokens are stored in OS credential storage (`macOS Keychain`, `Linux Secret Service`, `Windows Credential Manager`).
   - Headless environments without an OS keyring store encrypted credentials in `~/.config/alummahnow/credentials.enc` (`0600`) **using either a key wrapped by an OS hardware/keychain key OR a master passphrase read solely from `$AUN_KEYRING_PASSPHRASE` (fail closed if neither is available)**. Never store a plaintext encryption key beside `credentials.enc` where local coding agents can read it.
3. **`aun mcp` Pure `stdio` Bridge:**
   - `aun mcp` acts strictly as a **`stdio`-to-Streamable-HTTP bridge to `mcp.alummahnow.net/mcp`**, authenticating with a dedicated MCP token (`aud=https://mcp.alummahnow.net/mcp`) **held strictly in-process in memory** inside the `aun mcp` Node process and never serialized over stdout or returned inside MCP responses.
4. **No Raw Token Printing:**
   - Forbid `aun auth token --print` or any flag/subcommand that prints raw access or refresh tokens to stdout, preventing coding agents from exfiltrating OAuth tokens via shell commands. `aun auth status` / `aun auth whoami` print metadata only (`sub`, scopes, expiry, channels).

---

## 5. Acting Channel, Parity Surface (MCP Tools, CLI, Resources, Apps)

### 5.1 Explicit Per-Call Acting Channel

Web Studio uses an `"Acting as"` menu ([Help & tour](../guides/help-and-tour.md)); `api-videos` reads the `channelId` header (`channelIdMiddleware`). Because MCP (`2026-07-28`) is stateless and parallel tool turns target different channels:

- `apps/mcp` stores **no mutable active channel on the server**.
- Every channel-scoped tool accepts `channel_id`. When omitted:
  - If the caller accesses **1 channel**, default to it cleanly.
  - If the caller accesses **>1 channel**: **MCP returns an MRTR `InputRequiredResult` Form** listing those channels so the user selects one; **CLI exits non-zero (`exit 2`) and prints the available channel IDs and `@handle`s** (or reads `--channel <id|@handle>`, `$AUN_CHANNEL`, or client-local CLI profile default).
- Personal endpoints (`/api/upload-defaults`, `/api/library/notes*`, `/api/channel-invites*`, `/api/youtube-import/*`) operate under user scope (`sub`) with no `channelId` header required.

### 5.2 Shared Tool & CLI Surface (Full Studio Parity)

All tool names are `<=64` chars, emit `annotations` (`title`, `readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`), ChatGPT `securitySchemes`, accept optional `idempotency_key` (stored 24h in **`IDEMPOTENCY_KV`**), and return `resultType: "complete"` or MRTR `"input_required"`.

#### Group A — Identity, Channels, Team, Invites, Ownership, Brand Kit & Defaults

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Hints (`RO`/`Destr`/`Idem`) & Guards |
|---|---|---|---|---|
| `aun_whoami` | `aun auth whoami` | `GET /api/me/features` + `GET /api/channels/access` + quotas/tiers | `channels:read` | `RO=true, Destr=false, Idem=true`. Tagged `_meta["openai/profile"]: true` for ChatGPT multi-account ID (`sub`). |
| `aun_list_channels` | `aun channels list` | `GET /api/channels/access` | `channels:read` | `RO=true, Destr=false, Idem=true` |
| `aun_get_channel` | `aun channels get <ch>` | `GET /api/channels/:id`, `/about`, `/tabs`, `/sections` | `channels:read` | `RO=true, Destr=false, Idem=true` |
| `aun_create_channel` | `aun channels create` | `POST /api/channels` (checks `createChannel` switch & `maxChannels`) | `channels:write` | `RO=false, Destr=false, Idem=false` |
| `aun_update_channel` | `aun channels update <ch>` | `PUT /api/channels/:id`, `avatar` / `cover`, `tabs`, `sections*` | `channels:write` | `RO=false, Destr=false, Idem=true` |
| `aun_delete_channel` | `aun channels delete <ch>` | `DELETE /api/channels/:id` (soft-delete) | `channels:write` | `Destr=true`. **Mandatory MRTR Form confirm / CLI `--yes`.** |
| `aun_list_channel_members` | `aun channels members list <ch>` | `GET /api/channels/:id/members`, `GET /api/channels/:id/audit` | `channels:read` | `RO=true, Destr=false, Idem=true` |
| `aun_manage_channel_members` | `aun channels members <invite\|set-role\|remove\|cancel-invite>` | `POST/DELETE /api/channels/:id/invites*`, `PUT/DELETE /api/channels/:id/members/:userId` | `channels:write` | **`Destr=true`. Mandatory MRTR Form confirm** showing `{ targetUserOrEmail, role, channel }` (CLI `--yes`). **Agents can NEVER grant or change the `owner` role (`403` refused).** |
| `aun_manage_channel_invites` | `aun channels invites <list\|accept\|decline>` | `GET /api/channel-invites`, `POST /api/channel-invites/:id/accept`, `/decline` | `channels:read` / `channels:write` | `accept` & `decline` marked `Destr=true` with MRTR confirm / `--yes`. |
| `aun_manage_move_offers` | `aun channels transfer ...` | `GET /api/channels/:id/move-receivers`, `GET/POST /api/channels/:id/move-offers`, `GET/DELETE /api/move-offers*`, `POST /accept`, `/decline` | `channels:read` / `channels:write` | Initiating, accepting, or declining channel ownership transfer marked `Destr=true` + **mandatory MRTR confirm / `--yes`**. |
| `aun_manage_brand_kit` | `aun studio brand-kit ...` | `GET/PUT /api/studio/brand-kit`, `GET/POST/DELETE /api/studio/assets*` | `channels:read` / `channels:write` | `RO` / `Write` |
| `aun_manage_upload_defaults` | `aun defaults ...` | `GET/POST/PUT/DELETE /api/upload-defaults*` | `channels:read` / `channels:write` | `RO` / `Write` |

#### Group B — Uploads, Resumable TUS, Async URL Pull & Thumbnails

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Notes & Hints |
|---|---|---|---|---|
| `aun_initiate_upload` | `aun videos upload <file>` | `POST /api/videos/upload/initiate` (CLI streams 50 MB TUS chunks to `/api/videos/tus` + `POST /upload/complete`) | `videos:write` | Returns `videoId`, `tusUrl` in `structuredContent`, and scoped short-lived `uploadToken` **ONLY in tool `_meta`** (`ui://aun/uploader`), never in LLM-visible text/`structuredContent`. |
| `aun_pull_video_from_url` | `aun videos pull <url>` | **New:** `POST /api/videos/upload/pull` (SSRF check + Queue `VIDEO_INGEST_PULL_QUEUE` + DLQ) | `videos:write` | `openWorld=true, RO=false, Idem=true`. Enforces `agentAccess` + `uploads` tier quotas. |
| `aun_initiate_batch_upload` | `aun videos batch-upload <files...>` | `POST /api/videos/upload/batch/initiate` (`MAX_BATCH_SIZE = 15`, `upload-limits.ts:87`) | `videos:write` | `RO=false, Idem=true` |
| `aun_get_upload_status` | `aun videos status <videoId>` | `GET /api/videos/:id/upload-status`, `GET /api/videos/upload/resume/:videoId` | `videos:read` | `RO=true, Idem=true` |
| `aun_upload_thumbnail` | `aun videos thumbnail <id> <file\|url>` | `POST /api/videos/:id/thumbnail` (`validateImageBuffer` + `checkThumbnailShape`, max 2 MB, min 320x180) | `videos:write` | CLI uploads multipart; MCP pulls safe HTTPS URL <=2 MB or opens widget. `Idem=true` |

#### Group C — Videos, Shorts, Metadata, Chapters, Multi-Audio, Scheduling, Notes, Review & Trash

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Hints & Notes |
|---|---|---|---|---|
| `aun_list_content` | `aun videos list` / `shorts list` | `GET /api/channels/:id/content`, `/content/summary`, `/videos`, `/shorts`, `/deleted-videos` | `videos:read` | Filters: `kind`, `status`, `q`, `cursor`. `RO=true, Idem=true` |
| `aun_get_video` | `aun videos get <id>` | `GET /api/videos/:id`, `/chapters`, `/recitation`, `/schedule`, `/playback` | `videos:read` | `RO=true, Idem=true` |
| `aun_update_video` | `aun videos update <id>` | `PUT /api/videos/:id`, `PUT /api/videos/:id/recitation-metadata` | `videos:write` (or `publish` if `public`) | Default agent upload visibility is always `draft`/`private` (`AGT-D7`). |
| `aun_set_chapters` | `aun videos chapters set <id>` | `PUT /api/videos/:id/chapters` | `videos:write` | `RO=false, Idem=true` |
| `aun_manage_audio_tracks` | `aun videos audio ...` | `GET/POST/PATCH/DELETE /api/videos/:videoId/audio-tracks*`, `PUT /api/videos/:videoId/audio-tracks/:trackId/upload?offset=N` (raw chunks <=10 MB, `endpoints/audio/upload.ts`), `POST /complete`, `/detect`, `/retry` | `videos:read` / `videos:write` | CLI streams 10 MB binary chunks (`audio upload`); MCP supports metadata/detect/retry + widget/URL pull. Enforces `audioTracks` switch + `audioTracksPerVideo`. |
| `aun_publish_or_schedule` | `aun videos publish <id>` / `schedule` / `premiere` | `POST /api/videos/:id/publish-now`, `POST/PATCH/DELETE /schedule`, `POST /premiere` | `videos:publish` | Unconditional MRTR Form confirmation for immediate public publish (`CLI --yes`); `premiere_bad_time` (5m..1y). |
| `aun_bulk_videos` | `aun videos bulk <update\|schedule\|delete\|restore\|purge>` | `POST /api/videos/bulk-update`, `/bulk-schedule`, `/bulk-delete`, `/bulk-restore`, `/bulk-purge`, `/bulk/undo`, `POST /api/channels/:id/content/reprocess` | per op (`write`/`publish`/`delete`) | `bulk-delete`/`bulk-purge` marked `Destr=true` + MRTR confirmation / `--yes`. |
| `aun_delete_video` | `aun videos delete <id>` (`--permanent`) | `DELETE /api/videos/:id` (30d soft delete) or `/permanent` | `videos:delete` | `Destr=true`. Permanent delete requires MRTR confirmation / CLI `--yes --confirm-permanent`. |
| `aun_restore_video` | `aun videos restore <id>` | `POST /api/videos/:id/restore` | `videos:delete` | `RO=false, Destr=false, Idem=true` |
| `aun_review_action` | `aun videos review <appeal\|resubmit> <id>` | `POST /api/videos/:id/review/appeal`, `/resubmit` | `videos:write` | Appeals/resubmits held videos; agents cannot self-approve. |
| `aun_manage_notes` | `aun notes <list\|create\|update\|delete\|export>` | `GET/POST/PUT/DELETE /api/library/notes*`, `GET /api/library/notes/export.md` | `videos:read` / `videos:write` | Enforces `studyNotes` switch & `CreatorTier.notesMax` quota. Delete-all marked `Destr=true`. |

#### Group D — Captions, Translations, AI Title Suggestions & Quran Editions

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Notes & Hints |
|---|---|---|---|---|
| `aun_list_captions` | `aun captions list <videoId>` | `GET /api/videos/:videoId/subtitles*`, `/drafts*`, `/jobs`, `/minutes`, `/translated-metadata` | `videos:read` | `RO=true, Idem=true` |
| `aun_upload_captions` | `aun captions upload <videoId>` | `POST /api/videos/:videoId/subtitles` (`.srt`, `.vtt`, `.sbv` multipart; `subtitlesUpload.ts` has no 5 MB backend cap; MCP inline text arg capped at `1 MB` JSON-RPC argument limit), `PUT /default`, `PUT /drafts/:lang`, `POST /publish` | `captions:write` | `Idem=true` |
| `aun_start_caption_job` | `aun captions transcribe\|translate <videoId>` | `POST /api/videos/:videoId/captions/jobs`, `/translations`, `/jobs/:jobId/cancel` | `captions:write` | Consumes `captionMinutesMonth` + grants (`O26`). Checks `captionsTranscribe` / `captionsTranslate`. |
| `aun_manage_caption_titles` | `aun captions titles ...` | `GET/POST/PUT/DELETE /api/videos/:videoId/captions/title-suggestion`, `POST /bulk/caption-titles` | `captions:write` | `Idem=true` |
| `aun_manage_quran_settings` | `aun channels quran ...` | `GET/PUT/DELETE /api/channels/:channelId/quran-translations*`, `GET/PUT /translation-settings`, `GET /api/quran/translations` | `captions:write` | Checks `quranEditions` & `viewerTranslatedTitles`. |

#### Group E — Playlists, Live Streams, Comments, Community, Analytics, Import, Social & Sites

| MCP Tool Name | CLI Command | Underlying `api-videos` Endpoint | Scope | Notes & Hints |
|---|---|---|---|---|
| `aun_manage_playlists` | `aun playlists ...` | `GET/POST/PATCH/DELETE /api/playlists*`, `/videos/bulk`, `/videos/remove`, `/videos/order`, `/upload-adds`, `/jobs/:jobId*` | `channels:read` / `playlists:write` | Full playlist CRUD, ordered bulk ops, upload-adds rules |
| `aun_manage_live_streams` | `aun live ...` | `GET/POST/PATCH/DELETE /api/live-streams*`, `/ingest`, `/start`, `/end`, `PATCH /:id/premiere` | `videos:read` / `live:write` | `/ingest` masks stream key unless `reveal_secret: true` (audit-logged; `AGT-D11`). Ending/deleting active stream marked `Destr=true`. |
| `aun_moderate_live_chat` | `aun live chat ...` | `GET /api/live-streams/:id/chat`, `/held`, `POST /chat`, `/chat/:mid/moderate`, `PATCH /chat/settings` | `comments:moderate` | Enforces `liveChat` switch (`failClosed`). |
| `aun_moderate_comments` | `aun comments ...` | `GET /api/channels/:id/comments*`, `/videos/:id/comments*`, `/approve\|hold\|pin\|heart`, `POST /comments`, `DELETE`, `/comments/bulk`, `/blocks*` | `comments:moderate` | Creator replies, moderation, and channel commenter blocks |
| `aun_manage_community` | `aun posts ...` / `aun cards ...` | `GET/POST/PUT/DELETE /api/community/channels/:channelId/posts*`, `POST /api/community/media/upload/images`, `/gif` (`upload-images.ts`, `upload-gif.ts`), `/cards*`, `/cards/preview`, `/cards/jobs/:jobId` | `social:write` | Community text/poll posts + image/GIF upload + Scholar Knowledge Cards |
| `aun_get_analytics` | `aun analytics ...` | `GET /api/analytics`, `/summary`, `/metrics`, `/channels/:id`, `/videos/:id`, `/videos/:id/retention`, `/channels/:id/analytics/top-content` | `analytics:read` | CLI supports `--format json\|csv\|table`; MCP returns structured data + `ui://aun/analytics-card`. |
| `aun_manage_youtube_import` | `aun import youtube ...` | `GET /available`, `/status`, `POST /oauth/start` -> **URL MRTR via `/connect`**, `GET/PUT/POST /:importId*`, `GET /link-back.csv` | `import:write` | Enforces `youtubeImport` switch ([AUN-YT-IMPORT](AUN-YT-IMPORT-move-from-youtube.md)). |
| `aun_manage_social` | `aun social ...` | `GET /api/social/channel/:id`, `POST /connect` -> **URL MRTR via `/connect`**, `POST /connect/confirm`, `GET /telegram/:code`, `PATCH/DELETE /accounts/:accountId`, `/deliveries*`, `/webhooks*`, `/share-kit/:videoId`, `PUT /templates` | `social:write` | Webhook HMAC secrets masked by default (`AGT-D11`). |
| `aun_manage_scholar_site` | `aun sites ...` | `GET/PUT /api/sites/channel/:id`, `POST /preview`, `GET/POST/PUT/DELETE /pages*`, `/restore` | `sites:write` | Supports optimistic locking via `If-Match`. Enforces `siteDomains`. |

*(Every CLI group accepts `--json`, `--locale en|ar`, and `--yes`.)*

### 5.3 MCP Discovery, Caching Hints & Resources (`alummah://`)

- **`server/discover` & `tools/list` caching (`2026-07-28` Caching Spec):** Because `tools/list` filters out disabled/unpermitted tools (`AGT-D12`) and adapts `title`/`description` language to the user's locale (§7.3), **`tools/list` MUST set `cacheScope: "private"` and `ttlMs: 0`** (or short per-token `ttlMs: 60000` paired with `cacheScope: "private"` and `subscriptions/listen` `notifications/tools/list_changed`). Never return `cacheScope: "public"` for authenticated user responses, preventing shared caches from mixing permissions or locales across callers.
- **Resources (`alummah://`):** Every `resources/read` and `resources/list` response carries `cacheScope: "private"`:
  - `alummah://me/context` — user identity, accessible channels/roles, active feature switches, remaining quotas.
  - `alummah://channels/{channelId}` — channel profile, sections, tabs, upload defaults, brand kit summary.
  - `alummah://channels/{channelId}/videos/{videoId}` — video metadata, processing/ingest state, review state, chapters, caption summary.
  - `alummah://channels/{channelId}/videos/{videoId}/captions/{lang}` — raw WebVTT cues (untrusted-data framed).
  - `alummah://channels/{channelId}/analytics?range=28d` — JSON analytics summary.

### 5.4 Confirmation & Phishing-Safe Elicitation via MRTR (`InputRequiredResult`)

In MCP `2026-07-28`, servers do not emit standalone `elicitation/create` requests; instead `tools/call` returns an **`InputRequiredResult`** (`resultType: "input_required"`, `inputRequests`, `requestState`), which the client satisfies and retries with `inputResponses` (`2025-11-25` clients fall back to legacy `elicitation/create` during dual-era handling):

- **MRTR Form Mode:** Used unconditionally for:
  1. Selecting `channel_id` when omitted on a multi-channel account.
  2. Explicit user confirmation on every `destructiveHint: true` tool (`aun_delete_video`, `aun_bulk_videos` delete/purge, `aun_delete_channel`, `aun_manage_channel_members`, `aun_manage_channel_invites` accept/decline, `aun_manage_move_offers`, ending/deleting active live streams).
  3. Immediate public publishing (`publish-now` or changing visibility directly to `public`).
- **MRTR URL Mode & Phishing Defense ([`Elicitation §Phishing`](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation#phishing)):**
  - Never expose raw Google/YouTube or Bluesky/social authorize URLs directly in `inputRequests`.
  - Return **`https://mcp.alummahnow.net/connect?e=<oneTimeNonce>`** in the URL elicitation request.
  - When opened in the user's browser, `apps/mcp` checks the user's live AlUmmahNowAuth session cookie / OIDC identity against the **`sub`** (and `client_id`) bound to `<oneTimeNonce>` in KV. If they differ, abort with `403 identity_mismatch` (stopping URL-forwarding phishing / third-party account hijack); only when `sub` matches does `/connect` redirect onward to the third-party OAuth URL.

### 5.5 MCP Apps Verdict (`ui://`), UploadToken Security & Rejected Alternative

**Recommendation (`AGT-D2`, gated by CSP spike):** Ship selective MCP Apps (`ui://aun/...`) for four workflows, with plain-text + deep-link fallback (`https://videos.alummahnow.net/studio/...`) for CLI and non-UI clients:

1. **`ui://aun/uploader` (Browser Resumable TUS Dropzone):** `aun_initiate_upload` creates a TUS upload session and returns a short-lived, single-video `uploadToken` **only in tool-result `_meta`** (`_meta: { aunUploadToken, tusUrl }`) — **never in LLM-visible `structuredContent` or `content`**. The widget streams 50 MB TUS chunks directly from the browser to `videos.api.alummahnow.net/api/videos/tus`, plus thumbnail (`<=2 MB`), bypassing MCP JSON-RPC size limits.
   - Resource metadata MUST declare `_meta.ui.csp.connectDomains: ["https://videos.api.alummahnow.net"]` (with QA/stage counterparts per env).
   - **Open Host CSP Risk (`anthropics/claude-ai-mcp#40`):** As of `2026-12-02`, Anthropic's tracker ([`claude-ai-mcp#40`](https://github.com/anthropics/claude-ai-mcp/issues/40), open since Feb 2026, updated `2026-11-17`) documents Claude.ai mishandling/ignoring `_meta.ui.csp` directives in the widget sandbox (`frameDomains` blocked, partial `connectDomains` failures). Therefore **`AGT-D2` requires a pre-implementation spike** testing live `_meta.ui.csp.connectDomains` + browser `PATCH /api/videos/tus` CORS in both Claude.ai and ChatGPT. If host CSP blocks cross-origin TUS from the sandbox iframe, fall back to opening Studio web upload URL or CLI `aun videos upload`.
2. **`ui://aun/publish-card`:** Pre-publish/live confirmation card showing thumbnail, category, Quran citation badges, Hijri/Gregorian time, and review-queue status.
3. **`ui://aun/captions-review`:** Side-by-side original + translated WebVTT diff with highlighted Quran edition spans.
4. **`ui://aun/analytics-card`:** Analytics & retention curve chart using Fawanees tokens (`en`/`ar` RTL).

**Considered & Rejected Alternative — `io.modelcontextprotocol/files`:** Evaluated [Claude File Uploads (`io.modelcontextprotocol/files`)](https://claude.com/docs/connectors/building/files) (`accessed 2026-12-02`) for receiving video files natively in MCP tool calls and rejected it for video uploads:
- Requires single-request whole-file `PUT`/`POST` storage targets with **no chunked TUS resume**, which conflicts with Cloudflare Workers' `MAX_R2_PATCH_BYTES = 100_000_000` (100 MB) limit on `PATCH` bodies and breaks multi-GB lecture uploads.
- Expires `credentials: "include"` tokens in ~5–20 minutes, requires manual Anthropic host allowlisting per domain/region, works only for directory-listed connectors (never ChatGPT or custom/stdio clients), and forbids MRTR user questions on upload tools.

---

## 6. Uploads, Async URL Pull, Quotas & Industry Benchmarks

### 6.1 Industry Benchmark Comparison (`accessed 2026-12-02`)

| Platform | Direct / Resumable Upload | URL Pull / Remote Ingest | Quotas & Rate Limits | Takeaways for Al Ummah Now |
|---|---|---|---|---|
| **YouTube Data API v3** ([Resumable Upload](https://developers.google.com/youtube/data/guides/using_resumable_upload_protocol), [Quota Cost](https://developers.google.com/youtube/v3/determine_quota_cost)) | 2-step `videos.insert` (`Location` URI + `PUT` chunks multiples of 256 KB; `Content-Range: bytes */*`). Up to 256 GB / 12h. | No native URL pull on `videos.insert`. | Strict daily project quota (~10,000 units/day default, `videos.insert` = 1,600 units -> ~6 uploads/day without audit); failed calls consume quota. | Per-user + per-tier quotas beat shared developer project buckets; refund failed initiates cleanly (`upload-limits.ts`). |
| **Vimeo API** ([Server Upload](https://help.vimeo.com/hc/en-us/articles/12427702539665-How-to-upload-videos-from-a-server), [Video Upload](https://developer.vimeo.com/api/upload/videos)) | `POST /me/videos` with `upload.approach: "tus"` returns `upload_link`. | `upload.approach: "pull"` asynchronously pulls public HTTP/HTTPS range URLs. | `/me` returns `upload_quota.space` (`free`/`max`/`used`) and `periodic` reset window; `429` + `X-RateLimit-*`. | Mirror `tus` + async `pull` parity and surface remaining quota on `aun_whoami`. |
| **Mux Video API** ([Direct Uploads](https://www.mux.com/docs/api-reference/video/direct-uploads), [Limits](https://www.mux.com/docs/core/make-api-requests)) | `POST /video/v1/uploads` issues one-time GCS signed URL (default 1h timeout; asset created only on upload finish). | `POST /video/v1/assets` accepts `input: [{ url }]` (HTTP/HTTPS/SFTP pull). | Isolated buckets + priority token buckets; `x-ratelimit-*` headers + webhooks instead of polling. | Adopt `X-RateLimit-*` headers and job status lookup instead of aggressive polling. |

### 6.2 Existing Ingest Constraints & TUS Flow

Verified in `AlUmmahNow`:
- Accepted video formats (`apps/web/src/lib/upload/video-formats.ts`): `.mp4, .m4v, .mov, .webm, .mkv, .avi, .wmv, .flv` (plus magic-byte inspection).
- Worker `PATCH` limit (`apps/api-videos/src/lib/media/r2-tus.ts`): `MAX_R2_PATCH_BYTES = 100_000_000` (100 MB); web & CLI default chunk size is **`DEFAULT_TUS_CHUNK_SIZE = 50 * 1024 * 1024`** (`apps/web/src/lib/upload/resilient-tus.ts:30`).
- Session TTL: **`TUS_UPLOAD_SESSION_TTL_SECONDS = 7 * 24 * 3600`** (`apps/api-videos/src/endpoints/video/tus/tusProxy.ts:66`).
- Batch initiate limit: **`MAX_BATCH_SIZE = 15`** (`apps/api-videos/src/middleware/upload-limits.ts:87`). Note `/api/videos/tus` is in **`UPLOAD_CONTINUE_PATHS`** (`upload-limits.ts:85`), while TUS `HEAD`/`PATCH` remain unlimited (`upload-limits.ts:83`).
- Creator thumbnails: **`validateImageBuffer`** + `checkThumbnailShape` (`apps/api-videos/src/endpoints/video/videoThumbnailUpload.ts:101`), max 2 MB, min 320x180.
- **CLI Uploader (`packages/cli`):** Implements retry and resume mechanics modeled on **`ResilientHttpStack`** (`apps/web/src/lib/upload/resilient-tus.ts:120`): `.aun-upload-state.json` resume cursor, `423` / `429` / `503` backoff honoring `Retry-After`, and `GET /api/videos/upload/resume/:videoId`.

### 6.3 Async URL-Pull Ingestion (`POST /api/videos/upload/pull`)

- **Gating (single concrete rule):** Requires `agentAccess` master switch (`agentAccess`), `videos:write`, and `CreatorTier.uploads` + `perHour`/`perDay`/`maxConcurrent` checks. No separate `"URL-pull"` feature flag exists.
- **Pre-flight Validation (<=3s in Worker before queueing):** HTTPS only (`https://`, max 2048 chars); resolve DNS and block RFC1918, loopback, link-local, metadata IPs, and raw IP literals (SSRF guard); `HEAD` (max 3 redirects re-checking SSRF per hop; `Range: bytes=0-1023` fallback) checking known `Content-Length` within max limits and video MIME / magic bytes (reject HTML pages such as unshared Google Drive/Dropbox links).
- **Async Queue & DLQ Execution (`O26`):** Creates video row (`status: 'uploading'`), records trackable job (`kind: 'video_pull_ingest'`) in `admin/jobs`, enqueues on `VIDEO_INGEST_PULL_QUEUE`. `apps/processor` / `apps/media` streams multipart chunks into R2 originals (never buffering whole file in Worker memory), re-checks chunk-0 magic bytes, aborts on byte-length overshoot or timeout, and triggers `ingestMedia()`. Up to 3 exponential retries; terminal failures land in `VIDEO_INGEST_PULL_DLQ`, free the upload session slot (`refundUploadSession`), record sanitized error code (`pull_source_404`, `pull_source_too_large`, `pull_bad_format`, `pull_timeout`), and appear in **Admin → Operations → Troubleshooting** with Retry/Cancel.

### 6.4 Quotas, Rate Limits & Caption Minutes

- **`CreatorTier` additions (`packages/shared-types/src/creator-tiers.ts`):**
  - `agentAccess: boolean` (default `false` on `member`/Free and `creator`; enabled on `unlimited` and admin-selected creator tiers; no automatic rollout phases — admins toggle explicitly).
  - `agentRequestsPerMinute: number | null` (edge read/write burst ceiling).
  - `agentWritesPerDay: number | null` — counted **per user** across all channels the user touches (preventing teammates from multiplying daily write limits across channels).
- **Per-user admin override (`AGT-D6`):** Stored as `agentAccessOverride: 'allow' | 'deny' | null` on `creator_tier_assignments` in D1, edited by a `superAdmin` (or `admin` with `users:write`) on Videos Admin → Users → User page (audited in `admin_audit_log`). Both `(caller tier.agentAccess OR override === 'allow')` AND `override !== 'deny'` must permit caller access; media volume quotas (`perHour`, `perDay`, `maxConcurrent`, `liveHoursMonth`, `captionMinutesMonth` + admin grants in `lib/captions/minutes.ts`, `notesMax`) always charge against the **target channel owner's** tier (and user's own `notesMax` for personal study notes).
- **Headers & Bindings:** `apps/mcp` and `api-videos` expose dedicated `*_LIMITER` bindings (`AGENT_READ_LIMITER`, `AGENT_WRITE_LIMITER`), returning `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` and HTTP `429 rate_limited` + `Retry-After` on overflow.

---

## 7. Feature Switch, `feature_off`, Bilingual Copy & Locale Resolution

### 7.1 Feature Registry & Routes (`AUN-FEATURES` / `O39`)

Add **`agentAccess`** to `packages/shared-types/src/feature-registry.ts`, `USER_FEATURE_KEYS` in `features.ts`, and `FEATURE_ROUTES` / `FEATURE_AREAS` in `feature-routes.ts`:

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

- **`GET /api/me/features`:** `features.agentAccess = masterSwitchOn && callerPermittedByTierOrOverride`. While `false`, Web/Native Studio and Profile hide all MCP/CLI entries ([Product rules](../guides/product-rules.md)).
- **`404 feature_off`:** `FEATURE_ROUTES` gates `POST /api/videos/upload/pull` with `requireFeature('agentAccess')`. Both `api-videos` (when authenticated as an agent/CLI client) and `apps/mcp` return HTTP `404` `{ error: "feature_off", ... }` whenever `masterSwitch` or `callerPermitted` is `false`.

### 7.2 Standard Bilingual Messages (`en` & `ar`, `٠–٩` Digits, «مرئي / مرئيات»)

All MCP tool titles/descriptions, MRTR `InputRequiredResult` `message` & `requestedSchema` labels, consent screens, and error messages ship in both `en` and `ar`. Arabic numbers format with `Intl.NumberFormat('ar-u-nu-arab', { useGrouping: false })`:

| Code / Surface | English (`en`) | Arabic (`ar`) | Action |
|---|---|---|---|
| `feature_off` (`agentAccess`) | `Agent access isn’t available right now.` | `وصول الوكلاء غير متاح الآن.` | `none` |
| `agent_quota_daily` | `You’ve reached today’s limit of {limit} agent writes. Try again tomorrow.` | `وصلت إلى الحد اليومي لعمليات الوكلاء وهو {limit} عملية. حاول مرة أخرى غدًا.` | `retry` |
| `pull_source_unreachable` | `We couldn’t download this video URL. Check that it’s a direct HTTPS link and try again.` | `تعذّر تنزيل هذا المرئي من الرابط المحدد. تأكد أنه رابط HTTPS مباشر ثم حاول مرة أخرى.` | `none` |
| `pull_source_too_large` | `This file exceeds your tier’s upload size limit.` | `يتجاوز حجم هذا المرئي الحد المسموح به في باقتك.` | `none` |
| `pull_source_bad_format` | `This URL did not point to a supported video file.` | `لا يشير هذا الرابط إلى ملف مرئي مدعوم.` | `none` |
| `confirm_permanent_delete` | `Permanently delete "{title}"? This cannot be undone and skips the 30-day trash.` | `حذف المرئي «{title}» نهائيًا؟ لا يمكن التراجع عن هذا الإجراء ولا يُحفظ في سلة المهملات لمدة ٣٠ يومًا.` | MRTR / `--yes` |
| `confirm_publish_now` | `Publish "{title}" to your channel right now? Pre-publication review still applies.` | `نشر المرئي «{title}» على قناتك الآن؟ ستظل المراجعة قبل النشر سارية.` | MRTR / `--yes` |
| `confirm_member_change` | `Grant {role} access on "{channel}" to {target}?` | `منح صلاحية {role} على قناة «{channel}» إلى {target}؟` | MRTR / `--yes` |
| `consent_loopback_warning` | `This app redirects to your local computer ({host}). Approve only if you started this sign-in.` | `يعيد هذا التطبيق التوجيه إلى جهازك المحلي ({host}). لا توافق إلا إذا بدأت تسجيل الدخول بنفسك.` | Consent UI |
| `audit_via_label` | `via {clientName}` | `عبر {clientName}` | display |

### 7.3 Locale Selection Rule

1. **Resolution order:** Explicit `X-App-Locale: en|ar` HTTP header (or CLI `--locale en|ar` flag) -> Auth JWT `locale` claim (from user's saved profile language) -> default `'en'`.
2. **`tools/list` localization:** `tools/list` returns localized `title` and `description` matching the resolved locale (`cacheScope: "private"` ensures EN and AR catalogs never mix across callers).
3. **Structured errors & MRTR forms:** HTTP error responses carry both `en` and `ar` strings in `ApiErrorBody`; MCP tool `content` text uses the resolved locale so the user sees native English or Arabic while machines keep structured keys.

---

## 8. Safety, Prompt Injection, Review & Audit

### 8.1 Prompt-Injection Mitigations

- **Untrusted Data Envelope:** Video titles, descriptions, comments, live-chat messages, transcripts, and imported metadata are returned inside `{ untrusted_content: true, data: ... }` with control characters and directional spoofing overrides stripped.
- **No Silent Privilege Escalation or Permanent Loss:** Member invitations/elevations (`aun_manage_channel_members`), ownership move offers (`aun_manage_move_offers`), invite accept/decline (`aun_manage_channel_invites`), permanent deletion, channel deletion, and immediate public publishing require interactive MRTR `InputRequiredResult` Form confirmation (or explicit CLI `--yes`), and no agent scope can mutate channel `owner` via `/members/:userId`.
- **URL-Mode Phishing Protection:** All `/connect?e=...` links bind browser Auth `sub` to initiating MCP `sub` ([§5.4](#54-confirmation--phishing-safe-elicitation-via-mrtr-inputrequiredresult)).
- **Secret Redaction:** Live RTMP ingest keys and webhook HMAC secrets are masked (`****`) unless `reveal_secret: true` (audit-logged; `AGT-D11`).

### 8.2 Pre-Publication Review & AI Moderation Parity

Agent uploads (`tus` or `url_pull`) follow [AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md) and [E28](E28-ai-moderation.md) identically: `visibility` defaults to `draft` / `private` (`AGT-D7`), `in_review` gates apply whenever configured, AI only holds and never deletes, and agents cannot self-approve reviews.

### 8.3 Audit Trail, Account Hub & Videos Admin Surfaces

- **`RequestOrigin` (`packages/shared-types/src/request-origin.ts`) & Audits:** Stamp `origin: { surface: 'api', app: 'aun-mcp' | 'aun-cli', clientId, clientName }` derived strictly from verified JWT claims / token-exchange `act` claim onto `site_settings_log`, `admin_audit_log`, and R2 `channel_audit` (`"via <client name>"` / `«عبر <client name>»`).
- **Account Hub (`profile.auth.alummahnow.net`, [AUTH-ACCOUNT-HUB](AUTH-ACCOUNT-HUB-account-hub.md) §B4):** "Connected apps & agents" lists granted OAuth clients, verified domain/type badge, scopes, last-used timestamp, and **Revoke access** (`g:<userId>:<clientId>`).
- **Videos Admin (`admin-web`):** Features page (`agentAccess`), Creator Tiers editor (`agentAccess`, `agentRequestsPerMinute`, `agentWritesPerDay`), User detail page (`agentAccessOverride: 'allow' | 'deny' | null`), **Operations → Agents** (allowlisted CIMD domains/clients, rate-limit counters, per-`clientId` kill switch, audit filter), and **Operations → Troubleshooting** (`video_pull_ingest` queue/DLQ jobs).

---

## 9. Docs Site (`alummahnow.dev`), Feature Registry & Test Plan

### 9.1 Developer Docs (`AlUmmahNowUI` / `apps/dev`)

Bilingual RTL pages under `/{en,ar}/agents/` matching [AUN-DEV-SITE](AUN-DEV-SITE-developer-and-partner-site.md) accuracy rules (*Planned* badge until shipped):
- `/{en,ar}/agents/` — Overview, OAuth 2.1 + PRM (`https://mcp.alummahnow.net/mcp`) + CIMD + RFC 9728 discovery details, Claude Connectors & ChatGPT setup guides, privacy and moderation links required by connector directories.
- `/{en,ar}/agents/cli/` — `@al-ummah/cli` (`aun`) install, `aun auth login` / `--device`, OS keyring & `$AUN_KEYRING_PASSPHRASE` guidance, `--channel`, `--json`, resumable TUS, exit codes.
- `/{en,ar}/agents/reference/` — Generated MCP tool & CLI command reference synced from OpenAPI + `apps/mcp` tool schemas.

### 9.2 Planned Feature Registry Entry (`features/registry.json`)

Following [features/README.md](../features/README.md) and `scripts/check-registry.mjs`:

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

**Hard rule: Tests NEVER call paid AI.** Pre-publication moderation tests run strictly against **`FixtureModerationProvider`** in `apps/processor/src/review/pipeline.ts` and `apps/processor/src/review/provider.ts` ([AUN-VIDEO-REVIEW](AUN-VIDEO-REVIEW-pre-publication-review.md)). Follow [ci-test-selection.md](../guides/ci-test-selection.md).

1. **Auth & OAuth Conformance (`AlUmmahNowAuth`, `openauth`):**
   - `401 WWW-Authenticate` + `/.well-known/oauth-protected-resource/mcp` + `/.well-known/oauth-authorization-server` schema validation (`offline_access` omitted from PRM, present in AS metadata).
   - PKCE `S256` required; RFC 8707 `resource` -> `aud` verified (`aud=mcp` tokens rejected at public `videos.api` edge; RFC 8693 exchange issues `aud=videos.api` + `act`).
   - RFC 9207 `iss` returned on auth & error redirects; port-agnostic `localhost` + `127.0.0.1` loopback accepted only when consent UI displays redirect host + loopback warning.
   - CIMD SSRF + allowlist enforcement; `prompt=consent` EN/AR rendering; `g:<uid>:<cid>` revocation propagation.
   - Frozen site role refresh (`refresh-check.ts` + `index.ts:681-689`) vs immediate live `channel.members` check on `api-videos`.
2. **MCP (`2026-07-28` + `2025-11-25` Compat) & `api-videos` Integration (Miniflare/Wrangler):**
   - `server/discover`, `Mcp-Method`/`Mcp-Name` headers, `tools/list` returning `cacheScope: "private"` & `ttlMs: 0`, MRTR `InputRequiredResult` round-trips, ChatGPT `securitySchemes` + `_meta["mcp/www_authenticate"]`, and dual-era `initialize` compat.
   - `E2E_FEATURES_OFF`: `agentAccess` switch off OR lacking tier/override returns `404 feature_off` and hides Studio/Profile entry points.
   - Prompt-injection & safety tests: untrusted data envelope, MRTR confirmation required on member invite/role-change/move-offer/invite-accept/permanent-delete/publish-now, owner modification blocked via `/members/:userId`, `/connect?e=...` `sub` mismatch returns `403`, `uploadToken` excluded from `structuredContent` & `content`.
   - URL-pull Queue + DLQ test: SSRF blocked, retries -> `VIDEO_INGEST_PULL_DLQ` -> Admin Troubleshooting retry/cancel; moderation runs via `FixtureModerationProvider`.
   - Bilingual lint test: every EN/AR tool/elicitation/error string verified for presence, `٠–٩` digits without grouping, and `مرئي / مرئيات`.
3. **CLI & Connector Spike / E2E:**
   - Pre-implementation **CSP spike** in Claude.ai and ChatGPT verifying `_meta.ui.csp.connectDomains` + `PATCH /api/videos/tus` CORS ([`claude-ai-mcp#40`](https://github.com/anthropics/claude-ai-mcp/issues/40)).
   - CLI tests: PKCE + `--device`, `$AUN_KEYRING_PASSPHRASE` fail-closed headless encryption, absence of `token --print`, `aun mcp` in-process token isolation, TUS 50 MB chunk resume, binary 10 MB audio-track chunk upload, `--json`, and multi-channel `exit 2`.

---

## 10. Open Decisions (`AGT-D1`–`AGT-D12`)

| ID | Topic | Options Considered | Recommendation & One-Line Reason |
|---|---|---|---|
| **AGT-D1** | MCP Server statefulness on Cloudflare | **(A)** Stateless Worker (`POST /mcp`) with KV for short-lived upload/connect nonces & idempotency keys · **(B)** Durable Object per session | **(A) Stateless Worker** — aligns with MCP `2026-07-28` stateless core and avoids idle Durable Object cost under [O1](decisions.md#o1-cost-conscious-design). |
| **AGT-D2** | Include MCP Apps interactive UIs? | **(A)** Yes, conditional on a spike validating `_meta.ui.csp.connectDomains` + TUS CORS under `claude-ai-mcp#40` · **(B)** Text/links + CLI only | **(A) Conditional yes** — in-chat TUS upload (`_meta`-only `uploadToken`) removes manual CLI hops if host CSP allows cross-origin TUS; otherwise keep links + CLI. |
| **AGT-D3** | Third-party client registration | **(A)** Pre-registered + open CIMD · **(B)** Open RFC 7591 DCR · **(C)** Pre-registered + CIMD gated by an admin-approved domain/client-URL allowlist (DCR disabled) | **(C) Pre-registered + allowlisted CIMD** — satisfies Claude (`claude.ai`) & ChatGPT (`chatgpt.com`) CIMD while preserving invite-only control over which agents connect. |
| **AGT-D4** | Which tiers include `agentAccess`? | **(A)** Off on Free (`member`) & standard Creator; enabled on `unlimited` and explicitly opted-in creator tiers (admins toggle directly) · **(B)** On for all Creator tiers | **(A) Opt-in per tier by admins** — enforces invite-only agent rollout under `O25` with explicit per-user override in `creator_tier_assignments`. |
| **AGT-D5** | Missing `channel_id` on multi-channel accounts | **(A)** Auto-default on 1-channel accounts; else MCP sends MRTR Form Elicitation & CLI exits non-zero listing accessible channels · **(B)** Mutable server session channel | **(A) Explicit `channel_id`** — stateless concurrency makes server-side channel state unsafe across parallel agent calls. |
| **AGT-D6** | Tier rule when teammate acts on another owner's channel | **(A)** Caller needs `tier.agentAccess` OR D1 `creator_tier_assignments.agentAccessOverride === 'allow'` (set by `superAdmin`/`users:write` in Videos Admin); quotas charge owner tier · **(B)** Owner tier alone | **(A) Gate caller (`tier` or admin override) + charge owner quotas** — prevents bypassing invite-only agent access via team invites while billing storage/live/captions cleanly. |
| **AGT-D7** | Default visibility when an agent uploads without `visibility` | **(A)** Always `draft` / `private` (require `videos:publish` + unconditional MRTR confirmation / CLI `--yes` for public) · **(B)** Inherit channel upload defaults | **(A) Always `draft` / `private`** — avoids accidental public broadcasts from ambiguous prompts while keeping pre-publication review intact. |
| **AGT-D8** | Request provenance surface naming in `RequestOrigin` | **(A)** Keep `surface: 'api'` with `app: 'aun-mcp' \| 'aun-cli'` and verified `clientId`/`clientName` · **(B)** Add `'agent'` `ClientSurface` | **(A) `surface: 'api'` + verified client metadata** — avoids breaking Analytics Engine schemas while showing `"via <client name>"` on every audit row. |
| **AGT-D9** | How `apps/mcp` authenticates to `api-videos` | **(A)** Trusted identity headers without JWT · **(B)** Raw MCP token forwarded over Service Binding · **(C)** Service Binding (`API_VIDEOS`) + RFC 8693 Token Exchange minting `aud=videos.api` JWT with `act: { client_id }` | **(C) Service Binding + RFC 8693 Token Exchange** — `api-videos` always verifies a cryptographic JWT scoped to its own `aud`, rejecting raw `aud=mcp` tokens on both edge and internal paths. |
| **AGT-D10** | Destructive, team-elevation & ownership actions via agents | **(A)** `videos:delete` does 30d soft delete; permanent delete, channel delete, member invite/role-change, invite accept, ownership move offers require MRTR confirmation / CLI `--yes`; `/members/:userId` never sets `owner` · **(B)** No extra prompt | **(A) Confirm all irreversible/privilege-escalating writes** — blocks prompt-injection channel takeover and irreversible archive loss. |
| **AGT-D11** | Live RTMP ingest keys & webhook secrets exposure | **(A)** Masked (`****`) by default; explicit `reveal_secret: true` (audit-logged) · **(B)** Plaintext in every `get` response | **(A) Masked by default** — keeps stream keys and HMAC secrets out of LLM transcripts and provider logs unless explicitly requested. |
| **AGT-D12** | Prompting/hiding tools when `agentAccess` is off or user lacks scope | **(A)** Filter `tools/list` per caller (`cacheScope: "private"`, `ttlMs: 0`) + return `404 feature_off` on direct API/MCP hits · **(B)** Static public `tools/list` | **(A) Filtered `tools/list` with `cacheScope: "private"`** — obeys [Product rules](../guides/product-rules.md) ("hidden when off") and stops shared caches from leaking tool visibility or locale across users. |

---

## 11. Sources

### Internal Wiki & Decisions
- [epics/AUN-CREATOR-STUDIO-web-creator-studio.md](AUN-CREATOR-STUDIO-web-creator-studio.md), [E18-studio-mobile.md](E18-studio-mobile.md), [E19-studio-desktop.md](E19-studio-desktop.md)
- [epics/CHAT-UPLOADS-upload-resilience.md](CHAT-UPLOADS-upload-resilience.md), [AUN-YT-IMPORT-move-from-youtube.md](AUN-YT-IMPORT-move-from-youtube.md)
- [epics/AUTH-R1-auth-tokens.md](AUTH-R1-auth-tokens.md), [AUTH-R2-auth-oauth.md](AUTH-R2-auth-oauth.md), [AUTH-R3-auth-rbac.md](AUTH-R3-auth-rbac.md), [AUTH-IDP-identity-platform.md](AUTH-IDP-identity-platform.md), [OA-ADMIN-APIS-openauth-admin-apis.md](OA-ADMIN-APIS-openauth-admin-apis.md), [AUTH-ACCOUNT-HUB-account-hub.md](AUTH-ACCOUNT-HUB-account-hub.md)
- [epics/AR-1-api-roadmap-phase-1.md](AR-1-api-roadmap-phase-1.md), [AR-2-api-roadmap-phase-2.md](AR-2-api-roadmap-phase-2.md), [AR-3-api-roadmap-phase-3.md](AR-3-api-roadmap-phase-3.md)
- [epics/AUN-VIDEO-REVIEW-pre-publication-review.md](AUN-VIDEO-REVIEW-pre-publication-review.md), [E28-ai-moderation.md](E28-ai-moderation.md), [AUN-CAPTIONS-transcription-translation.md](AUN-CAPTIONS-transcription-translation.md), [AUN-FEATURES-feature-switches.md](AUN-FEATURES-feature-switches.md)
- [epics/AUN-DEV-SITE-developer-and-partner-site.md](AUN-DEV-SITE-developer-and-partner-site.md), [CHAT-CREATOR-TIERS-creator-tiers.md](CHAT-CREATOR-TIERS-creator-tiers.md), [AUN-ADMIN-NATIVE-native-admin-app.md](AUN-ADMIN-NATIVE-native-admin-app.md), [AUN-ORIGIN-request-origin.md](AUN-ORIGIN-request-origin.md)
- [epics/decisions.md](decisions.md) (`O1`, `O4`, `O25`, `O26`, `O35`, `O38`, `O39`, `O40`, `QF1`)
- Guides: [product-rules.md](../guides/product-rules.md), [roles.md](../guides/roles.md), [authentication.md](../guides/authentication.md), [copy-tone.md](../guides/copy-tone.md), [numbers-and-dates.md](../guides/numbers-and-dates.md), [localized-fields.md](../guides/localized-fields.md), [glossary.md](../guides/glossary.md), [help-and-tour.md](../guides/help-and-tour.md), [data-lifecycle.md](../guides/data-lifecycle.md), [bot-protection.md](../guides/bot-protection.md), [ci-test-selection.md](../guides/ci-test-selection.md), [environments.md](../guides/environments.md)
- [features/README.md](../features/README.md) & `scripts/check-registry.mjs`

### Verified Repo Implementation
- `AlUmmahNow`: `apps/api-videos/src/index.ts`, `apps/api-videos/wrangler.jsonc`, `apps/api-videos/src/routers/*.router.ts`, `apps/api-videos/src/middleware/{auth,bot-protection,upload-limits}.ts`, `apps/api-videos/src/endpoints/video/{videoThumbnailUpload,subtitlesUpload,tus/tusProxy}.ts`, `apps/api-videos/src/endpoints/audio/{audioTracks,upload}.ts`, `apps/api-videos/src/endpoints/live/liveReminders.ts`, `apps/api-videos/src/endpoints/library/notes.ts`, `apps/api-videos/src/endpoints/community/{upload-images,upload-gif}.ts`, `apps/api-videos/src/lib/{channelAccess,creatorTiers,videoTrash,studioLimits,api-error,admin/jobs,media/r2-tus}.ts`, `packages/shared-types/src/{features,feature-registry,feature-routes,channel-roles,creator-tiers,request-origin,admin-audit,api-error,token-audience}.ts`, `apps/web/src/lib/upload/{video-formats,resilient-tus}.ts`, `apps/web/src/lib/{studio/nav,constants/uploadConfig}.ts`, `apps/admin-api/src/routers/{audit,mediaTroubleshoot}.router.ts`, `apps/processor/src/review/{pipeline,provider}.ts`.
- `AlUmmahNowAuth` & `openauth`: `apps/auth/src/{index,router,routes/authorize,handlers/refresh-check,revocation/install-routes,revocation/revocation-list}.ts`, `packages/auth-contract/client-scopes.ts`, `packages/openauth/src/{issuer,device,discovery}.ts`.

### External Specifications & Benchmarks (Accessed `2026-12-02`)
- Model Context Protocol (`2026-07-28` latest spec & compat): Changelog, Transports, Streamable HTTP, Versioning, Authorization, Server Discovery, Elicitation (`MRTR` & Phishing), Tools, Caching — https://modelcontextprotocol.io/specification/2026-07-28/changelog · https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http · https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning · https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization · https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery · https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation · https://modelcontextprotocol.io/specification/2026-07-28/server/tools · https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching
- MCP Apps & CSP Issue: https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/ · https://github.com/anthropics/claude-ai-mcp/issues/40 (open bug on `_meta.ui.csp` handling, updated `2026-11-17`)
- Anthropic Claude Connectors (Authentication, Submission, File Transfers `io.modelcontextprotocol/files`, Quickstart MCP Apps): https://claude.com/docs/connectors/building/authentication · https://claude.com/docs/connectors/building/submission · https://claude.com/docs/connectors/building/files · https://claude.com/docs/connectors/building/mcp-apps/quickstart
- OpenAI Plugins / ChatGPT Apps SDK (MCP Server, Authentication, Reference `securitySchemes` & `_meta["mcp/www_authenticate"]`): https://developers.openai.com/plugins/build/mcp-server · https://developers.openai.com/plugins/build/auth · https://developers.openai.com/plugins/reference
- YouTube Data API v3: https://developers.google.com/youtube/data/guides/using_resumable_upload_protocol · https://developers.google.com/youtube/v3/determine_quota_cost
- Vimeo API: https://help.vimeo.com/hc/en-us/articles/12427702539665-How-to-upload-videos-from-a-server · https://developer.vimeo.com/api/upload/videos
- Mux Video API: https://www.mux.com/docs/api-reference/video/direct-uploads · https://www.mux.com/docs/core/make-api-requests
