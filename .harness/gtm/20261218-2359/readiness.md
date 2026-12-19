# Learn with Dobeu launch readiness

**Release checks remain open.** Phase 2 merged with a Legal PASS recorded on #38. Recheck the updated cookie subscription in #42 before release. The [Phase 2 review](https://github.com/Dobeu-tech-eco/ai-tutor/pull/38) records a verified preview at `348d918` on December 19. That preview stopped before payment. A separate hosted sandbox checkout succeeded on December 19. Repeat preview verification for any later release commit.

| Area | Ready (yes/no) | Blocker | Owner |
| --- | --- | --- | --- |
| [Audience and offer](product-marketing-context.md) | Yes | Business owners booking a first tutorial | Product |
| [Design references](competitor-profiling.md) | Yes | Live Mobbin review and two editable directions completed | Design |
| [SEO](seo-audit.md) | Yes | Keep the receipt excluded from indexing | Engineering |
| [Booking UX](page-cro.md) | Yes | Validation, retry and intercepted checkout passed locally | Tutor |
| [Acquisition copy](copywriting.md) | Yes | Owner task and scheduling promise included | Product |
| [Editorial review](copy-editing.md) | Yes | The paid offer and receipt wording remain consistent | Product |
| [Launch](launch-strategy.md) | No | Legal sign-off and a preview matching the final release commit are required | Legal and engineering |
| [Measurement](analytics-tracking.md) | No | Verify external event delivery, owner email and first-session reporting | Analytics |
| [Studio dashboards](dashboards.md) | No | Finish signed-in recovery and assistive technology checks | Studio |
| [Accessibility and devices](qa.md) | No | Physical devices and assistive technology remain unverified | QA |
| Figma placement | No | The [shared Figma guide](https://www.figma.com/design/kaAediuy2aDwfEOPqmc7RZ?node-id=11-3) links both systems. Their project folder is unconfirmed. | Design |
| Dependencies | Yes | Next 16.5.3, React 19.3.1 and PostCSS 8.5.35 pass the clean install and audit. ESLint 10 peer warnings remain for import, React and JSX accessibility plugins. | Engineering |

The studio links to the tutor and the tutor links back. The [studio booking concept](https://www.figma.com/design/uoTWcuY50aZ5qI1wfFUAHZ?node-id=7-39) and [tutor studies](https://www.figma.com/design/5e7bmkpHY3letDH39wIlSU?node-id=1-74) share the paid offer. Keep studio discovery inquiries out of paid booking totals.

The merged Phase 2 work includes #44, #45 and #46. The decision on #38 confirms that Global Privacy Control overrides analytics opt-in. Keep the final preview, consent review and sandbox payment evidence tied to the release candidate.
