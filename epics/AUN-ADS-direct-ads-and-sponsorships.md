[← Epics](README.md) · [Decisions](decisions.md) · [Home](../README.md)

# Direct ads

| | |
|---|---|
| **ID** | `AUN-ADS` |
| **Owning repos** | [AlUmmahNow](../repos/AlUmmahNow.md) first (admin-web, admin-api, api-videos, web, shared-types); then AlUmmahNowAndroid, AlUmmahNowApple, AlUmmahNowDesktop |
| **Status** | **planned**. The owner answered every question on 2027-01-01 ([§16](#16-what-the-owner-decided)). Made much simpler by the owner on 2027-01-02. Website, API and admin are built, behind the switch `ads`, off |
| **Last updated** | 2027-01-02 |
| **Origin** | Owner request 2027-01-01: "we will work on ads, ads from admin, mainly sponsorships, not Google ads nor other services, direct managed ads by us"; "We don't need advertising sdks". 2027-01-02: simple ad management, an ad is media, link, position, schedule and priority |
| **Contract** | `docs/features/ads.md` in AlUmmahNow: the API, the card and counting, for the website and the apps |
| **Replaces** | Story 24.3 "Ethical sponsorship slots" of [Epic 24](E24-creator-support-premium.md); for this feature, the "none at launch" of [D4](decisions.md#d4-monetisation) |

The source wins when this page and the source disagree.

## 1. What we build

Our own team places quiet cards from the admin. **An ad is five things:** its media (a picture or a short video), a link, a position, a schedule and a priority. Saving it turns it on. Any advertiser may have one.

**Promises this design keeps.** The privacy policy and terms state them:

1. Our own team places every ad. There is no ad network, advertising SDK or advertising ID.
2. Every ad says "Ad" and names whose page it opens.
3. An ad is never chosen from a person's activity or profile.
4. We count totals only.
5. Advertisers get no data about people.
6. Every ad can be reported, without an account.

Two limits follow. "Totals only" means we can't say how many different people saw an ad. And once someone opens an ad's link, they are on the advertiser's website, under its own privacy policy.

**Not in this version:** ads before, during or over a video; ads with sound; anything about money, contracts or people to contact in the admin; a portal for advertisers; targeting by country; revenue sharing with creators.

### Why quiet cards

Cards only, never an ad that interrupts a video.

- A video may hold Quran or a reminder. An interruption there is wrong in itself.
- Apple asks for a clear close button on ads that interrupt, and Google restricts them further. A card in the page avoids both.
- No player changes on seven platforms.

The cost is fewer views than an ad before a video would get.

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

One `adsAllowed` value per video is computed on the server from these facts. The page asks for an ad only when it is true. An admin can also turn ads off for one video or channel, with the switch on that video's or channel's own admin page. A creator can ask to have none on their channel.

## 3. The card

Built from the existing card, chip, button, sheet and menu of each platform. No new look.

- **Label first.** "Ad" («إعلان») in an outlined chip, then one name: the domain the link opens, or the app's name when the link is an app's page in a store. Then the media (16:9). Nothing else.
- **The name is made by the server from the link.** Nobody types a headline, a text or alt text.
- **A video** has no sound and plays once, while at least half of it is visible. Reduced motion or a data saver keeps the still picture. The apps show the still.
- **⋮ menu:** About this ad, Report this ad, Hide this ad.
- **About this ad** says who it is from (the name, nothing more), that everyone sees the same ads, and what is not used: your account, what you watch, or where you are. It opens in the app, as Apple requires.
- **Hide this ad** is remembered on the device only. It is never sent to us.
- **On TV** (later) the card is one focusable row with a code to scan and the address as text. The code holds the plain address and nothing about the person or the TV.

**Why "Ad".** The US FTC's guide for native ads lists "Ad" and "Advertisement" among the terms people understand, and warns about "Promoted". "Ad" is also short in both languages.

### Accessibility and Arabic

- The card is a labelled region: "Ad from dalw.example". The label is real text, read before the name.
- The card is one link. Targets are at least 44 px.
- Text meets WCAG AA in every theme, grows with the system size, and the end of a domain is never cut off.
- No sound or countdown. Focus never moves to an ad on its own.
- Arabic mirrors the layout and keeps the domain left to right. Both languages get the same ads.

## 4. Data

In the **search D1**:

| Table | What |
|---|---|
| `ads` (migration 0207) | One row per ad: name, link, picture and video keys, places, first and last moment, priority, on or off |
| `ad_daily_totals` | One row per ad and day: shown, opened |
| `ad_exclusions` | No ads beside this video or on this channel |

- Nothing about a contact person, a price or a contract is stored.
- Days are chosen in US Eastern and stored in UTC.
- **A picture** is cut to its 16:9 middle. **A video** is an MP4 of at most 15 seconds and 5 MB. Both lose their metadata and are served from our own domain. Showing an ad never contacts the advertiser's server.

## 5. Choosing an ad

One small document per place, the same for everyone: `GET /api/ads?surface=home&platform=web&lang=en` gives the ads that are on, at most 10.

The page or app picks one: those with the **highest priority** first, and equal ones take turns at random. It skips any hidden on that device and any outside its days. The choice happens on the device, so the server never learns who got which ad.

- **Frequency:** one per page. We do **not** cap per person, because that needs an identifier or a stored history.
- **Country** is left out. It would need a line in the privacy policy and in About this ad.
- **Paying members** see no ads (owner). The app already knows its own plan, so it simply does not ask. The plan is never sent with an ad request or count.

## 6. The admin: one page

**Ads** has the switch for all ads, the list, and one form. No tabs.

- **The form:** Media, Link, Position (Home, the video page or both), Schedule (a first and a last day, each optional) and Priority (High, Normal, Low). **Save turns the ad on.**
- **The list:** media, link, position, schedule, priority, an On/Off switch, how often it was shown and opened, Edit, Delete.
- **When saving is refused,** one plain sentence says why, and nothing typed is lost.
- **Nobody else approves.** Who may manage ads (`ads:manage`: admins and super admins) decides.

| Switch | Effect |
|---|---|
| **Show ads** (all ads) | The feature switch `ads`, off by default |
| **On/Off** (one ad) | At once, both ways |
| **No ads** on a video's or a channel's own admin page | No ad beside that video, or beside that channel's videos |

Turning off takes effect **within about a minute**: servers keep switches for 30 seconds, and the document is cached for 30 seconds. A page that is already open keeps its card until it is reloaded or the person moves on.

**History** is the normal audit log: who, when, before and after.

## 7. Reports

"Report this ad" opens the existing report sheet. It works without an account, with the limits and the bot check of every guest report, and is always sent without the account.

- **Reasons:** not modest or not suitable for teenagers; against Islamic teachings; misleading or a scam; the link is broken or unsafe; something else (a note).
- A report lands in the normal Reports queue as type `ad`.
- Possible outcomes: no action, or the ad is turned off.
- **Who made the ad does not decide its reports:** who added it, or changed its picture, video or link since. They can turn the ad off on the Ads page. A super admin may decide, and the audit log says it was their own.
- **Reports never turn an ad off on their own,** or anyone could take an ad down.
- The advertiser never learns who reported or what they wrote.

The `reports` table has a fixed list of types in a CHECK, so adding `ad` means rebuilding the table, as migrations 0051 and 0053 did.

## 8. Counting, honestly

| Word | What counts |
|---|---|
| **Shown** | At least half of the card was visible for one second in an active tab or app. Once per page opening |
| **Opened** | Someone pressed the ad's link. At most once per page opening |

- **How it travels.** A small cookieless message holding the ad's ID, surface, platform, language and `shown` or `opened`. It follows the pattern of our page-speed messages (`/api/rum`): no cookie, account, IP address or user agent is stored, and the answer is always 204.
- **The link is direct.** Opening goes straight to the advertiser's address while the message is sent beside it. There is no redirect through us, so no open redirect and no delay.
- **Bots.** Known automated browsers are dropped, an unknown or finished ad is dropped, and the edge limits how many messages one address can send. The address is used for that moment only and never stored.
- **What we can't promise.** Someone determined can still send false messages, ad blockers hide some real views, and a refresh counts again. The numbers are "about".
- **Different people:** never counted and never estimated.
- **TV:** scans of the code can't be counted.

**Storage.** Each message is one point in Workers Analytics Engine, kept three months: nothing is written to a database per view. A nightly job adds the finished days to `ad_daily_totals`; running it twice changes nothing. The list in the admin shows the total since the ad was made, with today read live.

**Good enough to see how an ad does, not to bill by.** An exact count would have to come from the [analytics lake](AUN-ANALYTICS-LAKE-analytics-lake.md), which counts each event exactly once and costs more per event.

## 9. Link safety

- Any public `https` page. No user name or password in the address, no backslashes or control characters, no IP addresses, no link shorteners, no downloads.
- **In an app store, only the page of one app,** in the store's own exact form (Google Play, the App Store, the Microsoft Store). No search, list or developer page.
- On save, and each day while the ad shows, the server follows the link. It refuses private network addresses, allows at most three redirects, and the final page must be on the same site; a store link must end on the same app's page.
- **A link that leads to another site turns the ad off at the first daily check.** A page that does not open turns it off after two days in a row. The Errors page gets one item. Strangers can't trigger this.
- The card names the domain that will open. The website opens it in a new tab with `rel="sponsored noopener noreferrer"`; apps use the system browser. Nothing is added to the address.
- The check can't see everything an advertiser changes on its page. Reports and the quick off switch cover that.

## 10. What we refuse

The owner approved this list. Whoever saves an ad keeps to it.

**Refused:** interest-based loans, cards, banking or insurance; gambling, betting, lotteries; alcohol, tobacco, vapes, drugs; pork and food that is not halal; music, concerts, films and series; immodest images or clothing; dating; fortune-telling, magic, amulets; weapons; trading, crypto and get-rich offers; medical claims and weight loss; politics, parties, elections; content that attacks Muslims, a scholar, a people or another group; anything aimed at children under 13; anything misleading.

**Extra proof first:** charities (registration and how the money is used), halal investment (named scholars and licence), Hajj and Umrah travel (licence), schools and courses (who teaches).

**Pictures:** women in good hijab, younger women in niqab; women smile rather than laugh; no close-ups made to attract. Prefer objects and places. No real person without written permission. No generated picture shown as real work.

**Words:** plain and true. No "hurry", no pressure, no guilt, no promise of reward from Allah for giving money, no countdown. Every ad must suit a 13-year-old.

**Who decides:** the admin who saves the ad. When something is not on the list, the owner decides and the list is updated.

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
- D1: one small row per ad and day. The plan includes 50 million a month. Reads are behind the 30-second cache.
- Media: at most about 5 MB for each ad in R2 and no charge for traffic out. Cents a month.

**Offline and old versions.** Apps use an ad document only while it is fresh (five minutes at most), and never show an ad offline or on downloaded videos. Old app versions never ask, so they show nothing. An app that meets a field it does not know leaves that ad out.

## 12. Store and law

Read on 2027-01-01. Re-read before the first app release with ads.

| Source | What it asks | How we meet it |
|---|---|---|
| [Google Play: ads](https://support.google.com/googleplay/android-developer/answer/9857753), [app content](https://support.google.com/googleplay/android-developer/answer/9859455) | Declare "contains ads" for any banner, card or native ad, whoever it is for. The listing shows "Contains ads". A wrong answer can suspend the app | Change the answer in the same release that first can show an ad |
| [Apple 2.5.18, 4.5.4](https://developer.apple.com/app-store/review/guidelines/) | Ads only in the main app, fit for the age rating, with the targeting information shown in the app and a way to report. No promotional notifications without opt-in | No placement elsewhere; About this ad; Report this ad |
| [Apple age ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions) | "Advertising" covers native ads | Becomes Yes in that release |
| [Microsoft Store policies 7.20](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies) | 10.10.4: ads clearly distinguishable from other content. Ads may not be the main purpose | Label and own row. We found no "contains ads" declaration |
| [Amazon ads](https://developer.amazon.com/docs/policy-center/amazon-appstore-advertising), [monetization](https://developer.amazon.com/docs/policy-center/monetization.html) | Ads follow the content rules; none that disrupt, mislead or look like system notices | Quiet card. See the open Fire TV question in [§15](#15-open-risks) |
| [Samsung TV](https://developer.samsung.com/tv-seller-office/guides/applications/entering-application-information.html) | Declare in-app ads when connected to an advertising platform | **Unclear** for our own server's cards: ask Samsung first |
| US FTC, native advertising guide (`ftc.gov/business-guidance/resources/native-advertising-guide-businesses`) | Clear label near the headline, in words people understand | "Ad" and the name, before the headline. **We read a summary of the page, not every line** |
| EU [Digital Services Act, Art. 26](https://www.eu-digital-services-act.com/Digital_Services_Act_Article_26.html) | Say it is an ad, for whom, who paid if different, and the main reasons it is shown; no profiling on sensitive data, none of minors | The card and About this ad say it is an ad, whose it is, and that everyone sees the same ads. Small companies are exempt from this section. **Read on a copy of the law, not the official journal** |
| EU Regulation 2024/900 on political ads | Heavy duties since October 10, 2025 | We refuse political ads |

**Not verified:** the UK's ad rules (the page did not load), and national rules in Muslim-majority countries on advertising by charities, financial services and medicine. This is not legal advice.

**What changes in the first app release that can show an ad,** together and not before:

- Android: `docs/RELEASE.md` ("Ads: no"), `store/play/content-rating.md`, the "contains ads" answer, Data safety re-read.
- Apple: `store/apple/age-rating.md` and `.json`, App Privacy re-read.
- Microsoft: `store/microsoft/age-rating.md`, `privacy.md`.
- This wiki: [store compliance](../guides/store-compliance.md) (which says there are no ads) and the Advertising row of [Epic 20](E20-system-parental-controls.md).

Studio shows no ads, so its answers do not change. The website must also hide ads when it is opened inside one of our apps, or that app would contain ads before its answers say so.

## 13. Tests

- **Server:** which videos allow ads (each exclusion, and every missing fact means no ad); days at both ends and across daylight saving; switch and Off inside 60 seconds.
- **Counting:** half visible for a second; once per page opening; bots and unknown ads dropped; the nightly job run twice gives the same rows. A test fails if a message ever holds a field outside its list.
- **Links and files:** private addresses, redirects, another domain (off at once), a page that does not open two days in a row; a file that is not what it says, too long or too large.
- **Web and apps:** keyboard and screen reader, 200% text, Arabic, all themes, no layout movement, no card when blocked or offline, hide stays on the device.
- **End to end:** an admin makes an ad, it shows on Home and on a video page, it is turned off and is gone.
- **Before production:** the short run in AlUmmahNow `docs/testing/ADS-QA-RUN.md`, with a known number of views.

## 14. Build plan

Small PRs, in order. Everything stays behind the `ads` switch, off, until the last step of its stage.

**Stage A: website, API and admin** (AlUmmahNow) — built on 2027-01-01, made simple on 2027-01-02.

**Stage B: phones, tablets, Mac** — B1 AlUmmahNowAndroid: card, sheets, counts on Home and the video page. B2 AlUmmahNowApple: the same. B3: store answers, in the same release as B1 and B2. The owner wants the website and the phone apps to start together: stage A goes to production switched off, and the switch is turned on for the public only when the apps with the card and the new store answers are out. Android's first version with the card (2027.01.02) draws an older form of it and does not count: the server gives it no ads.

**Stage C: Windows and Linux** — C1 AlUmmahNowDesktop.

**Stage D: TV** — D1 Apple TV. D2 Android TV, Fire TV and Samsung after their open questions are answered.

**Rollout of each stage:** QA on → production with the first ad → look at counts, reports and page speed after a week. Policies and terms must be live before the first public ad.

## 15. Open risks

| Risk | What we do |
|---|---|
| **Fire TV.** A search result says Amazon requires ad-supported Fire TV apps above a usage threshold to use its own ad service. We have not confirmed it. It would break "no ad networks" | No ads on Fire TV until read in Amazon's terms and confirmed |
| **Samsung** may class our cards as in-app ads, or not | Ask the Seller Office before TV ads |
| **Counts not readable.** The admin's Cloudflare token needs the right "Account Analytics: Read" | The Errors page says so, and the list shows what is stored |
| **Wrong category on a video** puts an ad by a recitation | No category means no ad; report reason; per-video off. A wrong category can still slip through |
| **A creator objects** to an ad by their video | Off per channel on request; terms say ads may appear and that the creator does not endorse them |
| **An advertiser changes its page** later | Daily check, reports, the Off switch |
| **A mistake goes live at once,** because nobody else approves | The form shows the card before saving; Off works within about a minute |
| **Trust.** Some people will dislike any ad | One per page, never in worship, easy to hide; compare complaints after the first month |

## 16. What the owner decided

On 2027-01-01, and on 2027-01-02 where it says so.

| Question | Answer |
|---|---|
| Where may ads appear? | Home and video pages. A creator can ask to have none on their channel |
| Where do ads never appear? | The whole list in [§2](#where-ads-never-appear) |
| How many per page? | One |
| What do we refuse? | The list in [§10](#10-what-we-refuse). The owner decides only what is unclear |
| How are ads managed? (2027-01-02) | One simple page. An ad is media, link, position, schedule and priority; nothing more. Saving turns it on, and no second admin approves |
| Whose ads? (2027-01-02) | Any advertiser's. An ad says whose it is and nothing else about it |
| Apps at the same time as the website? | **Yes, together.** The start is later, and Google Play shows "Contains ads" from that release |
| Do paying members see ads? | No |
