# ai-tutor roadmap

Open work only. Finished work and the branch review are in the [2026 archive](docs/archive/roadmap-2026.md). The offer stays one $249 tutorial, and `tutor.dobeu.net` stays with it. Measure paid first sessions.

## Release

| Item | Owner | How to check |
| --- | --- | --- |
| [ ] Review the next release commit. Legal passed `fcf7ded`; anything later needs a fresh review. | Legal | A recorded PASS that names the commit |
| [ ] Repeat the preview check on the final release commit, including appearance storage and privacy signals. | Engineering | Results for that commit in the [scorecard](.harness/gtm/20261218-2359/readiness.md) |
| [ ] Check that a notice titled "New Learn with Dobeu session request from …" reaches the production inbox. A test notice with this subject reached a test inbox on 2026-12-28. | Mailbox owner | The first live request is in the inbox, not in junk |
| [ ] Compare the sessions delivered after launch with the payments in Stripe. Schedule one session per Stripe payment, not per notice: a second identical booking within 24 hours sends no second notice. | Product | Paid sessions in Stripe match the sessions delivered |

## Studio, design and legal

| Item | Owner | How to check |
| --- | --- | --- |
| [ ] Check the tutor with screen readers on physical devices. | QA | Devices and results recorded in [qa.md](.harness/gtm/20261218-2359/qa.md) |
| [ ] Finish populated studio admin and company checks with screen readers and physical devices. | Studio | Recorded in the studio repository |
| [ ] Resolve studio plan item 158 (owner decision on one shared brand: name, font, primary color, shared header and footer) and clean up its wording and blocked status once decided. Studio plan item 92 (moving `tutor.dobeu.net` to Software Rundowns) is already cancelled in `new-dobeu-net` (`0665198`): Software Rundowns moved to `rundowns.dobeu.net`, and `tutor.dobeu.net` stays with Learn with Dobeu (#56). | Owner, Studio | Owner decision recorded and item 158 updated in the studio repository |
| [ ] Move the tutor and studio Figma files together when the named project folder is available. | Design | Both files listed in that project |
| [ ] Confirm the proprietary notice and rights holder, then add a license. | Legal | A `LICENSE` file in the repository root |

## Engineering

| Item | Owner | How to check |
| --- | --- | --- |
| [ ] Keep or remove the button motion behind `NEXT_PUBLIC_TUTOR_V2`. It affects cookie and follow-up page buttons only, and skips its easing on the landing. Production and CI set it. | Owner | The decision is recorded and the flag is gone or explained |
| [ ] Turn on `NEXT_PUBLIC_TUTOR_LIGHT_MOTION`? It replaces GSAP and cuts page JavaScript from 208 to 165 KiB. | Owner | Browser tests pass on a build with it on; checked in Safari, Firefox and on a phone; then set in production |
| [ ] Turn on `NEXT_PUBLIC_TUTOR_MOTION_IDEAS`? It adds a session rail, a goal underline and step marks. | Owner | Same checks as above |
| [x] Remove `components/overlap/`, its flag and its tests. Nothing on the site uses them. | Owner | Build and tests pass without them |
| [ ] Keep a retry paired after a page reload. The form forgets the request on reload, so a retry then sends a second notice. Remembering it means storing an id in the browser. | Owner, Legal | A decision on storage, then one notice after a reload |
| [x] Tell the owner when a notice is accepted but not delivered. The booking endpoint only knows that the mail service took it. | Engineering | A bounced test notice raises an alert |

## Buyer experience

Ranked by value. Each one changes visible wording, so each needs legal review.

| Item | Owner | How to check |
| --- | --- | --- |
| [ ] Say who teaches the session: name, photo and true background. | Owner | Approved text on the page |
| [ ] Send the buyer a confirmation with what to have ready. | Owner | A test booking delivers it |
| [ ] Show one labelled sample of a finished workflow. | Owner | Marked as an example, no invented results |
| [ ] Say which tasks fit one session and which do not. | Owner | One line beside the booking facts |
| [ ] Send a scheduling link after payment. | Owner | Paid buyers choose a time without email back and forth |

## New items

Add new work below, with an owner and how to check it. Move it to the archive when it is done.

| Item | Owner | How to check |
| --- | --- | --- |
