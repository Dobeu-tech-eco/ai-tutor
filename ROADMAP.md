# ai-tutor roadmap

Open work only. Finished work and the branch review are in the [2026 archive](docs/archive/roadmap-2026.md). The offer stays one $249 tutorial, and `tutor.dobeu.net` stays with it. Measure paid first sessions.

## Release

| Item | Owner | How to check |
| --- | --- | --- |
| [ ] Review the next release commit. Legal passed `fcf7ded`; anything later needs a fresh review. | Legal | A recorded PASS that names the commit |
| [ ] Repeat the preview check on the final release commit, including appearance storage and privacy signals. | Engineering | Results for that commit in the [scorecard](.harness/gtm/20261218-2359/readiness.md) |
| [ ] Confirm the sandbox transaction, paid event retry and support delivery together. Keep studio discovery calls separate from paid tutorials. Needs authorization and an approved test inbox. | Engineering | [Sandbox verification](docs/sandbox-verification.md) |
| [ ] Check inbox rules for the new booking subject. | Mailbox owner | A notice titled "New Learn with Dobeu session request from …" lands where it should |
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
| [ ] Decide whether the motion version stays. Production has `NEXT_PUBLIC_TUTOR_V2=1`; CI builds and tests without it. | Owner | The decision is recorded, and CI tests what buyers see |

## New items

Add new work below, with an owner and how to check it. Move it to the archive when it is done.

| Item | Owner | How to check |
| --- | --- | --- |
