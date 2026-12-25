[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Per-channel roles

| | |
|---|---|
| **ID** | `AUN-CHANNEL-ROLES` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) |
| **Status** | **released** on the web in [v2026.11.16](https://github.com/Al-Ummah-Now/AlUmmahNow/releases/tag/v2026.11.16); iPhone, iPad, Mac and Android Studio merged, waiting for their next app releases |
| **Last updated** | 2026-12-25 (Apple and Android Studio, [AlUmmahNowApple#259](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/259) and [AlUmmahNowAndroid#202](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/202)) |

> Spec merged ([AlUmmahNow#462](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/462)). Roles enforced per action across videos, posts, comments and live, merged ([AlUmmahNow#1374](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1374)). Invitations, the team Activity log and team notifications merged ([AlUmmahNow#1389](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1389)). Both have been in production since v2026.11.16 ([release run](https://github.com/Al-Ummah-Now/AlUmmahNow/actions/runs/43820617862)).

## What is built

- **Roles:** owner, channel admin, editor and channel moderator, with the capability matrix in [`channel-roles.ts`](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/packages/shared-types/src/channel-roles.ts). `api-videos` checks it on every write a member may make; any write not on the allow-list stays owner-only.
- **Team page** (Studio, `/settings/channel/{id}/team`): Team and Activity tabs. Invite by email or @handle, change a role, remove someone, cancel a pending invitation. Each person sees only the actions their role allows.
- **Invitations** ([AlUmmahNow#1389](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1389)): a role is given only when the person accepts on `/settings/channel-invites`, which the account menu links to with a count. An invitation lasts 14 days. An email invitation never tells the inviter which account owns the address. A cancel, a demotion of the inviter or an account erasure during an accept always wins.
- **Activity log**: every team change is logged, newest first, and kept for a year. It never stores email addresses.
- **Losing a role** cancels the invitations that person sent and, if they could manage live, gives the channel a new stream key.
- **Windows and Linux Studio** ([AlUmmahNowDesktop#165](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/165), E19 §14): a Permissions page with the same Team and Activity, shown to owners and channel admins (`members.view`). Invite by email or @handle with matching public channels, change a role, remove, cancel an invitation, leave, and the activity log with Show more. Admins can't manage admins.
- **iPhone, iPad, Mac and Android Studio** (merged, waiting for the next app releases: [AlUmmahNowApple#259](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/259), [AlUmmahNowAndroid#202](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/202)): the same Permissions page with Team and Activity, for `members.view`. It opens from the Mac's sidebar and from the identity menu or account sheet on phones and tablets. Channel invitations are listed, accepted and declined in the app, also by someone without a channel. Anyone but the owner can leave from the same menu. The team and invitation links in notifications open these pages.
- **Ownership** is never transferred here: only a super admin can, from the videos admin ([O16](decisions.md#o16-channel-roles-separate-from-site-roles-only-super-admins-transfer-ownership)).
- No new paid resources: invitations and the log are two tables in the existing search D1, swept by the existing daily cron.

## Goal

Per-channel team roles, separate from site roles in AlUmmahNowAuth.

## Decisions and constraints

- [O16](decisions.md#o16-channel-roles-separate-from-site-roles-only-super-admins-transfer-ownership): Channel roles separate from site roles; only super admins transfer ownership (decided)

Platform-wide constraints that apply to every epic:

- Cost-conscious design: prefer low per-video and per-view unit costs ([O1](decisions.md#o1-cost-conscious-design), [D2](D2-video-delivery.md)).
- Payments go through pluggable providers; **never Stripe** ([O4](decisions.md#o4-pluggable-payment-providers-never-stripe-admin-managed-plans), [T2](decisions.md#t2-billing-provider)).
- Every feature is tiered, with plans **custom and admin-managed** ([T1](decisions.md#t1-plans-are-admin-managed)). Every account can create a channel and upload, within its creator tier ([O47](decisions.md#o47-uploads-are-open-to-every-account)).
- UI is bilingual en/ar with RTL. Sign-in and profile pages default to **English unless `?lang=ar`** ([O21](decisions.md#o21-english-default-on-sign-in-and-profile)).

## Status evidence

- Merged [AlUmmahNow#462](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/462) (spec), [AlUmmahNow#625](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/625) (My channels), [AlUmmahNow#1374](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1374) (roles enforced per action), [AlUmmahNow#1389](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1389) (invitations, Activity, notifications)
- Released: v2026.11.16 is the first tag with both whose release run passed production ([run 43820617862](https://github.com/Al-Ummah-Now/AlUmmahNow/actions/runs/43820617862)); the runs for v2026.11.15 to v2026.11.15.4 failed or were cancelled
- Windows and Linux Studio: [AlUmmahNowDesktop#165](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/pull/165) (Permissions page), first in tag v0.1.8
- Merged, not released yet: [AlUmmahNowApple#259](https://github.com/Al-Ummah-Now/AlUmmahNowApple/pull/259), [AlUmmahNowAndroid#202](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/pull/202)

### Reconciled 2026-11-21

- **AUN-CHANNEL-ROLES (AUN-28): Done** — both cross-checks agree: Main commit 446493ba2 adds invitations/activity/notifications; channelTeam.ts, TeamActivity.tsx and the team page wire CH-1 end to end.; Spec #462 + enforcement #1374 + invitations/activity-log #1389 all merged 11-15 and released; transfer lives in AUN-CHANNEL-CLAIM.
## Open questions

- The team size ignores the owner's plan: `teamSeatLimit` in `api-videos` always answers with the free default, capped at 50, while the API docs name the plan's `studio.teamSeats`.
- The Windows and Linux Studio does not list received invitations, and its Activity does not say when an agent made a change.
- Auth's `account.deleted` event, which would remove a purged account's memberships, doesn't exist yet ([Auth#291](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/291)). Erasing an account on the videos side already removes its memberships and cancels its invitations.

## Conflicts between sources

- Supersedes native 19.8's "uses auth RBAC"; Epic 29 calls team roles 19.6.

## Sources

- [CHANNEL-ROLES.md](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/specs/CHANNEL-ROLES.md) · [plan](https://github.com/Al-Ummah-Now/AlUmmahNow/blob/main/docs/specs/CHANNEL-ROLES-PLAN.md)
- [Site roles and channel roles](../guides/roles.md)
- [AlUmmahNow#462](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/462), [AlUmmahNow#625](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/625), [AlUmmahNow#1374](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1374), [AlUmmahNow#1389](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1389)
