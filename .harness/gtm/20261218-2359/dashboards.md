# Studio dashboard review

The tutor repository has no signed-in UI. These checks cover every dashboard page template found under `app/(site)` on new-dobeu-net at `2bc8f5c`. Paths below correspond to each route's page.tsx. Line numbers refer to that revision. Findings are based on source review. The studio team reports a tested shared #main skip target in all three layouts in its local changes at `8a0fb33`. Verify once integrated.

Prioritize failures that look like real business data. An owner who sees zero customers or a pending invoice may act on the wrong information. Next address incomplete totals and repeated control labels. Test signed-in data states at narrow and wide widths, enlarged text, keyboard only, and light, dark and system appearance. No authenticated runtime results are claimed here.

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
