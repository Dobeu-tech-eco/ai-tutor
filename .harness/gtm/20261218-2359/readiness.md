# Learn with Dobeu launch readiness

**Release checks remain open.** Phase 2 merged with a Legal PASS recorded on #38, and #47 (`257e2ee`) merged and deployed to `tutor.dobeu.net`. Live automated checks on `257e2ee` passed across Lighthouse, consent persistence, immediate keyboard reopen, GPC/DNT, appearance isolation and reciprocal links. Legal passed #47 at `f944e31`. Later merges #49 and #50 changed colours, landing copy, page metadata and the contact address. Legal then passed `fcf7ded`, which includes them, as relayed by Jeremy on December 23, 2026 ([review request](https://github.com/Dobeu-tech-eco/ai-tutor/pull/56)). A later release commit needs a fresh review. External payment delivery remains open.

| Area | Ready (yes/no) | Blocker | Owner |
| --- | --- | --- | --- |
| [Audience and offer](product-marketing-context.md) | Yes | Business owners booking a first tutorial | Product |
| [Design references](competitor-profiling.md) | Yes | Live Mobbin review and two editable directions completed | Design |
| [SEO](seo-audit.md) | Yes | Keep the receipt excluded from indexing | Engineering |
| [Booking UX](page-cro.md) | Yes | Validation, retry and intercepted checkout passed locally | Tutor |
| [Acquisition copy](copywriting.md) | Yes | Owner task and scheduling promise included | Product |
| [Editorial review](copy-editing.md) | Yes | The paid offer and receipt wording remain consistent | Product |
| [Launch](launch-strategy.md) | No | Legal passed `fcf7ded`; automated live checks passed on `257e2ee`. Repeat the preview check on the final release commit and verify external payment delivery | Engineering |
| [Measurement](analytics-tracking.md) | No | Verify external event delivery, owner email and first-session reporting (on hold pending sandbox destinations) | Analytics |
| [Studio dashboards](dashboards.md) | No | Automated 168-check audit of all 28 populated routes passed in [studio #438](https://github.com/Dobeu-tech-eco/new-dobeu-net/pull/438); physical-device assistive technology checks remain | Studio |
| [Accessibility and devices](qa.md) | No | Physical devices and assistive technology remain unverified | QA |
| Figma placement | No | The [shared Figma guide](https://www.figma.com/design/kaAediuy2aDwfEOPqmc7RZ?node-id=11-3) links both systems. Their project folder is unconfirmed. | Design |
| Dependencies | Yes | Next 16.5.3, React 19.3.1 and PostCSS 8.5.35 pass the clean install and audit. ESLint 10 peer warnings remain for import, React and JSX accessibility plugins. | Engineering |

The studio links to the tutor and the tutor links back. The [studio booking concept](https://www.figma.com/design/uoTWcuY50aZ5qI1wfFUAHZ?node-id=7-39) and [tutor studies](https://www.figma.com/design/5e7bmkpHY3letDH39wIlSU?node-id=1-74) share the paid offer. Keep studio discovery inquiries out of paid booking totals.

The merged Phase 2 work includes #44, #45 and #46. The decision on #38 confirms that Global Privacy Control overrides analytics opt-in. Keep the final preview, consent review and sandbox payment evidence tied to the release candidate.
