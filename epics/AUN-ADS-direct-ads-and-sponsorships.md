[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Direct ads and sponsorships

| | |
|---|---|
| **ID** | `AUN-ADS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) first (admin-web, admin-api, api-videos, web, shared-types); then AlUmmahNowAndroid, AlUmmahNowApple, AlUmmahNowDesktop |
| **Status** | **planned**. The owner answered every question on 2027-01-01 ([§16](#16-what-the-owner-decided)). Building |
| **Last updated** | 2027-01-01 |
| **Origin** | Owner request 2027-01-01: "we will work on ads, ads from admin, mainly sponsorships, not Google ads nor other services, direct managed ads by us"; "We don't need advertising sdks" |
| **Review page** | Lawh page `direct-ads` (private), with the pictures in English and Arabic |
| **Replaces** | Story 24.3 "Ethical sponsorship slots" of [Epic 24](E24-creator-support-premium.md); for this feature, the "none at launch" of [D4](decisions.md#d4-monetisation) |

Code facts were read from AlUmmahNow `main` at `2a5c2bf818` (2027-01-01). The source wins when this page and the source disagree.

## 1. What we build

Our own team creates, approves and places quiet sponsored cards from the admin. Most are paid sponsorships from organizations, agreed and paid outside the app. Some promote our own apps.

**Promises this design keeps.** The privacy policy and terms can state them as they are:

1. Our own team places every ad. There is no ad network, advertising SDK or advertising ID.
2. Every ad says "Ad" and names the sponsor.
3. An ad is never chosen from a person's activity or profile.
4. We count totals only.
5. Sponsors get totals and no data about people.
6. Every ad can be reported, without an account.

Two limits follow. "Totals only" means we can't say how many different people saw an ad. And once someone opens a sponsor's link, they are on the sponsor's website, under its own privacy policy.

**Not in this version:** ads before, during or over a video; sound or moving ads; payment in the app; a self-service portal for sponsors; prices or invoices in the admin; targeting by country; revenue sharing with creators.

### Why quiet cards

Cards only, never an ad that interrupts a video.

- A video may hold Quran or a reminder. An interruption there is wrong in itself.
- Apple asks for a clear close button on ads that interrupt, and Google restricts them further. A card in the page avoids both.
- No player changes on seven platforms.

The cost is fewer views per sponsor than an ad before a video would get.

## 2. Where ads appear

### First version: website, Android, iPhone, iPad and Mac together

| Place | Website | Position |
|---|---|---|
| Home | Yes | One card, in its own row after the Shorts row |
| Video page, phone | Yes | One card below the video's details, above the comments |
| Video page, desktop | Yes | One card at the top of the side column, above Related videos |

The apps have the same two places, one below the other as on a phone. At most **one ad per page**. It never sits inside a row of videos, so it can't be mistaken for one. It keeps its place in the layout whether the picture has loaded or not. With no ad to show, the row does not exist: no empty box, no "advertise here".

### Later, in this order

| Surface | Places | Waits for |
|---|---|---|
| Windows, Linux | Home, video page | Microsoft Store answer check |
| Apple TV | Home, one focusable row | Phones first; a code to scan, no link |
| Android TV, Fire TV | Home | The TV app itself (today a placeholder), and Amazon's rule in [§15](#15-open-risks) |
| Samsung TV | Home | Samsung's answer on how it classes our cards |

### Where ads never appear

The owner approved the whole list. The server decides, and the answer when a fact is missing is **no ad**.

| Never on | How the code knows |
|---|---|
| Quran recitation | Category `quran_recitation` |
| Prayer times, Qibla, Quran reader and other worship screens | No placement exists there |
| Made-for-kids videos | `isMadeForKids`, category `islamic_kids` |
| Age-restricted videos | `isAgeRestricted` |
| Any live stream, including live prayers | No placement on live pages |
| News | Category `islamic_news` (all of it: nobody has to judge what is sensitive) |
| Videos with no category yet, held for review, or reported and under review | Missing category or moderation state |
| Shorts, search results, channel pages, playlists, comments | No placement in this version |
| Donation and support pages, sign-in, settings, help | No placement |
| Studio, admin, embeds, scholar sites | No placement |
| Notifications, emails, widgets, extensions | Never, in any version |

One `adsAllowed` value per video is computed on the server from these facts. The page asks for an ad only when it is true. An admin can also turn ads off for a single video or channel. A creator can ask to have none on their channel.

## 3. The card

Built from the existing card, chip, button, sheet and menu of each platform. No new look.

- **Label first.** "Ad" («إعلان») in an outlined chip, then the sponsor's name. The same label is used for our own apps.
- Picture (16:9), headline (up to 60 characters), one optional line (up to 120), and a link that shows the real domain: "Open dalw.example".
- **⋮ menu:** About this ad, Report this ad, Hide this ad.
- **About this ad** says who it is from, who paid (when that is someone else), why it is shown ("Everyone using the website in English sees this ad from January 5 to February 4"), and what is not used: your account, what you watch, or where you are. It opens in the app, as Apple requires.
- **Hide this ad** is remembered on the device only, by creative ID. It is never sent to us.
- **On TV** the card is one focusable row with a code to scan and the address as text. The code holds the sponsor's plain address and nothing about the person or the TV.

**Why "Ad" and not "Sponsored".** The US FTC's guide for native ads lists "Ad" and "Advertisement" among the terms people understand, and warns about "Promoted". "Ad" is also short in both languages. In the admin we still say "sponsor" and "campaign".

### Accessibility and Arabic

- The card is a labelled region: "Ad from Dalw Water Trust". The label is real text, read before the headline.
- Only the link opens the sponsor's page, not the whole card, so a touch while scrolling can't open it. Targets are at least 44 px.
- Text meets WCAG AA in every theme, grows with the system size, and is never part of the picture. Alt text is required in both languages.
- No motion, sound or countdown. Focus never moves to an ad on its own.
- Arabic mirrors the layout, uses Arabic digits where the page does, and keeps the domain left to right.
- A campaign shows in a language only when its texts exist in that language. There is no fallback to the other one.

## 4. Data

All in the **search D1**, next to `featured_pins` (migration 0145), whose shape this follows: windows, language, soft delete, restore.

| Table | Main columns |
|---|---|
| `ad_sponsors` | `id`, `name_en`, `name_ar`, `website`, `kind` (`sponsor`, `own`), `internal_note`, `created_by`, timestamps, `deleted_at` |
| `ad_campaigns` | `id`, `sponsor_id`, `name`, `paid_by_en`, `paid_by_ar` (only when different from the sponsor), `status`, `starts_at`, `ends_at`, `surfaces` (JSON list), `platforms` (JSON list), `languages` (JSON list), `weight` (1 to 3), `approved_revision`, `stopped_at`, `stopped_by`, `stop_reason`, timestamps, `deleted_at` |
| `ad_creatives` | `id`, `campaign_id`, `revision`, `language`, `headline`, `body`, `alt`, `image_key`, `link_url`, `created_at`. Never edited in place: a change is a new revision |
| `ad_daily_totals` | `day`, `creative_id`, `surface`, `platform`, `language`, `shown`, `opened`, `estimated`. Primary key on the first five |
| `ad_exclusions` | `entity_type` (`video`, `channel`), `entity_id`, `reason`, `created_by`, `created_at`: no ads on this video or channel |

- **Status:** `draft` → `pending` → `approved` → `stopped` or `ended`. "Showing" is not stored: it is `approved`, inside its dates, not stopped.
- No contact person, price or contract is stored. Those stay outside, where the agreement is made.
- Dates are set in US Eastern in the admin and stored in UTC.
- Pictures go to R2 through the admin's existing upload path, are re-encoded (which removes metadata), and are served by the existing `/thumb` pipeline from our own domain. The sponsor's server is never contacted by showing an ad.

**Migration numbers must be assigned before any build PR.** Two are needed: one for the search database (latest today is 0196), and one that rebuilds the `reports` table in the reports database to allow the type `ad` ([§7](#7-reports)).

## 5. Choosing an ad

One small document per surface, platform and language, the same for everyone:

`GET /api/ads?surface=home&platform=web&lang=en` → up to 10 live creatives with weights and end times.

The page or app picks one at random by weight, skipping any hidden on that device and any past its end time. The choice happens on the device, so the server never learns who got which ad.

- **Rotation:** weight 1, 2 or 3 ("normal", "more often", "most often"). With one live campaign, it shows every time.
- **Frequency:** one per page. We do **not** cap per person, because that needs an identifier or a stored history.
- **Context only:** surface, platform, language. Topic can follow later from the video's category, still about the page and not the person.

**Country** is left out of the first version. Cloudflare already gives a request's country, so no new data is needed. It would need one copy of the document per country in the cache, a line in the privacy policy, and "your country" added to About this ad. Add it only when a sponsor can serve one country alone.

**Paying members** see no ads (owner). The app already knows its own plan, so it simply does not ask. The plan is never sent with an ad request or count.

## 6. Approval, off switch and history

**Approval** uses the existing workflow engine ([AUN-WORKFLOWS](AUN-WORKFLOWS-approval-workflows.md)). A new action type `ads.campaign.approve`, in the Platform domain, with a floor the rules page can't lower:

- at least one approver, and never the person who proposed it;
- the approver sees the exact card in both languages, the link, the sponsor, who paid, places and dates, and ticks four checks: the sponsor is real, nothing refused, true and fit for a 13-year-old, the link opens what it promises;
- any change to text, picture, link, sponsor, places or dates makes a new revision and needs a new approval. The approved revision keeps running until then;
- a request expires after 7 days, like the others.

This approves what is shown, not money. Payment happens outside, so the finance list does not apply.

**Permissions:** `ads:read` (see campaigns and results) and `ads:manage` (create, edit, stop, propose, approve another person's), given to admins and super admins through `apps/admin-api/src/lib/roles.ts`.

**Two ways to stop.** Neither needs approval, because stopping must be quick:

| Switch | Effect |
|---|---|
| **Show ads** (all ads) | A feature switch `ads`, off by default, with a platform choice |
| **Stop** (one campaign) | Sets `stopped_at`; a reason is required. Starting again needs approval |

Both take effect **within about a minute**: servers keep switches for 30 seconds, and the document is cached for 30 seconds under a key that includes the switch state, as video categories do today. A page that is already open keeps its card until it is reloaded or the person moves on. We say this in the admin rather than have every open page ask again each minute.

**History.** Every create, edit, proposal, approval, refusal, stop, start, delete, restore and report download goes to the audit log with who, when, before and after. It shows in a History tab and on the Audit page. Entries can't be edited or deleted.

## 7. Reports

"Report this ad" opens the existing report sheet. It works without an account, through the guest report path with its limits and bot check.

- **Reasons:** not modest or not suitable for teenagers; against Islamic teachings; misleading or a scam; the link is broken or unsafe; something else (a note).
- A report lands in the existing moderation queue as type `ad`, with the creative revision, surface and language.
- Possible outcomes: no action, campaign stopped, sponsor refused.
- **Five open reports on one revision alert the admins but stop nothing on their own.** An automatic stop would let anyone take a sponsor down.
- The sponsor sees the number of reports and never who reported or what they wrote.

The `reports` table has a fixed list of types in a CHECK, so adding `ad` means rebuilding the table, as migrations 0051 and 0053 did.

## 8. Counting, honestly

| Word | What counts |
|---|---|
| **Shown** | At least half of the card was visible for one second in an active tab or app. Once per page opening |
| **Opened** | Someone pressed the sponsor's link. At most once per page opening |

- **How it travels.** A small cookieless message holding creative ID, surface, platform, language and `shown` or `opened`. It follows the pattern of our page-speed messages (`/api/rum`): no cookie, account, IP address or user agent is stored, and the answer is always 204.
- **The link is direct.** Opening goes straight to the sponsor's address while the message is sent beside it. There is no redirect through us, so no open redirect and no delay.
- **Bots.** Known automated browsers are dropped, an unknown or finished creative is dropped, and the edge limits how many messages one address can send. The address is used for that moment only and never stored.
- **What we can't promise.** Someone determined can still send false messages, ad blockers hide some real views, and a refresh counts again. The report says so.
- **Different people:** never counted and never estimated.
- **TV:** scans of the code can't be counted. The report says "not measured", not zero.

**Storage.** Each message is one point in Workers Analytics Engine: nothing is written to a database per view. A nightly job reads the finished day and writes one row per creative, surface, platform and language into `ad_daily_totals`. It rewrites the last three days, so running it twice changes nothing. Analytics Engine keeps three months and the daily rows stay. Today's numbers in the admin are read live and marked "so far".

At high volume Analytics Engine samples and scales the numbers back up. A day where that happened is marked **estimated** in the admin and in the report.

**Sell by period, not by view.** These numbers are good for telling a sponsor how it went. They are not made for billing per view or click. If a contract ever needs that, move the counts to the [analytics lake](AUN-ANALYTICS-LAKE-analytics-lake.md), which counts each event exactly once and costs more per event.

**Sponsor report.** The admin downloads a CSV or a one-page printable report in English or Arabic: campaign, dates, shown and opened per day, by place, language and platform, number of reports, and the "what counts" notes above. Rows under 10 openings are shown as "fewer than 10". The admin sends it; sponsors have no login.

## 9. Link safety

- `https` only; no user name or password in the address, no IP addresses, no link shorteners, no app or file downloads except our own store pages.
- On save and again each day while live, the server follows the link. It refuses private network addresses, allows at most three redirects, and requires the final page to stay on the sponsor's own domain.
- A link that fails twice in a row, or moves to another domain, **stops the campaign** and alerts the admins. Unlike reports, strangers can't trigger this.
- The card shows the domain that will open. The website uses `rel="sponsored noopener noreferrer"` in a new tab; apps use the system browser.
- No tracking parameters with anything about the person. A fixed campaign tag such as `?from=alummahnow` is allowed.
- The check can't see everything a sponsor changes on its page. The daily check, reports and the quick stop cover that.

## 10. What we refuse

The owner approved this list. It is shown in the admin as "What we refuse" and checked at every approval.

**Refused:** interest-based loans, cards, banking or insurance; gambling, betting, lotteries; alcohol, tobacco, vapes, drugs; pork and food that is not halal; music, concerts, films and series; immodest images or clothing; dating; fortune-telling, magic, amulets; weapons; trading, crypto and get-rich offers; medical claims and weight loss; politics, parties, elections; content that attacks Muslims, a scholar, a people or another group; anything aimed at children under 13; anything misleading.

**Extra proof first:** charities (registration and how the money is used), halal investment (named scholars and licence), Hajj and Umrah travel (licence), schools and courses (who teaches).

**Pictures:** women in good hijab, younger women in niqab; women smile rather than laugh; no close-ups made to attract. Prefer objects and places. No real person without written permission. No generated picture shown as real work.

**Words:** plain and true. No "hurry", no pressure, no guilt, no promise of reward from Allah for paying, no countdown. Every ad must suit a 13-year-old.

**Who decides:** one admin prepares and another approves. When they disagree, or when it is not on the list, the owner decides and the list is updated.

## 11. Speed, cost and offline

**Speed.** The card loads after the page's own content and reserves its space, so it does not move the page. If the ad document fails, there is simply no card.

**Cost, calculated** from Cloudflare's list prices read on 2027-01-01 ([Workers](https://developers.cloudflare.com/workers/platform/pricing/), [Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/pricing/), [D1](https://developers.cloudflare.com/d1/platform/pricing/), [R2](https://developers.cloudflare.com/r2/pricing/)). Not measured. Assumes, per page with a card: one request for the document, one for the count, 1 ms of CPU each, one Analytics Engine point.

| Pages with an ad, per month | Requests ($0.30/M) | CPU ($0.02/M ms) | Analytics Engine ($0.25/M) | Total |
|---|---|---|---|---|
| 1 million | $0.60 | $0.04 | $0.25 | **about $0.90** |
| 10 million | $6.00 | $0.40 | $2.50 | **about $9** |
| 100 million | $60.00 | $4.00 | $25.00 | **about $89** |

- This ignores the monthly free amounts, which other traffic may already use. Cloudflare says it does not bill Analytics Engine yet.
- Caching the document on the device for 30 seconds makes the real number of requests lower.
- D1: with 10 campaigns, 2 languages, 2 places and 6 platforms, at most 240 rows a day, about 7,200 a month. The plan includes 50 million. Reads are index ranges behind the 30-second cache.
- Pictures: a few hundred kilobytes in R2 and no charge for traffic out. Under a cent a month.
- People's time to find sponsors, check and approve is the real cost, and is not included.

**Offline and old versions.** Apps use an ad document only while it is fresh (five minutes at most), and never show an ad offline or on downloaded videos. Old app versions never ask, so they show nothing. An app that meets a field it does not know ignores that creative.

## 12. Store and law

Read on 2027-01-01. Re-read before the first app release with ads.

| Source | What it asks | How we meet it |
|---|---|---|
| [Google Play: ads](https://support.google.com/googleplay/android-developer/answer/9857753), [app content](https://support.google.com/googleplay/android-developer/answer/9859455) | Declare "contains ads" for any banner, card or native ad, our own apps included. The listing shows "Contains ads". A wrong answer can suspend the app | Change the answer in the same release that first can show an ad |
| [Apple 2.5.18, 4.5.4](https://developer.apple.com/app-store/review/guidelines/) | Ads only in the main app, fit for the age rating, with the targeting information shown in the app and a way to report. No promotional notifications without opt-in | No placement elsewhere; About this ad; Report this ad |
| [Apple age ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions) | "Advertising" covers native ads | Becomes Yes in that release |
| [Microsoft Store policies 7.20](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies) | 10.10.4: ads clearly distinguishable from other content. Ads may not be the main purpose | Label and own row. We found no "contains ads" declaration |
| [Amazon ads](https://developer.amazon.com/docs/policy-center/amazon-appstore-advertising), [monetization](https://developer.amazon.com/docs/policy-center/monetization.html) | Ads follow the content rules; none that disrupt, mislead or look like system notices | Quiet card. See the open Fire TV question in [§15](#15-open-risks) |
| [Samsung TV](https://developer.samsung.com/tv-seller-office/guides/applications/entering-application-information.html) | Declare in-app ads when connected to an advertising platform | **Unclear** for our own server's cards: ask Samsung first |
| US FTC, native advertising guide (`ftc.gov/business-guidance/resources/native-advertising-guide-businesses`) | Clear label near the headline, in words people understand | "Ad" and the name, before the headline. **We read a summary of the page, not every line** |
| EU [Digital Services Act, Art. 26](https://www.eu-digital-services-act.com/Digital_Services_Act_Article_26.html) | Say it is an ad, for whom, who paid if different, and the main reasons it is shown; no profiling on sensitive data, none of minors | Card and About this ad. Small companies are exempt from this section; we do it anyway. **Read on a copy of the law, not the official journal** |
| EU Regulation 2024/900 on political ads | Heavy duties since October 10, 2025 | We refuse political ads |

**Not verified:** the UK's ad rules (the page did not load), and national rules in Muslim-majority countries on advertising by charities, financial services and medicine. This is not legal advice.

**What changes in the first app release that can show an ad,** together and not before:

- Android: `docs/RELEASE.md` ("Ads: no"), `store/play/content-rating.md`, the "contains ads" answer, Data safety re-read.
- Apple: `store/apple/age-rating.md` and `.json`, App Privacy re-read.
- Microsoft: `store/microsoft/age-rating.md`, `privacy.md`.
- This wiki: [store compliance](../guides/store-compliance.md) (which says there are no ads) and the Advertising row of [Epic 20](E20-system-parental-controls.md).

Studio shows no ads, so its answers do not change. The website must also hide ads when it is opened inside one of our apps, or that app would contain ads before its answers say so.

## 13. Tests

- **Server:** which videos allow ads (each exclusion, and every missing fact means no ad); dates at both ends and across daylight saving; switch and stop inside 60 seconds; no unapproved or older revision is ever served; nobody approves their own.
- **Counting:** half visible for a second; once per page opening; bots and unknown creatives dropped; the nightly job run twice gives the same rows; a sampled day is marked. A test fails if a message ever holds a field outside its list.
- **Links:** private addresses, redirects, another domain, `javascript:` addresses, two failures in a row.
- **Web and apps:** keyboard and screen reader, 200% text, Arabic, all themes, no layout movement, no card when blocked or offline, hide stays on the device.
- **Never-list:** one end-to-end test per page type asserts that no ad exists there.
- **Before production:** one QA day with a known number of views from a script, compared with the report.

## 14. Build plan

Small PRs, in order. Everything stays behind the `ads` switch, off, until the last step of its stage.

**Stage A: website** (AlUmmahNow)

| PR | What |
|---|---|
| A1 | shared-types: campaign and creative schemas, `adsAllowed`, switch `ads`, permissions, action type, labels in English and Arabic |
| A2 | Search database migration and admin-api: sponsors, campaigns, revisions, pictures, link check, audit. **Needs a migration number** |
| A3 | Approval through the workflow engine, stop and start |
| A4 | admin-web: list, create with preview, approve, history, What we refuse |
| A5 | api-videos: `GET /api/ads`, caching, `adsAllowed` on videos |
| A6 | web: card, About, Hide, Home and video page; hidden inside our apps |
| A7 | Reports: type `ad`, sheet, moderation queue. **Needs a migration number** |
| A8 | Counting, nightly totals, results page, sponsor report; daily link check and alerts |
| A9 | Help pages, end-to-end tests. QA on with our own app's card, then one invented sponsor for a week |

A7 comes before any ad is shown to the public: an ad that can't be reported breaks promise 6.

**Stage B: phones, tablets, Mac** — B1 AlUmmahNowAndroid: card, sheets, counts on Home and the video page. B2 AlUmmahNowApple: the same. B3: store answers, in the same release as B1 and B2. The owner wants the website and the phone apps to start together: stage A goes to production switched off, and the switch is turned on for the public only when the apps with the card and the new store answers are out.

**Stage C: Windows and Linux** — C1 AlUmmahNowDesktop.

**Stage D: TV** — D1 Apple TV. D2 Android TV, Fire TV and Samsung after their open questions are answered.

**Rollout of each stage:** QA on → our own app's card in production → first sponsor → look at counts, reports and page speed after a week. Policies and terms must be live before the first public ad.

## 15. Open risks

| Risk | What we do |
|---|---|
| **Fire TV.** A search result says Amazon requires ad-supported Fire TV apps above a usage threshold to use its own ad service. We have not confirmed it. It would break "no ad networks" | No ads on Fire TV until read in Amazon's terms and confirmed |
| **Samsung** may class our cards as in-app ads, or not | Ask the Seller Office before TV ads |
| **Counts not readable.** The admin's Cloudflare token was refused for Analytics Engine on QA earlier | Check the "Account Analytics: Read" right before A8 |
| **Wrong category on a video** puts an ad by a recitation | No category means no ad; report reason; per-video off. A wrong category can still slip through |
| **A creator objects** to an ad by their video | Off per channel on request; terms say ads may appear and that the creator does not endorse them |
| **Sponsor changes its page** after approval | Daily check, reports, stop |
| **Only one admin available** means nothing can be approved | Name at least two people before A4 |
| **Trust.** Some people will dislike any ad | One per page, never in worship, easy to hide; compare complaints after the first month |

## 16. What the owner decided

Answered on the Lawh page `direct-ads`, 2027-01-01.

| Question | Answer |
|---|---|
| Where may ads appear? | Home and video pages. A creator can ask to have none on their channel |
| Where do ads never appear? | The whole list in [§2](#where-ads-never-appear) |
| How many per page? | One |
| What do we refuse, and who approves? | The list in [§10](#10-what-we-refuse). A second admin approves each ad; the owner decides only what is unclear |
| Apps at the same time as the website? | **Yes, together.** The start is later, and Google Play shows "Contains ads" from that release |
| Do paying members see ads? | No |
