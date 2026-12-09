# Related settings links (videos admin)

Owner rule (2026-12-06): *"if a setting is related to other settings, it should have links to it."* ([AlUmmahNow#2359](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2359), Linear `AUN-905`)

## Source of truth

- **Registry:** `apps/admin-web/src/lib/settings-relations.ts` — pure TypeScript inventory of every videos admin settings surface (72 stable setting IDs across Platform settings, Captions & translation, Costs, Media pipeline & live streaming, AI moderation, Video review, Review alerts, Categorize, Categories, Discovery, Tiers & tier requests, Payments, Approvals, Users & invites, Site theme & scholar sites, Emails, Newsletter, Social, App config, Mobile apps, Age rules, Abuse & agent blocks, and Feature switches).
- **Bidirectional edges:** each relation is declared once in `SETTINGS_RELATIONS` with a typed kind (`depends_on`, `affects`, `shared_budget`, `shared_credential`, or `shared_limit`) and resolved symmetrically by `getRelatedSettings()`. Directed kinds invert (`depends_on` ↔ `affects`), so links always go both ways.
- **Integrity tests:** `apps/admin-web/test/settings-relations.test.ts` fails CI if a setting points to a missing route `page.tsx`, a missing section anchor `id`, a missing `<RelatedSettings>` mount, an unknown sibling contract anchor/filter, or missing/invalid English or Arabic copy.

## Shared UI & anchor behavior

Lives in `apps/admin-web/src/components/settings/`:

- **`anchor.ts`** (`settingAnchorId`, `settingHref`, `readFocusAnchor`, `SETTING_SECTION_CLASS`): builds links carrying any filter query parameters (for example `/costs?vendor=cloudflare&product=workers_ai` or `/payments?tab=prices`) together with `?focus=<anchor>#<anchor>`.
- **`SettingAnchorFocus.tsx`**: mounted once in `AdminShell`. Reads `?focus=` (falling back to `#hash`), scrolls the exact setting section into view, moves keyboard focus to it without jumping, and briefly highlights the section using theme CSS tokens (`var(--accent)` / `color-mix`, respecting `prefers-reduced-motion`). Because the sign-in redirect preserves query strings while browsers strip `#hash` fragments across OAuth redirects, `?focus=` ensures deep links survive sign-in.
- **`RelatedSettings.tsx`**: renders accessible targets as navigable links with RTL-mirrored directional arrows, and renders targets the signed-in admin cannot access (evaluated against `NavAccess`) as muted plain text — never a dead link.

## Sibling-page anchor contracts

Two settings areas owned by parallel workstreams share the same registry and `SettingAnchorFocus` mount:

- **Captions & translation (`/captions-settings`):** section anchors `caption-budget`, `caption-transcription`, `caption-translation`, `caption-deepl`.
- **Costs (`/costs`, `/costs/alerts`, `/costs/connections`, `/costs/fixed`):** filtered ledger links `?vendor=<cloudflare|bunny|deepl|resend>&product=<workers_ai|containers|r2>` (matching `packages/shared-types/src/cost-ledger.ts`), plus `/costs/connections#connections`, `/costs/alerts#thresholds`, and `/costs/fixed#fixed-costs`. The old `/costs/settings` ("Alerts and connections", split on 2026-12-09) redirects to `/costs/alerts`, or to `/costs/connections` for `?focus=connection…`.

## Adding a new setting

1. Register a stable `SettingId` in `apps/admin-web/src/lib/settings-relations.ts` with its `route`, `anchor`, optional `query`, localized `labelKey`/`pageLabelKey`, and `access` rule.
2. Add edges in `SETTINGS_RELATIONS` for every setting it depends on, affects, or shares a budget, credential, or limit with.
3. Put `id={settingAnchorId('<id>')}` and `SETTING_SECTION_CLASS` on the setting section and render `<RelatedSettings settingId="<id>" />` inside it.
4. Add English and Arabic strings in `apps/admin-web/src/i18n/messages/{en,ar}.ts` (using «مرئي/مرئيات» in Arabic, never «فيديو»).
5. Run `pnpm --filter @al-ummah/admin-web test` to verify `test/settings-relations.test.ts` passes.
