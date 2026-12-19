# Cookie controls review for Learn with Dobeu

Review the exact commit proposed for publication. Record the reviewed SHA and decision on the release pull request. A later commit requires a fresh review.

## Visitor choices

- The banner stays hidden until saved preferences and browser signals are available. For an undecided visitor it offers Decline, Accept all, Manage and a link to Dobeu’s privacy policy. Check both primary actions for legibility and comparable access at phone and desktop widths.
- Manage opens a native modal. Necessary cookies stay enabled. Analytics and marketing start unchecked. Closing or pressing Escape dismisses the dialog without recording a new choice.
- After saving, the footer can reopen the preferences. Declining clears both optional categories. The existing host cookie stores the two choices for up to 365 days.
- With Global Privacy Control enabled, analytics remains off even after Accept all. Marketing is a separate preference. Verify the scope of this behavior with Legal.
- With Do Not Track enabled, both categories are off and the controls disappear. Appearance remains available. An existing saved cookie can apply again if the user later disables that browser signal.
- Appearance uses separate local storage on the tutor origin. System follows the operating system. No consent or appearance value is shared with the studio through the navigation links.

## Keyboard review for the release preview

1. Start without a saved decision. On the landing, receipt and 404, use Tab to reach Manage. Open it with Enter. Escape should return focus to Manage and leave the banner in place. Reopen immediately and verify focus on Close and no unsaved changes.
2. On separate fresh visits, choose Save preferences, Accept all and Decline all from Manage. Verify the notice closes and focus moves to the main landmark without scrolling. Tab should continue within the page.
3. While the banner is visible, open Cookie preferences in the footer. Save, then confirm focus stays on that footer button. Repeat after a decision is already stored.
4. Repeat with a screen reader on a phone and desktop. Record device, browser, assistive technology, commit and any missed announcements. Automated keyboard checks alone cannot establish this result.

## Data flows to confirm

Opted-in client analytics uses PostHog with autocapture and recording disabled. The booking form submits a request to the tutor server before navigation to Stripe. The checkout URL includes the prefilled email. The server separately reports eligible paid checkout events using the session identifier, amount and timestamp. Verify that the privacy notice describes these distinct flows and the handling of opt-outs.

The [local QA report](qa.md) documents the automated checks. It does not establish a legal decision or successful end-to-end delivery to external services.
