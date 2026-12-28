---
id: platform.settings
kind: page
area: site
route: /platform-settings
roles: [moderator, admin, super_admin]
order: 4
title: "Platform settings"
summary: "Site-wide settings for notifications, downloads, rate limits, community uploads, collaborators on a video, alert recipients, YouTube import, Qaf search, platform credentials and data retention."
tips:
  platform.rateLimits.perMinute: { anchor: rate-limits-per-minute, kind: setting, text: "Sets how many times per minute one visitor or account can perform each action, such as commenting or searching. The highest choice is the configured limit for that action." }
  platform.communityUploads.imageMb: { anchor: community-uploads-image, kind: setting, text: "Sets the largest image file a creator can attach to a new community post, in MB. Studio shows the limit when the file is too large." }
  platform.communityUploads.gifMb: { anchor: community-uploads-gif, kind: setting, text: "Sets the largest GIF a creator can attach to a new community post, in MB. The GIF limit is separate from the image limit." }
  platform.collaborators.max: { anchor: collaborators-max, kind: setting, text: "Sets how many other channels a video can have, open invitations included. A lower number stops new invitations and takes nobody off." }
  platform.alertRecipients.lists: { anchor: alert-recipients, kind: setting, text: "Choose who receives error, outage, cost and contact emails. Enter one address per line in the list for that kind of email." }
  platform.notifications.menuOpen: { anchor: notifications-menu-open, kind: setting, text: "Chooses whether opening the bell menu only clears the badge, or also marks the notifications it shows as read." }
  platform.downloads.perDay: { anchor: downloads-per-day, kind: setting, text: "The most offline downloads one signed-in viewer can start in a UTC day. Requests over the limit are refused until the next day.", caution: "Too low blocks real viewers saving videos for a trip; too high lets one account pull many files." }
  platform.downloads.burstPerMinute: { anchor: downloads-burst, kind: setting, text: "The most download requests one viewer can make in any minute. It stops scripts that grab a whole channel at once." }
  platform.retention.restoreDays: { anchor: retention-restore, kind: setting, text: "How long anything deleted stays in Recently deleted before the hourly cleanup removes it for good." }
  platform.retention.errorDays: { anchor: retention-errors, kind: setting, text: "How long the Errors page keeps events, samples, references, hourly counts and diagnostic bundles." }
  platform.retention.purgeRestorable: { anchor: retention-purge-restorable, kind: setting, text: "Runs the hourly cleanup at once: anything deleted longer ago than its restore window is removed for good. Nothing still restorable is touched." }
  platform.retention.purgeErrors: { anchor: retention-purge-errors, kind: setting, text: "Runs the daily error cleanup at once: diagnostic bundles, events, samples, references and hourly counts older than the Errors window, and source maps older than 90 days." }
  platform.retention.purgeStatus: { anchor: retention-purge-status, kind: setting, text: "Where the latest run of this purge is: waiting to start, running, done, or failed with the reason." }
  platform.retention.purgeProgress: { anchor: retention-purge-progress, kind: setting, text: "Steps done of the run's steps, and the step running now." }
  platform.retention.purgeNow: { anchor: retention-purge-now, kind: setting, text: "Starts this purge at once instead of waiting for its schedule. While a run is going the button waits; pressing it twice never starts two runs." }
  platform.youtubeImport.clientId: { anchor: youtube-import-client-id, kind: setting, text: "The Web application client from Google Cloud that creators sign in to YouTube through. It is not a secret." }
  platform.youtubeImport.clientSecret: { anchor: youtube-import-client-secret, kind: setting, text: "The secret of the same Google client. It is stored encrypted and never shown again, not even to admins.", caution: "Replacing it disconnects creators who are connected now; they connect again in Studio." }
  platform.qaf.apiKey: { anchor: qaf-api-key, kind: setting, text: "Connects creator source search to Qaf for citing classical Islamic books in posts. Stored encrypted and never shown again.", caution: "Removing or breaking the key stops creator source search across the site until a working key is saved." }
  platform.qaf.limits: { anchor: qaf-rate-limits, kind: setting, text: "Caps how many Qaf searches one creator and the whole site can run per minute and per week." }
  platform.credentials.token: { anchor: platform-credentials-token, kind: setting, text: "Replaces a platform Cloudflare API token manually. Stored encrypted, tested against required permissions, and never shown again.", caution: "For a Secrets Store token, Replace updates the entry shared by QA, stage and production. Missing permissions break media jobs." }
