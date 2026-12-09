# tutor proof log — Tue Dec 01 2026 08:42:15 GMT-0500 (Eastern Standard Time)


## Click-by-click 1440
PASS 1440: one accent CTA above the fold (["Book a session →"])
PASS 1440: workflow fully resolved after scrolling through the hero (last label opacity 1.00)
PASS 1440: hero CTA navigates to #book
PASS 1440: focus moved to #book (book)
PASS 1440: click_book_cta fired
PASS 1440: view_book_section fired
PASS 1440: view_final_cta fired when the pay button entered the viewport
PASS 1440: empty submit shows 4 field errors
PASS 1440: focus on first invalid field
PASS 1440: click_pay_link not fired on invalid submit
PASS 1440: errors clear once fields are valid
PASS 1440: loading state (aria-busy) while sending
PASS 1440: API error alert shown
PASS 1440: button re-enabled after error
PASS 1440: success opens the Payment Link with prefilled email (https://buy.stripe.com/cNi14ncYa8LT5aya147bW02?prefilled_email=test%40example.com)
PASS 1440: no console/page errors 

## Click-by-click 390
PASS 390: one accent CTA above the fold (["Book a session →"])
PASS 390: workflow fully resolved after scrolling through the hero (last label opacity 1.00)
PASS 390: hero CTA navigates to #book
PASS 390: focus moved to #book (book)
PASS 390: click_book_cta fired
PASS 390: view_book_section fired
PASS 390: view_final_cta fired when the pay button entered the viewport
PASS 390: empty submit shows 4 field errors
PASS 390: focus on first invalid field
PASS 390: click_pay_link not fired on invalid submit
PASS 390: errors clear once fields are valid
PASS 390: loading state (aria-busy) while sending
PASS 390: API error alert shown
PASS 390: button re-enabled after error
PASS 390: success opens the Payment Link with prefilled email (https://buy.stripe.com/cNi14ncYa8LT5aya147bW02?prefilled_email=test%40example.com)
PASS 390: no console/page errors 

## Reduced-motion pass (1440 + 390)
PASS rm 1440: no motion class, hero not sticky (static, height 624.516px)
PASS rm 1440: workflow in final static state
PASS rm 1440: all reveal blocks visible without scrolling
PASS rm 1440: no ScrollTriggers created
PASS rm 1440: CTA jumps to #book and focuses it
PASS rm 390: no motion class, hero not sticky (static, height 915.078px)
PASS rm 390: workflow in final static state
PASS rm 390: all reveal blocks visible without scrolling
PASS rm 390: no ScrollTriggers created
PASS rm 390: CTA jumps to #book and focuses it

## Keyboard-only pass (1440)
Tab order (top): skip:Skip to main content → brand:Learn with Dobeu → cta block-sm:Book a session →
PASS kb: skip link → brand → hero CTA
PASS kb: visible focus ring on CTA (solid 2px)
PASS kb: Enter on CTA moves focus to #book
Tab order (#book): name → email → goal → agree → Learn with Dobeu Session → Session Terms (opens in → pay → Privacy Policy → jeremyw@dobeu.net
PASS kb: form order name → email → goal → agree → terms link → price-line terms link → pay
PASS kb: Space toggles the agreement checkbox
PASS kb: Enter on pay button reaches the Payment Link

## Recording
