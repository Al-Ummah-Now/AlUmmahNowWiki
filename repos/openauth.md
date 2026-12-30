[← Home](../README.md)

# openauth

[Repository](https://github.com/Al-Ummah-Now/openauth) · default branch `master` · fork of [anomalyco/openauth](https://github.com/anomalyco/openauth)

## Purpose

The organisation's fork of OpenAuth, a standards-based OAuth 2.0 provider library. [AlUmmahNowAuth](AlUmmahNowAuth.md) consumes it as `@al-ummah-now/openauth`. The fork adds features the auth service needs, described in [ENTERPRISE_FEATURES.md](https://github.com/Al-Ummah-Now/openauth/blob/master/docs/ENTERPRISE_FEATURES.md). Recent additions include native app clients (RFC 8252), the device authorization grant (RFC 8628), `auth_time` on access tokens, PKCE required per client at the code exchange, and storage that keeps codes, refresh rotation, keys and counters atomic.

## Tech stack

TypeScript, Bun workspaces. Published to GitHub Packages.

## Layout

| Path | What it is |
|---|---|
| [`packages/openauth`](https://github.com/Al-Ummah-Now/openauth/tree/master/packages/openauth) | The library |
| [`examples`](https://github.com/Al-Ummah-Now/openauth/tree/master/examples) | Example issuers and clients |
| [`www`](https://github.com/Al-Ummah-Now/openauth/tree/master/www) | Documentation site |
| [`docs`](https://github.com/Al-Ummah-Now/openauth/tree/master/docs) | Fork documentation |

## Run and test locally

```sh
bun install
cd packages/openauth
bun run build
bun test
```

## Deployment

This is a library, so it has no environments. [`publish-github.yml`](https://github.com/Al-Ummah-Now/openauth/blob/master/.github/workflows/publish-github.yml) publishes after the test and format workflows:

- A PR that changes a published file gets a pre-release `X.Y.Z-pr.{PR}.{run}`.
- A push to `master` publishes the next version with a `vX.Y.Z` tag and a GitHub release, once `test` and `format` have both passed on that commit and only if a published file changed. Breaking commits (`feat!:`, `BREAKING CHANGE:`) make a major, `feat:` a minor, anything else a patch ([#59](https://github.com/Al-Ummah-Now/openauth/pull/59)).
- The release carries the published file, its hashes and a build-provenance attestation, so it can be installed and verified without a registry token ([#62](https://github.com/Al-Ummah-Now/openauth/pull/62)).
- A failed publish is finished by re-running it. A manual run can force patch, minor or major.

Upstream's Changesets flow was removed ([#61](https://github.com/Al-Ummah-Now/openauth/pull/61)).

**The released version lives in git tags, not in `master`.** The workflow never pushes to `master` ([#27](https://github.com/Al-Ummah-Now/openauth/pull/27)), so `package.json` on `master` doesn't show the current version. Check the [tags](https://github.com/Al-Ummah-Now/openauth/tags) instead.

Details are in [RELEASING.md](https://github.com/Al-Ummah-Now/openauth/blob/master/docs/RELEASING.md).

## Key docs

- [RELEASING.md](https://github.com/Al-Ummah-Now/openauth/blob/master/docs/RELEASING.md)
- [ENTERPRISE_FEATURES.md](https://github.com/Al-Ummah-Now/openauth/blob/master/docs/ENTERPRISE_FEATURES.md)
- [UPSTREAM_ANALYSIS.md](https://github.com/Al-Ummah-Now/openauth/blob/master/docs/UPSTREAM_ANALYSIS.md)
- [SECURITY.md](https://github.com/Al-Ummah-Now/openauth/blob/master/SECURITY.md)
- Fork plans in AlUmmahNowAuth: [plan](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/OPENAUTH_FORK_PLAN.md), [setup](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/blob/main/docs/OPENAUTH_FORK_SETUP.md)

## Owners and contacts

No individual owners are named. GitHub Issues are disabled on this fork, so track fork work in [AlUmmahNowAuth issues](https://github.com/Al-Ummah-Now/AlUmmahNowAuth/issues).

## Current state (2026-12-30)

The fork provides the OAuth issuer, storage adapters and sign-in providers. The password form can save a first password. Version 1.7.0 adds a [hook for a repeated password change request](https://github.com/Al-Ummah-Now/openauth/pull/87). Auth uses 1.7.0. The consuming apps deploy the library.

Default branch CI on [`master`](https://github.com/Al-Ummah-Now/openauth/tree/master) at `a7f6e9eb`: **success**.

Latest [GitHub release](https://github.com/Al-Ummah-Now/openauth/releases/tag/v1.7.0) is `v1.7.0`.

## Snapshot from 2026-11-12

Latest release is 1.0.47, and AlUmmahNowAuth pins it. One open PR, [#2](https://github.com/Al-Ummah-Now/openauth/pull/2) (Version Packages, from upstream's Changesets flow).

Merged since 2026-11-09:

- Per-request theme and language, English by default ([#21](https://github.com/Al-Ummah-Now/openauth/pull/21), [#37](https://github.com/Al-Ummah-Now/openauth/pull/37)).
- Audit fixes OA-1 to OA-9: single-use codes, refresh rotation in the atomic store, unique key ids, device grant handed out once, provider state, key and permission caches, exact rate-limit counters, tenant cache ([#24](https://github.com/Al-Ummah-Now/openauth/pull/24), [#29](https://github.com/Al-Ummah-Now/openauth/pull/29)–[#36](https://github.com/Al-Ummah-Now/openauth/pull/36)).
- PKCE required per client at the code exchange ([#28](https://github.com/Al-Ummah-Now/openauth/pull/28)), a `checkCode` hook for code attempt limits ([#23](https://github.com/Al-Ummah-Now/openauth/pull/23)), refreshed tokens carry current roles ([#38](https://github.com/Al-Ummah-Now/openauth/pull/38)).
- Releases from git tags ([#27](https://github.com/Al-Ummah-Now/openauth/pull/27)), logo alt text in the page's language ([#40](https://github.com/Al-Ummah-Now/openauth/pull/40)), `__session` not `Secure` on a localhost issuer ([#41](https://github.com/Al-Ummah-Now/openauth/pull/41)).

## Epics for this repo

11 epics name this repo. The full list, including epics owned by other repos, is in [Epics](../epics/README.md).

| Epic | Status |
|---|---|
| [Epic 9: Platform foundations for native clients (backend)](../epics/E09-native-platform-foundations.md) | in progress |
| [Legacy roadmap 1.3: SSO authentication service](../epics/LR-1.3-legacy-sso.md) | shipped |
| [Auth v1.0 roadmap: Documentation & developer experience](../epics/AUTH-R4-auth-docs-dx.md) | shipped |
| [Identity platform: SSO provider, Lanes 1–7](../epics/AUTH-IDP-identity-platform.md) | shipped |
| [OpenAuth fork: enterprise features](../epics/AUTH-ENTERPRISE-openauth-enterprise-features.md) | shipped |
| [OpenAuth enterprise admin APIs](../epics/OA-ADMIN-APIS-openauth-admin-apis.md) | shipped |
| [OpenAuth theme unification for the multi-tenant issuer](../epics/OA-THEME-openauth-theme-unification.md) | in progress |
| [Themes: Lantern, Zujaj, Nahas, Fawanees, and the theme builder](../epics/AUN-THEMES-themes.md) | in progress |
| [Security audit of the public repos](../epics/CHAT-SECURITY-public-repo-security.md) | shipped |
| [Single sign-on everywhere and sign-out ends SSO](../epics/CHAT-SSO-sso-everywhere.md) | shipped |
| [Auth v1.0 roadmap: Release & distribution](../epics/AUTH-R6-auth-release.md) | in progress |
