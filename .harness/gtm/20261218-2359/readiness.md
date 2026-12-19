# Learn with Dobeu launch readiness

**Hold publication.** Legal review of the final consent changes is the first blocker. The current draft also lacks a verified Git-integrated Vercel preview. This review was run on the local production build.

| Area | Ready (yes/no) | Blocker | Owner |
| --- | --- | --- | --- |
| [Audience and offer](product-marketing-context.md) | Yes | Business owners booking a first tutorial | Product |
| [Design references](competitor-profiling.md) | Yes | Live Mobbin review and two editable directions completed | Design |
| [SEO](seo-audit.md) | Yes | Keep the receipt excluded from indexing | Engineering |
| [Booking UX](page-cro.md) | Yes | Validation, retry and intercepted checkout passed locally | Tutor |
| [Acquisition copy](copywriting.md) | Yes | Owner task and scheduling promise included | Product |
| [Editorial review](copy-editing.md) | Yes | The paid offer and receipt wording remain consistent | Product |
| [Launch](launch-strategy.md) | No | Owner approval recorded. Legal sign-off and a verified preview remain open | Legal and engineering |
| [Measurement](analytics-tracking.md) | No | Verify a test-mode paid event and first-session reporting | Analytics |
| [Studio dashboards](dashboards.md) | No | Signed-in data and recovery states need runtime checks | Studio |
| [Accessibility and devices](qa.md) | No | Physical devices and assistive technology remain unverified | QA |
| Figma placement | No | Both systems are in team drafts pending a shared project folder | Design |
| Dependencies | No | npm reported 10 advisories during installation. Resolve in coordination with the separate dependency change. | Engineering |

The studio links to the tutor and the tutor links back. The [studio booking concept](https://www.figma.com/design/uoTWcuY50aZ5qI1wfFUAHZ?node-id=7-39) and [tutor studies](https://www.figma.com/design/5e7bmkpHY3letDH39wIlSU?node-id=1-74) share the paid offer. Keep studio discovery inquiries out of paid booking totals.

The Phase 2 branch now incorporates the QA work from #44 and #45. Keep #38 in draft until legal review covers the exact commit including the cookie controls and consent handling. Owner approval does not replace that review.
