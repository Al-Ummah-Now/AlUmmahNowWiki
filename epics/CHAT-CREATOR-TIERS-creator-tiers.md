[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Creator tiers: what each account may upload and create

| | |
|---|---|
| **ID** | `CHAT-CREATOR-TIERS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **shipped** |
| **Last updated** | 2026-12-23 |
| **Origin** | Chat only: no repo doc defines this epic |

> Merged 2026-11-10 (#630, #660, #623, #659).

## Goal

Every account has a creator tier, and the tier sets whether it can create a channel and upload, and its limits. Admins assign tiers; super admins hold Unlimited.

> **Uploads are open to every account since 2026-12-23** ([O47](decisions.md#o47-uploads-are-open-to-every-account)): new accounts get the Free tier, and Free can create a channel and upload. That access is a setting on the Tiers page in production, as reported by the owner. The code's shipped default for Free is still off. The first version (2026-11-10, [O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers)) kept uploads and channels for people an admin gave a tier, with the tiers None / Creator / Unlimited.

> Since [AUN-TIER-REQUESTS](AUN-TIER-REQUESTS-tier-requests.md) (2026-11-14), "None" is a real tier, **Member** (renamed **Free** on 2026-11-15, [TIER-O34](decisions.md#tier-o34-admins-pick-the-default-tier)), with capability flags (uploads, channels, pages, requestable), and users can request a tier on `/upgrade`; admins decide in the videos admin's Tier requests queue.

## Decisions and constraints

- [O47](decisions.md#o47-uploads-are-open-to-every-account): Uploads are open to every account, within its creator tier (decided 2026-12-23)
- [O25](decisions.md#o25-invite-only-uploads-with-admin-assigned-creator-tiers): Invite-only uploads with admin-assigned creator tiers (superseded by O47)
- [T1](decisions.md#t1-plans-are-admin-managed): Plans are admin-managed (decided)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Live streaming in tiers

In production since [`v2026.11.15`](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.11.15) ([AlUmmahNow#1373](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1373)).

Videos admin → Tiers sets, per tier, **Live streaming: allowed / not allowed** plus three limits. The shipped values:

| Tier | Live | Hours a month | Streams at once | Longest stream |
|---|---|---|---|---|
| Free | off | – | – | – |
| Creator | on | 20 | 1 | 240 min |
| Unlimited, super admins | on | no limit | no limit | no limit |

- **Whose tier:** the channel **owner's** tier applies. A channel admin goes live under it, and only while they still manage live on the channel.
- **Enforcement** in api-videos:
  - create and ingest return 403 `live_not_in_tier`;
  - start returns 402 `live_hours_used` or 403 `live_concurrent_limit`;
  - the 5-minute live sweep ends streams past their limit (`end_reason: tier_limit`). A provider that won't stop flags the Errors page.
- **Hours** count streamed time in the UTC month and renew on the 1st.
- **Editing:** turning live off keeps the limits. Changes are audited through admin-api.
- **Studio** shows the month's usage. When the tier doesn't allow live, it shows why, with **Request access** → `/{lang}/upgrade`.

## Tier counts from maintained counters (2026-12-09)

[AlUmmahNow#2431](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2431), merged 2026-12-09 (not yet released).

- The Tiers page counts per tier, the "needs a tier" notice and the limit-hit notices (24 hours and 7 days) come from counters that triggers keep on the ownership index, tier assignments and limit hits (`creator_totals` and `index_counters` `creators:tier:<id>`), or from bounded index ranges. A test checks them equal to the previous queries.
- A tier counter that drops to 0 is deleted; a missing one reads as 0.
- They are used once the **admin list counts** job has filled them: Errors › **Admin list counts not filled yet** › **Rebuild**, or Errors › **Index rebuilds** › **Admin list counts** › **Rebuild** (super admins, any time) ([CHAT-ERRORS](CHAT-ERRORS-error-reporting.md#index-rebuilds-from-the-errors-page-2026-12-09)). Until then the previous queries answer. QA ran the job on 2026-12-09.

## Status evidence

- 2026-12-23: uploads open to every account, texts in [AlUmmahNow#2731](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2731) (merged, not yet in a release)
- 2026-12-09: [AlUmmahNow#2431](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2431)
- PRs [AlUmmahNow#630](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/630), [AlUmmahNow#660](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/660), [AlUmmahNow#623](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/623), [AlUmmahNow#659](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/659), [AlUmmahNow#675](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/675)

## Open questions

- None recorded in the sources.

## Conflicts between sources

- The tier names differ from Epic 27's seed plans (Free / Plus / Pro / Institution). Both now let Free upload. See [Epic 27](E27-plans-entitlements.md).

## Sources

- [AlUmmahNow#630](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/630), [AlUmmahNow#660](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/660)
