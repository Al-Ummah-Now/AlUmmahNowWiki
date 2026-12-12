---
id: discovery.page
kind: page
area: content
route: /discovery
roles: [moderator, admin, super_admin]
title: Discovery
summary: "Check what viewers see on Home and Explore, why a video appears and how pins, channel promotions and exclusions change the lists."
tips:
  discovery.pins: { anchor: video-pins, kind: card, text: "Choose a video for the top of Home or Explore, or pin it to a position in a list." }
  discovery.pin: { anchor: video-pins, kind: card, text: "Shows where this video is pinned and which other pins compete for its place. The newest wins unless an admin chooses a winner." }
  discovery.pin.status: { anchor: pin-status, kind: badge, text: "Shows who sees this pin now, whether an update is in progress, or why the pin is off." }
  discovery.featured: { anchor: featured-video, kind: card, text: "Choose how the featured video is picked for Home or Explore and check what viewers see there." }
  discovery.featured.preview: { anchor: showing-now, kind: card, text: "Shows the featured video for a guest or a sample signed-in viewer (with no subscriptions or watch history) in this site language on the selected page." }
  discovery.featured.source: { anchor: showing-now, kind: badge, text: "Pinned marks a matching pin. Automatic marks the site's pick. Newest video is the fallback when neither is available." }
  discovery.status: { anchor: list-ranking, kind: card, text: "Check when ranking last ran, how many videos qualified and what each list shows. Rank now requests a new run." }
  discovery.rank.rail: { anchor: ranked-lists, kind: card, text: "Shows what one ranked list contains, including how many videos have viewer activity when that count is available." }
  discovery.rank.fallback: { anchor: ranked-lists, kind: badge, text: "Names the list viewers see while there is too little viewing activity for the requested ranking." }
  discovery.home: { anchor: home-rows, kind: card, text: "Move Home rows up or down and choose which to show. Keep at least one row enabled." }
  discovery.home.visibility: { anchor: home-rows, kind: badge, text: "Shown enables the row on Home when it has enough videos. Hidden turns it off." }
  discovery.channels: { anchor: channels, kind: card, text: "Promote a channel to place its best video in a list slot and raise the channel's ranking across lists." }
  discovery.pin-row: { anchor: channels, kind: card, text: "Shows the promoted channel's position in this list, its schedule and any note left by an admin." }
  discovery.channel.state: { anchor: channels, kind: badge, text: "Active means the promotion is in its time window. Scheduled starts later. Ended has passed its end time." }
  discovery.exclusions: { anchor: excluded-content, kind: card, text: "Keep a video or channel out of discovery lists. Viewers can still find it through search, channel pages and direct links." }
  discovery.exclusion-row: { anchor: excluded-content, kind: card, text: "Shows when this video or channel was excluded and any reason given. Allow again makes it eligible for the lists." }
  discovery.preview: { anchor: list-preview, kind: card, text: "Choose a list and preview its first videos for everyone, one site language or one category." }
  discovery.preview.item: { anchor: preview-items, kind: card, text: "Shows one video in the selected list with its channel, position and reason for inclusion." }
  discovery.preview.position: { anchor: preview-items, kind: badge, text: "The number on the thumbnail is the video's position in this preview. Position 1 is first." }
  discovery.preview.reason: { anchor: preview-items, kind: badge, text: "Explains why the video appears, such as a pin, recent viewing activity or freshness. Pinned uses the accent color." }
  discovery.history: { anchor: recent-changes, kind: card, text: "Shows recent changes to pins, exclusions, Home rows and featured videos, with who made each change and when." }
screenshots:
  - { id: discovery-pins, route: /discovery, anchor: video-pins, focus: discovery.pins, caption: "Video pins on the Discovery page" }
---

Open [Discovery](admin:/discovery) to check what viewers see and adjust the lists. Moderators can read the page and preview a list. Admins and super admins can change it.

## Pins {#video-pins}

Choose a video and a place. For the top of Home or Explore, you can limit a pin to a viewer group and site language. For a list, choose a slot. If two pins compete, their entries show which one wins and why. You can edit a pin, remove it or choose the competing pin you want to show.

### Pin status {#pin-status}

Read the status beside the video to see whether all or some of its intended viewers see it. A scheduled pin shows its start time. For a pin that should be live, check whether the page is updating or another pin has taken its place. If the status could not be read, refresh the page.

## Featured video {#featured-video}

Select **Home** or **Explore** to change how that page picks its featured video. Matching live pins take precedence in both **Automatic** and **Manual** mode. Viewers without a matching pin see the automatic pick, which rotates every six hours, or the newest video if there is no automatic pick. Use **Never feature automatically** to keep a video out of automatic picks while keeping it available for a manual pin.

### Showing now {#showing-now}

Compare guests and a sample signed-in viewer in English and Arabic. Each card names the video and channel for that audience. The signed-in preview represents a sample viewer with no subscriptions or watch history, so a subscriber-only pin can be live for real viewers while the preview shows a different video. The source badge highlights a pin in the accent color. When no pin matches, check whether the site used its automatic pick or fell back to the newest video.

## Ranking {#list-ranking}

Discovery ranks lists every hour. Check the time and counts from the last run. Admins and super admins can select **Rank now** to request an update. If a run is already queued or running, wait for it to finish.

### Ranked lists {#ranked-lists}

Each list has a card. If Trending has too little viewing activity, its badge can say **New this week**. That is the list viewers currently see. Ranking switches back when there is enough activity.

## Home page rails {#home-rows}

Move a row up or down to change its order on Home. Use **Hide** or **Show** to change its visibility. Keep at least one row shown. A shown row appears once it has enough videos.

## Promote a channel {#channels}

Choose a channel, list and position for its best video. You can add start and end dates and a note for other admins. Find the channel under its list to check the position and dates, change the promotion or stop it. The state badge shows whether the promotion is active, scheduled to start later, or ended. An ended promotion stays in the list of promotions until an admin removes it.

## Kept off the lists {#excluded-content}

Select a video or channel and optionally record why it should be kept out of Trending, Popular, New, Explore and the Home rows. Search, channel pages and direct links still work. To reverse an exclusion, find the entry by name, check the date and reason, then select **Allow again**.

## Preview a list {#list-preview}

Select the list, then choose everyone, Arabic viewers, English viewers or a category. Select **Show** to see the first videos in that selection.

### Videos in the preview {#preview-items}

Read the position on the thumbnail and the reason below the channel name. Pins take their positions first, and ranking fills the remaining places. The reason distinguishes pins from videos chosen for their viewers, freshness, quality or status as a top pick.

## Latest changes {#recent-changes}

Use the recent entries to see who changed a pin, exclusion, Home row or featured video and when. Admins and super admins can open the [audit log](admin:/audit) for older changes.
