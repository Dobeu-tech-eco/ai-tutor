# Contributing

Set up and test as described in the [README](README.md). This repository is public.

## Before you commit

- Run lint, type checking, unit tests, the build and the browser tests.
- Read your diff and the list of staged files.
- Keep credentials, customer details, machine names, session logs, private agent memory and generated settings out.
- Never use live checkout or send real booking messages in a test.
- Do not describe an unfixed security problem in code, commits, issues or docs. Tell the maintainer privately.

## Legal review

Legal approves a specific commit. A change to visible wording, consent, checkout or contact details goes in its own commit, with a subject starting `legal-review:` and nothing else in it apart from its test update. The release needs a fresh review before it ships.

## Review roles

- The explorer traces the affected routes and dependencies, including the handoff from the studio site. Record how to reproduce the problem and the scope before editing.
- The reviewer checks the diff, error paths, keyboard use, consent defaults and payment isolation against the release commit. Report blockers separately from suggestions.
- The documentation owner updates the roadmap, `.env.example` and test evidence. Say whether a result came from fixtures or delivered events, and from a local build or a preview.

Inspect Git hooks before enabling them. The project needs no agent hooks.

## Optional integrations

**Sentry is not installed** in the browser, server or edge runtime. Before adding it, name an owner, test with network checks that missing configuration and refused consent send nothing, remove request bodies, contact fields, URLs and identifiers, and keep session replay off. Review server reporting separately from browser consent.

**Automatic Claude review of pull requests is off** until there is a cost limit and a named maintainer. Mention-triggered help, if enabled, is for trusted maintainers with explicit repository permissions. Neither may run untrusted contributions with repository secrets or grant write access by default.
