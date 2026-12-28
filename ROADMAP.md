# ai-tutor roadmap

Open work only. Finished work and the branch review are in the [2026 archive](docs/archive/roadmap-2026.md). The offer stays one $249 tutorial, and `tutor.dobeu.net` stays with it. Measure paid first sessions.

## Release

| Item | Owner | How to check |
| --- | --- | --- |
| [ ] Review the next release commit. Legal passed `fcf7ded`; anything later needs a fresh review. | Legal | A recorded PASS that names the commit |
| [ ] Repeat the preview check on the final release commit, including appearance storage and privacy signals. | Engineering | Results for that commit in the [scorecard](.harness/gtm/20261218-2359/readiness.md) |
| [ ] Confirm the sandbox transaction, paid event retry and support delivery together. Keep studio discovery calls separate from paid tutorials. Needs authorization and an approved test inbox. | Engineering | [Sandbox verification](docs/sandbox-verification.md) |
| [ ] Check inbox rules for the new booking subject. | Mailbox owner | A notice titled "New Learn with Dobeu session request from …" lands where it should |
| [ ] Subscribe the live Stripe endpoint to `checkout.session.async_payment_succeeded` when this release goes live. | Owner | Stripe lists both events on the endpoint |
| [ ] Choose one contact address. This site shows support@dobeu.net; the Session Terms and Privacy Policy name another address and a phone number. | Owner, Legal | The site and both documents match |
| [ ] Compare confirmed first sessions after launch and reconcile them with Stripe. | Product | Paid sessions in Stripe match `booking_confirmed` events |

## Studio, design and legal

| Item | Owner | How to check |
| --- | --- | --- |
| [ ] Check the tutor with screen readers on physical devices. | QA | Devices and results recorded in [qa.md](.harness/gtm/20261218-2359/qa.md) |
| [ ] Finish populated studio admin and company checks with screen readers and physical devices. | Studio | Recorded in the studio repository |
| [ ] Update studio plan items 92 and 158. They still move `tutor.dobeu.net` to Software Rundowns, which needs a different address. Do not repoint the domain. | Studio | The plan in the studio repository |
| [ ] Move the tutor and studio Figma files together when the named project folder is available. | Design | Both files listed in that project |
| [ ] Confirm the proprietary notice and rights holder, then add a license. | Legal | A `LICENSE` file in the repository root |

## Engineering

| Item | Owner | How to check |
| --- | --- | --- |
| [ ] Keep or remove the button motion behind `NEXT_PUBLIC_TUTOR_V2`. It affects cookie and follow-up page buttons only, and skips its easing on the landing. Production and CI set it. | Owner | The decision is recorded and the flag is gone or explained |
| [ ] Turn on `NEXT_PUBLIC_TUTOR_LIGHT_MOTION`? It replaces GSAP and cuts page JavaScript from 208 to 165 KiB. | Owner | Browser tests pass on a build with it on; checked in Safari, Firefox and on a phone; then set in production |
| [ ] Turn on `NEXT_PUBLIC_TUTOR_MOTION_IDEAS`? It adds a session rail, a goal underline and step marks. | Owner | Same checks as above |
| [ ] Remove `components/overlap/`, its flag and its tests. Nothing on the site uses them. | Owner | Build and tests pass without them |
| [ ] Pair repeat notices. A visitor who retries after a timeout can send two, each with its own reference. Only the paid one matches Stripe. | Engineering | A retry reuses its reference and sends one notice |
| [ ] Tell a visitor who hits the booking limit how long to wait. Today they see the general "try again" message. | Engineering, Legal | The limit message names the wait |
| [ ] Line up the workflow step dots with the curve, then show them on phones. | Design | Dots sit on the curve at 320, 390 and 1440 px |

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