references:
  - { id: google-oauth-verification, provider: google, title: "OAuth app verification", url: "https://support.google.com/cloud/answer/13463073", why: "Why Google must verify the app before every creator can use the YouTube import." }
  - { id: google-user-data-policy, provider: google, title: "Google API Services User Data Policy", url: "https://developers.google.com/terms/api-services-user-data-policy", why: "What the import may do with what it reads from a creator's YouTube account." }
  - { id: youtube-api-terms, provider: google, title: "YouTube API Services Terms of Service", url: "https://developers.google.com/youtube/terms/api-services-terms-of-service", why: "The terms every request of the import runs under." }
screenshots:
  - { id: platform-settings, route: "/platform-settings", caption: "Platform settings" }
  - { id: platform-settings-retention, route: "/platform-settings#retention", anchor: data-retention, caption: "Retention, with Purge now" }
see_also: []
---

Site-wide behavior for every user of the videos site and apps: what opening the notification menu does, how many download requests a viewer can make, the Google connection creators use to move their channel from YouTube, Qaf source search for creators, the platform's Cloudflare credentials, and how long deleted items and errors are kept (Retention). Moderators can read the page but change nothing. Admins and super admins can change the notification, download, community upload and Google settings. Only super admins change rate limits and alert recipients. Qaf search and the platform credentials are for super admins only, and only super admins edit Retention and use its Purge now. Every change is in the audit log.

## Notifications {#notification-settings}

### When the notification menu is opened {#notifications-menu-open}

Chooses whether opening the bell menu only clears the badge, or also marks the notifications it shows as read.

**What it is:** The bell in the header of the videos site and apps shows a badge with the number of new notifications. This setting decides what happens when a user opens the bell's menu.

**What changes:** Applies to every signed-in user on the web and in the apps. API servers pick up a change within 30 seconds; a page that is already open uses the new behavior the next time it loads the notification count. Notifications already marked read stay read when you switch back.

**Choices:**

- **Clear the badge only** (default): The badge stops counting what the user has seen. Each notification stays unread until the user opens it or uses “Mark as read” or “Mark all as read”.
- **Mark the shown notifications as read**: Clears the badge and marks every notification the menu shows as read. Other tabs and devices of the same user update at once.

> [!CAUTION]
> With “Mark the shown notifications as read”, a user who opens the menu by accident loses the unread marks on everything it showed; there is no undo for the user.

## Downloads {#downloads}

### Max download requests per day {#downloads-per-day}

The most offline downloads one signed-in viewer can start in a UTC day. Requests over the limit are refused until the next day.

**What it is:** Viewers can save videos for offline watching or listening in the apps. Each save is a download request to the API. This is the per-user daily limit on those requests. Every signed-in viewer has the same limit; it does not depend on creator tiers.

**What changes:** Applies to every signed-in viewer. API servers pick up the new limit within 30 seconds. The day resets at midnight UTC. A viewer over the limit sees a “try again later” message in the app; files already saved are not affected.

**Default:** 100 requests a day. **Allowed:** 1 to 10,000.

> [!CAUTION]
> Each download is delivered from video storage and counts toward delivery traffic. Raising the limit raises the most one account can pull in a day, not what typical viewers use.

> [!CAUTION]
> The limit counts requests, not finished downloads. A failed download that the app retries counts again.

### Burst limit per minute {#downloads-burst}

