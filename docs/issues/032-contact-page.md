# 032 — Ask for help from the build plan

**Status:** Completed · **Type:** Slice · **Journey:** Ask for help · **Effort:** 2 days

## Goal

Give someone who has a build plan one quiet way to ask Quinn for help. They see and can edit everything before it is sent.

## Dependencies

[029 — Turn a confirmed summary into a build plan](029-build-plan-screen.md)

[031 — Email an enquiry from the site](031-contact-api.md)

## Requirements

- [L2-031 — Offer help](../specs/L2.md#l2-031-offer-help)
- [L2-032 — Hand over the summary](../specs/L2.md#l2-032-hand-over-the-summary)
- [L2-033 — Check and send an enquiry](../specs/L2.md#l2-033-check-and-send-an-enquiry)

## Definition of done

- [x] Journeys, Magic Patterns, HTML mocks and design system cover the contact page and the offer.
- [x] Extend the [detailed design](../detailed-designs/contact/send-enquiry/).
- [x] Watch the acceptance tests fail, then make them pass.
- [x] Hand the summary to the new tab without putting it in an address, storage or a log.
- [x] Prove the interview page still sends nothing and the contact page sends only after Send.
- [x] Update the brief, [PRIVACY.md](../../PRIVACY.md) and L2-014 together.
- [x] Pass `npm run check`.

## Notes

- The offer is off until `PERCHE_OFFER` is set, so merging this work shows nothing new to visitors. The [settings](../detailed-designs/contact/send-enquiry/README.md#settings) list what to enter.
- The tests ran against the page with the implementation removed to confirm that they fail without it.
- If someone sends within two seconds of opening the form, the page waits out the rest of the API’s minimum before it sends.
- Screenshots exposed a clash between a new class and the help icon’s class. A test now guards the header.
- Real delivery is [issue 033](033-live-enquiry.md).
