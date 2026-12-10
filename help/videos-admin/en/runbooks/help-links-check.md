---
id: job.help.links
kind: runbook
area: operations
job: help.links
roles: [moderator, admin, super_admin]
title: "Runbook: help links check"
short: Help links check
summary: "Every day the admin checks that each outside link in this guide's references still works. Broken links show on Help status, and a link broken two days in a row raises an item on Errors."
references:
  - { id: mdn-head, provider: mdn, title: "HEAD request method", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/HEAD", why: "How each link is checked without downloading the page." }
see_also: [job.help.sync, errors.page, term.runNow]
---

## What it does {#what-it-does}

Each page of this guide ends with **References**: links to Cloudflare's, Bunny's and other providers' own documentation. Those pages move. The links check asks for every reference link with a HEAD request, and with a normal request when a site does not answer HEAD[^mdn-head]. It writes down which links are broken.

## When it runs {#schedule}

Every day at 06:17 UTC. **Check links now** on [Help status](admin:/help/status) runs it at once.

## What you see when it fails {#symptoms}

- [Help status](admin:/help/status) lists the broken links.
- A link broken two days in a row raises an item on the [Errors page](../errors.md#needs-action).
- In the guide, that reference opens a page that is gone or moved.

## Why it happens {#causes}

- **The provider moved or removed the page.** This is the usual cause.
- **The provider's site was down** or refused automated requests that day. A link that works again the next day does not raise an item.

## What to do {#fix}

1. Open [Help status](admin:/help/status) and note the broken link and the page it is on.
2. Open the link in a browser to see whether the page moved or is gone.
3. Open a pull request in the wiki that changes the reference's address to the page's new place, or removes the reference. **Edit on GitHub** on the help page opens the file.
4. Once merged, the [help sync](help-sync.md) brings the fix in. Press **Check links now** to confirm it.

## Run it by hand {#run-by-hand}

- **Check links now** on [Help status](admin:/help/status) runs the check at once. Admins and super admins.
- Any admin can read Help status.
- Running it again is safe: it only reads the links.

## Where progress shows {#progress}

- [Help status](admin:/help/status): the broken links from the last check.
- The [Errors page](../errors.md#needs-action): an item for a link broken two days in a row.