The most download requests one viewer can make in any minute. It stops scripts that grab a whole channel at once.

**What it is:** A second, short-window limit on the same download requests as the daily limit. A person tapping “Download” on a few videos stays far below it; an automated client does not.

**What changes:** Applies to every signed-in viewer within 30 seconds. Requests over the limit are refused for the rest of that minute.

**Default:** 10 a minute. **Allowed:** 1 to 100, and never more than the daily limit.

> [!CAUTION]
> “Download all” on a playlist sends one request per video. A burst limit below a typical playlist length makes the app pause and continue later.

## Rate limits {#rate-limits-per-minute}

Each action has its own limit. A super admin can choose how many times one visitor or account may comment, post, search or perform another listed action per minute. Select a value in the action's menu and save. The highest choice is the default. A visitor who reaches the limit can try again the next minute.

## Community post uploads {#community-post-uploads}

Admins and super admins can set separate file size limits for images and GIFs. Studio checks the file before upload, and the API checks it again when it arrives.

### Largest image (MB) {#community-uploads-image}

Set the maximum size of one image attached to a community post. If the image exceeds the limit, the creator sees the limit in Studio and can choose a smaller file.

### Largest GIF (MB) {#community-uploads-gif}

Set the maximum size of one animated GIF attached to a community post. This limit applies to new GIF uploads. It can be changed independently of the image limit.

## Collaborators on a video {#collaborators}

### Most channels on a video {#collaborators-max}

Set how many other channels can be named on one video or live stream recording, from 1 to 20 (default: 10). Invitations still waiting for an answer count too.

**What changes:** New invitations follow it within 30 seconds. A lower number takes nobody off: channels already named and open invitations stay.

## Alert recipients {#alert-recipients}

Admins can read the lists and super admins can edit them. Enter one address per line under the kind of email it should receive.

- **Errors** supply default recipients in production, and **Cost** supplies default recipients in every environment; individual admin notification preferences take precedence for both. The form flags listed addresses without an admin account.
- **Status** is used by the status worker to send direct production email when an outage alert opens and the admin API is also in outage.
- **Contact** sends an admin notification to listed active admins (with email governed by their notification preferences) and emails other listed addresses directly. Its first address is used as reply-to.

## YouTube import {#youtube-import-settings}

### Google OAuth client ID {#youtube-import-client-id}

The Web application client from Google Cloud that creators sign in to YouTube through. It is not a secret.

**What it is:** Created in Google Cloud → APIs & Services → Credentials, as an OAuth client ID of type Web application, with this environment’s redirect URI. It ends in `.apps.googleusercontent.com`. Each environment (QA, stage, production) has its own. Creators can only connect when the YouTube import switch on the Features page is on, a client ID is set and the client secret is present.

**What changes:** Used by the next creator who connects. Creators already connected keep their connection while the client is the same Google client; changing to a client from another Google project ends existing connections, and those creators connect again in Studio.

**Default:** Empty: imports cannot be turned on.

> [!CAUTION]
> Until Google verifies the app’s consent screen, only the test users listed on it (up to 100) can connect.

> [!CAUTION]
> The YouTube Data API allows 10,000 quota units a day per Google Cloud project. Downloading captions costs 250 units per video, so about 35 videos’ captions a day; imports wait for the next day when the quota runs out.

**Rules it touches:**

- Both scopes the import asks for are sensitive scopes, so Google requires its OAuth app verification before the app can be used by everyone.[^google-oauth-verification]
- Google API Services User Data Policy: data read from a creator’s YouTube account may only be used for the import the creator asked for, and the app’s privacy policy must say what is read and why.[^google-user-data-policy]
- YouTube API Services Terms of Service and Developer Policies apply to every call the import makes.[^youtube-api-terms]

### Client secret {#youtube-import-client-secret}

The secret of the same Google client. It is stored encrypted and never shown again, not even to admins.

