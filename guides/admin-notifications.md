[← Home](../README.md)

# Admin notifications

The bell in the videos admin shows your unread count. Open it for recent items or choose **View all notifications** for the full inbox. Each entry links to the relevant admin page. You can mark an entry read or unread, or mark all eligible entries as read. An admin's read state is independent of everyone else's.

The inbox follows the permissions for Costs, Errors, Contact, Reports, Approvals and Tier requests. Approval entries go to eligible recipients. The Errors feed includes new production groups and newly opened action items. Urgent child-safety items keep their dedicated delivery to super admins.

In the full inbox, use **Also send an hourly email** to choose categories. When an enabled category has new entries, its count appears in a single grouped email for the previous hour. Cost alerts and production errors default to in-app delivery for staff without legacy email preferences. Existing spend subscriptions continue to apply until you set a Costs preference in the inbox. A legacy error inbox address carries over when it matches an active staff account. Approval rules can independently turn off their email.

The bell refreshes when the live connection signals a change. If the connection drops, a visible tab retries every 30 seconds. The tier request feed picks up new requests on the five-minute admin schedule. Notification entries are kept for about 90 days.

Reviewers also get "Video to review" in the videos site and apps. It opens the held item on the admin site of the same environment, also from a notification received earlier ([AlUmmahNow#2858](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2858)).

[Implementation PR](https://github.com/Al-Ummah-Now/AlUmmahNow/pull/2309)
