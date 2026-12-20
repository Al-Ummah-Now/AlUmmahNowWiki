[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Tenants: more than one brand on one platform (spec, design and plan)

| | |
|---|---|
| **ID** | `AUN-TENANTS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) (videos site, Studio, API, admin, workers), [AlUmmahNowAuth](../repos/AlUmmahNowAuth.md) (sign-in), AlUmmahNowCore, AlUmmahNowApple, AlUmmahNowAndroid, AlUmmahNowDesktop and AlUmmahNowTools (apps and tools) |
| **Status** | **in progress**: steps 1 to 4 approved by the owner 2026-12-20; step 5 (a second brand on QA) waits for his go |
| **Last updated** | 2026-12-20 |

> **Request (2026-12-20):** *"if we want to have another site, same everything, just a different name, like a white label, provides its own themes, and behind the scenes it's hosted same place, different logo, domain, design, like VideoHat.com for example"*, *"talking about the videos part"*, *"all settings should be per brand, like a tenant id"*, *"spec, design, plan and do the first 4"*, *"dont forget to include all apps and tools in the tenant update"*.

This is not [AUN-SCHOLAR-SITES](AUN-SCHOLAR-SITES-scholar-sites.md). A scholar site shows one channel of Al Ummah Now. A tenant is a whole videos platform with its own creators, viewers, admins and settings.

## 1. What a tenant is

- One platform, one codebase, one release. Every brand is a **tenant** with an ID. Al Ummah Now is tenant `default`, the ID sign-in already stores for it, so no existing row changes.
- In scope: the videos site, Studio, the videos API, admin, the workers behind them, sign-in, **every app** (iPhone, iPad, Apple TV, Watch and Mac; Android phone, tablet and TV; Windows and Linux; Samsung and LG TVs; the Studio and Admin apps) and **every tool** (Admin Tools with the importer, the CLI, the MCP server and the shared Core). Out of scope: www and the CMS.
- Until a second tenant exists, nothing a viewer, creator or admin sees changes.

## 2. Rules

1. **The host decides the tenant.** A public host in the registry belongs to exactly one tenant. An unknown public host is refused; it never falls back to Al Ummah Now.
2. **The tenant travels with the work:** requests between services, queue messages, scheduled runs, Durable Objects, emails, logs and cost records.
3. **Each tenant has its own databases and storage.** The code picks them by tenant; it does not filter shared tables. A tenant with a missing binding fails with an error. It never reads another tenant's.
4. **A session belongs to one tenant.** A token from one is refused on another, for admins too.
5. **Every setting is per tenant** unless section 5 lists it as platform-wide. A setting the tenant hasn't set uses the platform default. Al Ummah Now's own values are never another tenant's default.
6. **No brand name, domain, logo or sender address in code** outside the registry and the brand settings.

## 3. Design

### 3.1 The registry
`packages/tenancy` holds one typed entry per tenant: `id`, `status` (`active`, `paused`), the hosts of each app in each environment, and the suffix of its bindings. It is code, because a new tenant needs new bindings and so a release anyway. Everything an admin may edit is a setting in the tenant's own database, not here.

### 3.2 The tenant's environment
All code reaches databases, storage and queues through the Worker's `env`. `tenantEnv(env, tenantId)` returns a view of it, made **once at each entry point** (`fetch`, `queue`, `scheduled`, Durable Objects, the Next.js server):

| Binding | In the view |
|---|---|
| D1, R2, Analytics Engine | The tenant's own binding (`SEARCH_DB` → `SEARCH_DB__VIDEOHAT`). Missing: throws, naming the binding |
| KV | Same binding, keys prefixed with the tenant. Exception: `TOKEN_REVOCATIONS` (below) |
| Durable Objects | `idFromName(name)` gets a tenant prefix. The object reads its tenant from its name, and stores it for alarms |
| Rate limiters | Same binding, the tenant in front of each key, so one brand's traffic doesn't use up another's limit |
| Queue producers | The message is wrapped with the tenant ID |
| Service bindings | The request carries `X-AUN-Tenant` |
| Vars (site, API and media URLs) and secrets | The tenant's own value. A brand defines every one of them; a missing one throws, as for a database |
| Listed as platform-wide | Passed through unchanged |
| Platform-wide keys and rows inside a tenant's store | Every tenant reads the platform's one copy (below) |

**Platform-wide keys and rows.** A few values live in a store that is otherwise the tenant's. Each is listed in `packages/tenancy` with its reason. Until the platform admin role exists (3.4), only Al Ummah Now's admin may change them, and a brand's write is refused.

| Store | Key or row | Why it is one for all |
|---|---|---|
| `APP_CONFIG` | `maintenance:write-freeze` | The databases move together, so a freeze stops every brand |
| `APP_CONFIG` | `releases`, `releases:running`, `releases:health` | One release for all brands |
| `global_settings` | `ops/media-transcode-limit.json` | Encoding capacity is shared |
| `global_settings` | `ops/cost-rates.json`, `credentials/` | The platform's own provider rates and accounts |
| `global_settings` | `ops/retention.json`, the error records' window only | One window for all error records. The other windows are the brand's |
| `REPORTS_DB` | `csam_settings`, and the Cloudflare troubleshooting token | Child-safety evidence is the operator's; the Cloudflare account is one |

**Revoked sign-ins.** Auth writes `TOKEN_REVOCATIONS` and the other services read it. Auth writes no tenant prefix today, so a prefix on the reading side would hide its revocations. The binding stays shared, which is safe because user and session IDs are unique across tenants. It gets the prefix only after Auth writes it.

For `default` the view is the plain `env`: same bindings, unprefixed keys and names, unwrapped messages. Existing data, caches and messages in flight keep working. **Every binding must be classified**; a test reads the wrangler files and fails for one that isn't.

### 3.3 Entry points
- **Requests:** by host. `X-AUN-Tenant` is trusted only on the fixed internal hosts that service bindings use. On a public host it is ignored.
- **Queues:** the consumer unwraps each message and handles it with that tenant's view. A batch can hold several tenants and is split first.
- **Schedules:** run once per active tenant, each on its own, so one tenant's failure doesn't stop the next. Today they run one after the other in one invocation and **share its limit of 1,000 subrequests**. A second real brand therefore needs a separate run per brand (one queue message each, for example) before step 5.
- **`process.env`** in the Next.js servers is one per isolate, so it is read inside a function during a request, never while a module loads. `NEXT_PUBLIC_` values are fixed when the app is built, so one build has one value; the ones that name a brand (the admin's main-site link, for example) move to the tenant in step 3. So do the CLI's and the MCP server's texts that still say "Al Ummah Now".
- **A paused brand** gets a 503 on all its public addresses, except its admin for platform admins (section 4), and its schedules don't run.
- **In memory:** a module-level cache outlives a request and is shared by all tenants. Each is keyed by tenant (`perTenant`, `tenantMap`) or marked `tenant-safe` with the reason. `pnpm check:tenancy` stops new unmarked ones.
- **HTTP cache:** keys made from a public URL are already separate by host. Any other key includes the tenant (`tenantCacheKey`).
- **Logs:** every line written while a tenant's work runs has a `tenant` field, `default` included.

### 3.4 Sign-in
Sign-in already has tenants, and clients, tokens, roles and audit rows carry a tenant ID. Work: pick the tenant by host and client, brand the pages and emails from the tenant, put the tenant in every token, and refuse a token on another tenant. The same email on two brands is two separate accounts. Roles are per tenant; **platform admin** is a separate role that may open every tenant. The admin's cost and status pages cover the whole platform, so their routes **need the platform admin role** before a second brand has admins.

### 3.5 Apps and tools

| Kind | Apps | How |
|---|---|---|
| **One build per brand** | Viewer and Studio apps on every platform, TVs included | The brand is chosen when the app is built: name, icon, app ID, colours, links, hosts, store listing. A brand's app only knows its own brand |
| **One app for all brands** | Admin apps and Admin Tools (importer), CLI, MCP server | Staff pick the brand, and the app remembers it. Each brand has its own sign-in, and its own saved queue, cache and settings. The open brand is always visible, and an import or a destructive action names it |

- **One brand file.** `packages/tenancy` exports `brands.json` (public values only: ID, names, hosts, app IDs, link domains, support links). Each app repo keeps a checked copy, as it does with `fanous.lock`, and CI fails when the copy is stale.
- **Core** takes the hosts and the tenant ID from the app and holds no default brand. Tokens, caches, download folders and the offline store are separated by tenant.
- **Al Ummah Now's apps keep** their app IDs, signing, storage paths, link domains and store listings. An update must not sign anyone out or lose a download, draft or queued import.
- A second brand's store records, certificates and signing belong to step 5. Apple may refuse near-identical apps, so each brand's listing must stand on its own.

### 3.6 What stays shared
Encoding capacity, releases, the platform's own cost records (each row tagged with its tenant), the status checks, and child-safety evidence, which the operator must keep in one place by law.

**Error records stay per brand.** They sit in the brand's own reports database, next to the jobs their Retry button runs again, so a brand's admins see and retry only their own.

## 4. Admin design

- **Brand switcher** at the top of the admin. Only platform admins with more than one brand see it. It shows the logo and name, and switching goes to that brand's admin host, so the address always says which brand is open.
- **Brands** (platform admins): a list with logo, name, domain and status.
- **Brand settings**, as tabs, with one Save at the end of each: Identity (name in English and Arabic, logo, icon), Domains (read-only), Emails and Legal pages. These four are all of them: **features stay on each brand's existing Features page**.
- Every setting shows where its value comes from: "Platform default" or "Set by … on …", with **Use default** to go back.
- The name and logo of the open brand stay visible on every page, so nobody changes the wrong one.
- **Paused brands.** Sign-in lists in the Admin app and Admin Tools show active brands only. The switch menu still shows a paused brand, marked "Paused", to platform admins who are signed in. A paused brand's admin site and admin API stay open to **platform admins only**; everyone else gets the 503 (the "Back soon" page in a browser).
- **A paused brand's public site** shows a short "Back soon" page in English and Arabic, with a 503. Its APIs answer a plain 503.

New screens go to Lawh for the owner's approval, with frames in English and Arabic, light and dark, desktop and phone.

## 5. Settings

Settings tables live in the tenant's databases, so they are per tenant once section 3.2 is in place. Step 2 makes the full list (every table, var and secret, with its scope and default) and links it here.

**Platform-wide:** release and maintenance state, encoding capacity, abuse and child-safety rules at their legal minimum (a tenant may be stricter, never looser), the cost monitor's provider accounts, and how long error records are kept. The stored keys are listed in 3.2.

## 6. Plan

| Step | Work | Done when |
|---|---|---|
| **1. Tenant ID** | `packages/tenancy`, the view, every entry point, the binding check | Al Ummah Now runs as `default` with no visible change, and all suites pass |
| **2. Settings** | Full inventory with scopes; brand settings API; admin switcher, Brands and Brand settings | Every setting has a scope, and a second test tenant changes one without changing the first |
| **3. Brand** | Name, logo, domains, emails, metadata, legal pages and manifests come from the tenant; a check refuses new hard-coded ones | The local test brand shows no "Al Ummah Now" on any page or email |
| **3b. Apps and tools** | The brand file, Core without a default brand, a build per brand for Viewer and Studio apps, brand choice in Admin apps, Admin Tools, CLI and MCP | A test brand builds in CI for every app with no Al Ummah Now name, icon or host, and the Al Ummah Now builds are unchanged |
| **4. Separation** | Caches, Durable Objects, queues, schedules, budgets, sign-in; isolation tests | A suite with two tenants proves neither reads, writes or signs in to the other |
| **5. VideoHat on QA** | Real bindings, domains, content rules | The owner's go. **Not started** |

Steps 1 to 4 use a made-up second tenant in tests and the local stack only. They create no Cloudflare resources, store records or public brand.

## 7. Risks

| Risk | Answer |
|---|---|
| A binding is used without the view | The plain `env` is only allowed in entry files; a check fails elsewhere |
| A cache leaks between brands | The audit and check in 3.3, and the two-tenant suite |
| A dropped tenant ID lands on Al Ummah Now | Only `default` may send unwrapped messages; the producer in the view always wraps the rest. After the rollout, unwrapped messages are refused |
| Schedules cost more per tenant, and share one run's subrequest limit | Paused tenants are skipped; per-tenant cost is recorded; a separate run per brand before step 5 (3.3) |
| Migrations must run on each tenant's databases | The migrate step loops over the registry |

## 8. Open questions

- **TN1:** VideoHat starts empty, with its own creators and accounts. *Assumed, not confirmed by the owner.*
- **TN2:** which Islamic features and moderation rules a general brand starts with. Needed for step 5 only.