**What it is:** Copied from the Google OAuth client (Credentials → your Web client → Client secret). A secret set here is encrypted on the server and replaces the one in the environment’s Secrets Store; without one set here, the Secrets Store entry is used.

**What changes:** Takes effect on the next connection. The old secret stops being used at once, so creators connected now lose their YouTube connection and connect again in Studio. The change is in the audit log, without the secret.

**Default:** The Secrets Store entry, if there is one. **Allowed:** 16 to 256 characters, no spaces.

> [!CAUTION]
> Never paste the secret anywhere else (chat, tickets, email). If it leaks, reset it in Google Cloud and set the new one here.

> [!CAUTION]
> If the server key it was encrypted with changes, the page says the secret can no longer be read; set it again.

## Qaf source search {#qaf-search}

### Qaf API key {#qaf-api-key}

Connects creator source search to Qaf for citing classical Islamic books in posts. Stored encrypted and never shown again.

**What it is:** The API key for Qaf source search, used by creators when searching and citing passages from classical Islamic books in community posts. Leave the field blank when saving rate limits to keep the current key.

**What changes:** Takes effect at once for new creator searches. Removing the key disconnects Qaf source search immediately. The change is recorded in the audit log without the key.

**Default:** Not set: Qaf source search is unavailable. **Allowed:** Up to 256 characters.

> [!CAUTION]
> Never share the key in chat, tickets, or email. Replace it here if it leaks.

### Qaf search limits {#qaf-rate-limits}

Caps how many Qaf searches one creator and the whole site can run per minute and per week.

**What it is:** Four rate limits protecting the shared Qaf account quota: per-creator per-minute, site-wide per-minute, per-creator per-week, and site-wide per-week.

**What changes:** Takes effect at once on new Qaf searches. Searches over a limit are refused until the minute or seven-day window resets.

**Default:** 6/min per creator, 30/min site-wide, 25/week per creator, 1,000/week site-wide. **Allowed:** Per minute 1 to 60; per creator/week 1 to 250; site-wide/week 1 to 2,500.

> [!CAUTION]
> Other apps using the same Qaf account share its weekly allowance, so setting the site-wide weekly limit too high can exhaust the shared quota.

## Platform credentials {#platform-credentials}

### Platform credential token {#platform-credentials-token}

Replaces a platform Cloudflare API token manually. Stored encrypted, tested against required permissions, and never shown again.

**What it is:** A write-only replacement value for a super-admin platform credential (such as Cloudflare media or token manager). Saving stores the token encrypted and runs permission checks immediately.

**What changes:** Takes effect at once for admin-api calls using that credential and supersedes any deployment binding value. The change is audited without storing the token in logs.

**Default:** The deployment secret binding, if present.

> [!CAUTION]
> Paste tokens directly from Cloudflare and never into chat or tickets. Prefer Rotate when a token manager is configured.

> [!CAUTION]
> A token missing required permissions interrupts media or token-rotation operations until it is fixed.

> [!CAUTION]
> When the credential is managed through the Secrets Store, Replace writes the shared Secrets Store entry used by QA, stage and production: the new token takes effect in all three, not only here.

## Retention {#data-retention}

### Deleted items can be restored for (days) {#retention-restore}

How long anything deleted stays in Recently deleted before the hourly cleanup removes it for good.

**What it is:** One window for every soft delete: admin deletes of channels, videos, comments, playlists, posts and users; contact messages, themes and creator tiers; revoked scholar sites; Islamic seasons; status incidents and webhooks; and the videos creators delete in Studio. Until it ends, an admin (or the creator, for their own videos) can restore the item. Deleted featured pins are erased after the same window. Revoked invites are not included: Auth deletes them after a fixed 30 days.

**What changes:** Lengthening applies at once, to everything, within a minute. Shortening asks first and never cuts short what is already deleted: each item keeps the window it was deleted under (the card shows until when), and items deleted after the change use the new one.

