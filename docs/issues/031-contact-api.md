# 031 — Email an enquiry from the site

**Status:** Open · **Type:** Slice · **Journey:** Ask for help · **Effort:** 2 days

## Goal

Let the site accept an enquiry and email it, without storing or logging what the person wrote.

## Dependencies

[028 — Specify the build plan and the offer of help](028-build-plan-requirements.md)

## Requirements

- [L2-034 — Deliver an enquiry](../specs/L2.md#l2-034-deliver-an-enquiry)
- [L2-035 — Limit abuse](../specs/L2.md#l2-035-limit-abuse)

## Definition of done

- [ ] Write the [detailed design](../detailed-designs/contact/send-enquiry/).
- [ ] Watch the acceptance tests fail, then make them pass.
- [ ] Check the fields, size and spam signals before sending plain text email.
- [ ] Keep addresses and keys in settings, never in the repository.
- [ ] Deploy the API with the site and give local development a stand-in.
- [ ] Pass `npm run check`.
