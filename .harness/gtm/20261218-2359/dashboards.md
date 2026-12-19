# Studio dashboard review

The tutor repository has no signed-in UI. These checks cover every dashboard page template found under `app/(site)` on new-dobeu-net at `2bc8f5c`. Paths below correspond to each route's page.tsx. Line numbers refer to that revision. Findings are based on source review. The studio team reports a tested shared #main skip target in all three layouts in its local changes at `8a0fb33`. Verify once integrated.

Prioritize failures that look like real business data. An owner who sees zero customers or a pending invoice may act on the wrong information. Next address incomplete totals and repeated control labels. Test signed-in data states at narrow and wide widths, enlarged text, keyboard only, and light, dark and system appearance. The table below records the original review. The December 19 follow-up separates runtime coverage from remaining manual checks.

## December 19 follow-up

Based on new-dobeu-net at 664c74b. The review changes cover 24 page templates. Admin counts include rows outside the preview. Related-list failures stay separate. In the portal a failed profile lookup withholds the editable form and keeps recovery available. Missing payment links, partial ticket data and membership failures now have distinct states.

With synthetic accounts on local Supabase, the desktop and mobile Chromium suites checked visibility of posted invoices, customer isolation, expired sessions and ticket handling. Production policy disallows browser requests to local Supabase. The company MFA deep-link checks timed out against that policy and passed in the intended local development configuration on desktop and mobile Chromium. The portal accessibility suite checks the overview, assets, files, invoices, projects, settings and tickets across Light, Dark and System (dark device). All 42 combinations passed the horizontal overflow and serious/critical axe checks. The studio home and Labs also passed the existing axe checks.

Still verify populated admin, company and portal pages with real screen readers on physical devices. Automated checks alone cannot establish full WCAG compliance.

## December 19 full 28-template audit

Based on `new-dobeu-net` `main` at `c57ccb7` with a local Supabase stack and synthetic AAL2 admin, company admin and customer records covering all 28 dashboard templates (16 `/admin/*`, 2 `/company/*`, 10 `/portal/*`) across desktop (1440×900) and mobile (390×844) in Light, Dark and System (dark) modes (168 total checks).

The baseline audit passed all 168 route loads and horizontal overflow checks (`<= 1px`) but uncovered three real accessibility defects:

1. All three dashboard layouts (`admin`, `company`, `portal`) lacked `id="main"` on `<main>`, leaving the global `Skip to main content` link without a target on every dashboard page.
2. `<Badge tone="amber">` in light mode failed WCAG AA contrast (2.80:1) on `/admin/intakes`, `/admin/intakes/[id]`, `/admin/tickets`, `/admin/tickets/[id]`, `/portal/tickets` and `/portal/tickets/[id]`.
3. Dark-mode `--destructive` failed WCAG AA contrast (2.36:1 on dark cards) on `/admin/projects/[id]` ("Danger zone") and `/company/members` ("Disable").

[Studio PR #438](https://github.com/Dobeu-tech-eco/new-dobeu-net/pull/438) fixes all three defects, adds layout unit assertions for `#main`, and expands `e2e/portal-accessibility.spec.ts` to cover all 10 populated portal routes, both company routes and (when scoped `ADMIN_EMAILS` is configured) all 16 admin routes. Re-running the 168-check audit on PR #438 passed **168/168** with zero route errors, zero horizontal overflows, zero missing `#main` targets and zero axe WCAG A/AA violations. Physical devices and real screen readers remain pending.

## Host ownership

The studio’s tutor-host tests expect membership and software rundowns at tutor.dobeu.net, including a Calendly /book. The separate deployed tutor offers a paid tutorial there and redirects /book to /#book. Preserve the existing paid destination and settle host ownership before changing routing or DNS. Keep discovery and membership activity out of paid totals.

## Original page inventory

| Route | Lines | Verification and recommended change |
| --- | --- | --- |
| /admin | 94–98, 289–291 | Seed 11 upcoming items. Distinguish the full count from a ten-row preview. |
| /admin/analytics | 15–34 | Label each external destination. Identify where paid tutor sessions are measured. |
| /admin/bookings | 33–50 | Distinguish Calendly discovery calls from paid tutorials. |
| /admin/brand-previews | 12–14, 25–31 | Keep noindex. Check invalid URL feedback and keyboard launch. |
| /admin/companies | 190–204 | Give each activation control the company name. |
| /admin/companies/[id] | 135–145, 189–194 | Identify which related list failed and keep working lists usable. |
| /admin/intakes | 103–120, 222–240 | Verify preserved filters and focus across pagination. |
| /admin/intakes/[id] | 228 | Check keyboard scrolling of long metadata at mobile width. |
| /admin/invoices | 39–41, 147–162 | Make the 200-client picker limit apparent before selection. |
| /admin/leads | 18–35 | Align the search description with the latest 100 entries or search all records. |
| /admin/projects | 25–33, 72 | Expose project and owner selection limits separately. |
| /admin/projects/[id] | 17–25 | Distinguish a failed lookup from a missing project. |
| /admin/tickets | 89–101 | Check selection beyond 200 companies and 500 projects. |
| /admin/tickets/[id] | 218–225 | Explain unavailable billing controls when invoices fail to load. |
| /admin/users | 24, 56–61 | Surface the 500-profile cap in the search context. |
| /admin/users/[id] | 35, 71–79 | Use load failure feedback for profile errors as well as related lists. |
| /company | 54–61, 78–92 | Keep unavailable counts distinct from zero. |
| /company/members | 86–100 | Check failed membership and role reads with a populated account. |
| /portal | 25, 147 | Give recent projects a deterministic newest-first order. |
| /portal/assets | 50–56 | Include asset names in repeated Download links. |
| /portal/files | 37–55 | Verify long file names and actions reflow at 400% zoom. |
| /portal/invoices | 82–95 | Preserve distinct unpaid statuses in labels and accessible names. |
| /portal/projects | 39–59 | Clarify duplicate title and Open links for screen reader users. |
| /portal/projects/[id] | 31–36, 63, 95 | Check query error vs missing project and focus on retry. |
| /portal/settings | 11–15, 39–45 | Prevent saving blank profile defaults or enabled notifications after a failed read. |
| /portal/settings/mfa | 22–27 | Check invalid code feedback, focus recovery and return navigation. |
| /portal/tickets | 176–197 | Give filtered results a clear reset action separate from a first-ticket prompt. |
| /portal/tickets/[id] | 59–78, 139–165 | Explain missing attachments and invoices on a partial read failure. |