**Default:** 30 days. **Allowed:** 7 to 90 days.

> [!CAUTION]
> Once the old window has run out, what the cleanup removes cannot be restored. 90 days is the ceiling, so deleted personal data is never kept longer than that.

### The Errors page keeps events for (days) {#retention-errors}

How long the Errors page keeps events, samples, references, hourly counts and diagnostic bundles.

**What it is:** The daily error cleanup deletes everything older than this. A reference a user quotes from an error message can be looked up only while its event is kept, and needs-action updates older than this are ignored.

**What changes:** Lengthening applies at the next daily cleanup. Shortening asks first, and the old window keeps applying until it has run out for what was already recorded. Samples can hold personal details (pages, devices), so keep it as short as investigations allow.

**Default:** 30 days. **Allowed:** 7 to 90 days.

> [!CAUTION]
> Diagnostic bundles live in storage with a fixed 30-day expiry: that is their ceiling whatever this says. A shorter window deletes them earlier.

### Purge now: deleted items past their window {#retention-purge-restorable}

Runs the hourly cleanup at once: anything deleted longer ago than its restore window is removed for good. Nothing still restorable is touched.

**What it is:** The run goes through six steps in order: contact messages, themes, creator tiers, revoked invites, status incidents and webhooks, then the videos side (admin and creator deletes of channels, videos, comments, playlists, posts and users, and Islamic seasons). The videos side runs as a job on the Jobs page and the run waits for it. Each step deletes only what is due now, so running it twice is safe.

**What changes:** Starts a run at once, or shows the one already running instead of starting another. Only super admins see the button; every press is in the audit log. The same run happens every hour on its own.

**Default:** Runs every hour on its own.

> [!CAUTION]
> What a run removes cannot be restored. Items still inside their window are never removed early.

### Purge now: Errors page data past its window {#retention-purge-errors}

Runs the daily error cleanup at once: diagnostic bundles, events, samples, references and hourly counts older than the Errors window, and source maps older than 90 days.

**What it is:** Three steps in order: diagnostic bundles (only when the window is shorter than their 30-day expiry), then events, samples, references and hourly counts, then source maps. While a shortening is in transition the older, longer window still applies.

**What changes:** Starts a run at once, or shows the one already running. Only super admins see the button; every press is in the audit log. The same run happens every day on its own.

**Default:** Runs every day on its own.

> [!CAUTION]
> A reference a user quotes cannot be looked up once its event is removed.

### Purge run status {#retention-purge-status}

Where the latest run of this purge is: waiting to start, running, done, or failed with the reason.

**What it is:** The latest run, whether the schedule or a super admin started it. It updates by itself while the run is open; no reload is needed.

**What changes:** A failed run names the step that failed and why; the steps after it still ran. Press Purge now to run it again.

**Choices:**

- **Queued**: Started, waiting for its first step (a few seconds).
- **Running**: Working through its steps; the bar shows how many are done.
- **Done**: Every step finished; the counts say how many items each removed.
- **Failed**: At least one step failed or could not remove some items; the reason is shown.

### Purge run progress {#retention-purge-progress}

Steps done of the run's steps, and the step running now.

**What it is:** Each step is one kind of data. Under the bar, each finished step shows how many items it removed. The videos step waits for its job on the Jobs page, so it can take a few minutes.

**What changes:** Read only. A run left open by a stopped server carries on by itself within a few minutes.

**Default:** Empty until a run starts.

### Purge now button {#retention-purge-now}

Starts this purge at once instead of waiting for its schedule. While a run is going the button waits; pressing it twice never starts two runs.

**What it is:** Asks the server to start a run of this purge. If a run is already queued or running, by the schedule or another admin, the server returns that run and the card follows it.

**What changes:** Only super admins see it. Each run started by the button is in the audit log with who pressed it.

**Default:** Ready whenever no run is going; while one is, it waits for that run to finish.

> [!CAUTION]
> What a run removes cannot be restored.
