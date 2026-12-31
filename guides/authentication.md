[← Home](../README.md)

# Authentication and SSO

[AlUmmahNowAuth](../repos/AlUmmahNowAuth.md) is the single sign-on provider for every Al Ummah Now app. It's built on the [openauth fork](../repos/openauth.md) and runs at `auth.*`.

## Design rule: auth depends on no app

Apps depend on auth, never the reverse. Auth and the account hub don't call an app's API, read its data or import its code. When an app needs to react to something in auth, such as a deleted account, the design is for auth to publish an event that subscribed apps handle themselves. See [the account hub spec](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/account-hub/SPEC.md#0-architectural-rule-auth-depends-on-no-app).

## Components

| Part | Host | Role |
|---|---|---|
| Issuer (`apps/auth`) | `auth.*` | OAuth 2.0 / OIDC provider, sign-in UI, session APIs |
| Profile (`apps/profile`) | `profile.auth.*` | The user's account page, an OAuth client |
| Auth admin (`apps/admin`) | `admin.auth.*` | Users, clients, roles, moderation requests, sign-in themes and recently deleted items |
| Audit consumer | None | Writes audit events from a queue |

Hosts per environment are in [Environments and domains](environments.md).

## Signing in

```mermaid
sequenceDiagram
    participant U as Browser or app
    participant A as App (client)
    participant I as auth.*
    U->>A: Start sign-in
    A->>U: Redirect with PKCE challenge
    U->>I: /authorize
    I->>U: Sign-in UI (or existing session)
    U->>I: Credentials
    I->>U: Redirect with code
    U->>A: Callback with code
    A->>I: Exchange code and verifier
    I->>A: Access and refresh tokens
    A->>A: Verify token with issuer keys
```

- The issuer's sign-in uses OpenAuth's password provider, with email codes sent through Resend. Older docs such as `AUTHENTICATION_FLOWS.md` describe it as purely passwordless, so prefer [`apps/auth/src/index.ts`](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/apps/auth/src/index.ts).
- **PKCE (S256) is required for every first-party web client**: videos web, videos admin, www, the CMS, profile and auth admin. The issuer refuses their codes without the verifier. The list is [`pkce-clients.ts`](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/apps/auth/src/pkce-clients.ts) ([Auth#276](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/276), [Auth#283](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/283), [Auth#302](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/302), [openauth#28](https://github.com/Al-Ummah-Now/openauth/pull/28), [AlUmmahNow#559](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/559)).
- **Public clients must send PKCE on `/authorize`.** A client registered without a secret is refused at `/authorize` without an S256 challenge, so its codes can't be swapped in transit ([Auth#392](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/392)).
- **The auth admin is a confidential client.** It signs in with its client secret (HTTP Basic) on the code exchange and on refresh ([openauth#52](https://github.com/Al-Ummah-Now/openauth/pull/52), [Auth#394](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/394)). The issuer then requires that secret for the clients listed in [`confidential-clients.ts`](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/apps/auth/src/confidential-clients.ts) and answers `401 invalid_client` without it ([Auth#395](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/395), closes [Auth#211](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/211)).
- `/password/change` only returns to a registered client's redirect URI, and sign-in logs carry no email, code, cookie or `Location` ([Auth#384](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/384), [Auth#385](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/385)).
- Authorization codes are single-use across workers, and refresh tokens rotate in an atomic D1 store. Reusing an old refresh token revokes only that token family ([Auth#266](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/266)).
- Native clients and the device authorization grant for TVs come from the openauth fork ([#18](https://github.com/Al-Ummah-Now/openauth/pull/18), [#19](https://github.com/Al-Ummah-Now/openauth/pull/19)).
- Sign-in and profile pages are in English unless the link has `?lang=ar`. They follow the site-wide theme, Fawanees by default. See [Theming](theming.md).

### Limits and refusals

- Rate limits use the Workers Rate Limiting binding, not KV ([`rate-limit.ts`](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/apps/auth/src/rate-limit.ts), [Auth#268](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/268)).
- Email codes and password sign-in have attempt limits kept in D1 ([Auth#264](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/264)).
- Suspended, deleted and not-yet-claimed invited accounts get no tokens by any route: sign-in, code exchange, device grant or refresh. The check reads D1 ([`account-status.ts`](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/apps/auth/src/security/account-status.ts), [Auth#285](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/285)).

## Tokens

- Access tokens are JWTs carrying the user's identity and a `roles` array. They last 15 minutes on production and stage ([#244](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/244)). A refreshed token carries the user's current roles ([Auth#284](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/284)).
- Apps verify tokens against their environment's issuer. Stage has its own issuer and signing keys. The JWKS and discovery documents are edge-cached, and the last good copy is served if D1 stalls ([`well-known-cache.ts`](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/apps/auth/src/well-known-cache.ts), [Auth#333](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/333)).
- Revocations ("sign out everywhere", password change, suspend, delete) are written to D1 and to a KV namespace. The issuer's refresh check reads D1, which is current everywhere. The videos services read the KV copy for their short-lived access tokens ([`revocation-list.ts`](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/apps/auth/src/revocation/revocation-list.ts), [Auth#288](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/288)).
- **Signing keys rotate without signing anyone out.** A new key is published in JWKS an hour before it signs; the previous key keeps verifying its tokens until the new one has signed for a day (twice the longest token lifetime), then leaves JWKS and its private key is deleted. Steps run on the job queue with retry and a DLQ; a failure flags Admin > Signing keys with "Run again". The hourly cron retires old keys and, where `SIGNING_KEY_ROTATION_SCHEDULE` is `on`, adds a successor after 90 days. A Super Admin can rotate now from Admin > Signing keys, after a fresh sign-in. Every step is audited. See [SIGNING_KEY_ROTATION.md](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/SIGNING_KEY_ROTATION.md) ([Auth#388](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/388), [Auth#389](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/389), [Auth#390](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/390), [Auth#13](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/13)).
  - Every verifier refetches JWKS once when a token names a key it doesn't hold: Auth's own checks, openauth's client, and the videos services, admin and realtime server ([AlUmmahNow#1394](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1394)). The schedule is on for dev and QA; stage and production turn it on once that monorepo change is released.
- **Per-device sign-out.** Tokens carry the sign-in's `sid`. Signing out one session in the auth admin, or one native install from the videos admin's staff devices, revokes that sign-in's refresh tokens and writes `s:<sid>` to the revocation KV, which the videos services, admin and realtime server check next to the user-wide entry ([Auth#386](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/386), [AlUmmahNow#1408](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/1408), closes [Auth#277](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/277), [Auth#363](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/363), [AlUmmahNow#442](https://github.com/Al-Ummah-Now/AlUmmahNow/issues/442)). The videos admin's call to Auth runs on its auth-requests queue with retry; a final failure shows on the Errors page with "Sign the device out again".
- The videos APIs reject legacy 30-day access tokens, so clients refresh ([AlUmmahNow#666](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/666)).
- **Tokens hold site roles only.** Channel roles are never put in a token. See [Site roles and channel roles](roles.md).

## Sessions and multiple accounts

The auth host keeps a browser session that can hold several accounts, with APIs to list and switch them and an account picker for `prompt=select_account`. Code is in [`apps/auth/src/routes`](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/tree/main/apps/auth/src/routes). The `__session` cookie is `Secure`, except on a localhost issuer, where WebKit would drop it ([Auth#336](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/336), [openauth#41](https://github.com/Al-Ummah-Now/openauth/pull/41)).

On the videos site, who a person acts as (their own profile, or one channel) changes only when they change it. The choice has its own cookie per account, which profile, channel list and token loads never write, and the other open tabs follow a switch at once. A channel is given up only when the API confirms from the channel's own record that the access ended; the person then acts as themselves, never as another channel, and is told ([AlUmmahNow#3051](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/3051)).

Each app also keeps its own session. For example, `www` stores a short encrypted cookie and no tokens. Profile and auth admin keep their sessions in D1 and allow one refresh per session at a time, so parallel tabs can't trip refresh-token reuse detection ([Auth#286](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/286), [Auth#287](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/287)).

Signing out walks every app's front-channel logout and revokes the refresh tokens ([AlUmmahNow#718](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/718)). A password change or admin reset also ends the user's browser sign-ins ([Auth#265](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/265)).

## Accounts managed by admins

- **Invites.** An app admin can invite someone by email. The account exists at once, so the app can set it up. The invite link signs the person straight in: **Continue** spends the single-use link (it proves the inbox), claims the account (active, email verified) and makes it the browser's active account, with no password, no code and no "Create account". Other accounts signed in on the browser stay signed in and change nothing. Right after, the person is offered a passkey (Face ID, fingerprint) with **Skip**; never a password. Then the app finishes the sign-in by single sign-on; videos lands creators in the Studio of the invited channel (else account settings) with a short welcome. A used or expired link never says "sign in" to someone who has no way to: an account with no password or passkey gets **Finish setting up your account** with a button that emails a fresh single-use link (rate limited, audited like an admin resend); a set-up account gets **You're already set up** + Sign in; a revoked invite says it was withdrawn. Any other sign-in with that email also claims the account. On the normal sign-in page, an account with no password or passkey is not asked for a password: it gets **Email me a sign-in link** and **Add a password** ([Auth#442](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/442), merged; see [AUTH-PASSKEYS](../epics/AUTH-PASSKEYS-passkeys-everywhere.md)). See [USER_INVITES.md](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/USER_INVITES.md) ([Auth#299](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/299), [Auth#434](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/434)).
- **Moderation requests.** A client app (today the videos admin) can ask for an action on an auth account, such as suspend or delete. Only auth admins decide, in the auth admin's queue. Approved actions run from a queue with retries. See [MODERATION_REQUESTS.md](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/MODERATION_REQUESTS.md) ([Auth#275](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/275), [Auth#278](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/278)).
- **Soft delete.** Admin deletes of users, clients, roles and themes can be restored for 30 days. An hourly cleanup then purges them, or sooner if an admin asks for permanent deletion ([Auth#293](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/293)). A purge also removes the email-to-subject record and invite rows ([Auth#326](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/326), [Auth#335](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/335)).
- **E2E run accounts.** CI runs register their own `e2e+<run>-…@e2e.alummahnow.net` accounts and delete them at the end, through teardown routes that exist only on QA and stage ([`test-run-users.ts`](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/apps/auth/src/routes/test-run-users.ts), [Auth#303](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/pull/303)).

## Current state (2026-11-12)

"Signed in once means signed in everywhere" is live on every web client, and the SSO hardening from the 2026-11-10 audit is merged (see the [epic](../epics/CHAT-SSO-sso-everywhere.md)). Core's part is merged ([Core#22](https://github.com/Al-Ummah-Now/AlUmmahNowCore/pull/22)). Native clients still track it in [Android#5](https://github.com/Al-Ummah-Now/AlUmmahNowAndroid/issues/5) and [Desktop#21](https://github.com/Al-Ummah-Now/AlUmmahNowDesktop/issues/21).

Open in the auth repo: native sign-out from an app's browser session ([#310](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/310)), email addresses in sign-in logs ([#313](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/313)), round trips per sign-in in the fork ([#314](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/314)), and telling apps when a user is purged ([#291](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues/291)).

The account hub is still mostly unbuilt beyond the `account.*` redirect: [spec](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/account-hub/SPEC.md), [plan](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/account-hub/PLAN.md).

## Integrating a new app

Start with the [client integration guide](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/plans/CLIENT-INTEGRATION-GUIDE.md) and [SDK usage](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/SDK_USAGE.md).
