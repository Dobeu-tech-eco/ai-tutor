# Agent notes

Learn with Dobeu, tutor.dobeu.net. One offer: a 60-minute AI tutorial at $249. It is settled.

## Commands

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build
npm run test:e2e          # needs the build; see README for the browser and port
```

CI uses Node 22. Leave the generated blocks at the end as they are: `next dev` rewrites them.

## Map

| Where | What |
| --- | --- |
| `app/` | Pages, CSS (`tokens.css`, `globals.css`, `landing.css`, optional `motion.css`), `api/booking`, `api/stripe/webhook`, redirects |
| `components/` | UI. `components/overlap/` is a story behind `NEXT_PUBLIC_TUTOR_OVERLAP`; no page renders it |
| `lib/` | Validation, rate limit, payment link, webhook, privacy signals, flags |
| `hooks/` | Cookie consent |
| `__tests__/`, `e2e/` | Vitest and Playwright |
| `next.config.mjs` | Security headers |
| `.github/` | CI and the runner policy guard |

## Rules

- **Checkout is live by default.** Never let a browser reach buy.stripe.com. Intercept `**/buy.stripe.com/**` and `/api/booking` in browser scripts. Never submit to a real mail service or use real keys.
- **Public repo.** No secrets, personal details, machine paths or unfixed security details in files, commits or branch names.
- **Legal review.** Visible wording, consent, checkout and contact details go in their own `legal-review:` commit ([CONTRIBUTING](CONTRIBUTING.md#legal-review)).
- **Consent.** Analytics stays off until the visitor opts in. Global Privacy Control and Do Not Track override an opt-in. Do not change this behaviour without being asked.
- Do not weaken or delete a valid test to get a pass.
- Never invent customers, quotes, results or numbers.
- Match the existing style: small components, plain CSS tokens, short comments, plain English.

## Where evidence lives

- Open work: [ROADMAP.md](ROADMAP.md). Finished work: [docs/archive/roadmap-2026.md](docs/archive/roadmap-2026.md).
- Release checks: [.harness/gtm/20261218-2359/readiness.md](.harness/gtm/20261218-2359/readiness.md) and [qa.md](.harness/gtm/20261218-2359/qa.md).
- Payment checks: [docs/sandbox-verification.md](docs/sandbox-verification.md).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
