# Working on Learn with Dobeu

Use Node 22 and a clean `npm ci`. Run lint, type checking, Vitest, the production build and the [browser checks](.harness/gtm/20261218-2359/qa.md#repeat-locally). Inspect the staged paths and diff before committing. Never exercise live checkout or send real booking messages in a local test.

## Review roles

- The explorer traces the affected routes and dependencies, including the studio handoff. Record reproduction steps and scope before editing.
- The reviewer verifies the diff, error paths, keyboard flow, consent defaults and payment isolation against the release commit. Report blockers separately from recommendations.
- The documentation owner updates the roadmap, environment example and QA evidence. Distinguish fixtures from delivered events and local results from a verified preview.

Keep machine identities, private agent memory, session logs, generated settings and credentials outside commits. Inspect hooks locally before enabling them. This project requires no automatic installation of agent hooks.

## Optional integrations

Leave browser, server and edge Sentry clients uninstalled. No Sentry transport runs in this build. Before enabling one, assign an owner, test missing configuration and denied consent with network assertions, remove request bodies, contact fields, URLs and identifiers, and keep session replay off. Review server reporting independently of browser consent.

Keep automatic Claude PR review off pending a cost cap and a named maintainer. For mention-triggered assistance, require trusted maintainers and explicit repository permissions before enabling it. Neither workflow should run untrusted contributions with repository secrets or grant write access by default.
