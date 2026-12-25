# 032 — Ask for help from the build plan

**Status:** Open · **Type:** Slice · **Journey:** Ask for help · **Effort:** 2 days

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

- [ ] Journeys, Magic Patterns, HTML mocks and design system cover the contact page and the offer.
- [ ] Extend the [detailed design](../detailed-designs/contact/send-enquiry/).
- [ ] Watch the acceptance tests fail, then make them pass.
- [ ] Hand the summary to the new tab without putting it in an address, storage or a log.
- [ ] Prove the interview page still sends nothing and the contact page sends only after Send.
- [ ] Update the brief, [PRIVACY.md](../../PRIVACY.md) and L2-014 together.
- [ ] Pass `npm run check`.
