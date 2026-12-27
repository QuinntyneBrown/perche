# 031 — Email an enquiry from the site

**Status:** Completed · **Type:** Slice · **Journey:** Ask for help · **Effort:** 2 days

## Goal

Let the site accept an enquiry and email it, without storing or logging what the person wrote.

## Dependencies

[028 — Specify the build plan and the offer of help](028-build-plan-requirements.md)

## Requirements

- [L2-034 — Deliver an enquiry](../specs/L2.md#l2-034-deliver-an-enquiry)
- [L2-035 — Limit abuse](../specs/L2.md#l2-035-limit-abuse)

## Definition of done

- [x] Write the [detailed design](../detailed-designs/contact/send-enquiry/).
- [x] Watch the acceptance tests fail, then make them pass.
- [x] Check the fields, size and spam signals before sending plain text email.
- [x] Keep addresses and keys in settings, never in the repository.
- [x] Deploy the API with the site and give local development a stand-in.
- [x] Pass `npm run check`.

## Notes

- **Email service.** The plan named Azure Communication Services. Microsoft [is retiring its Email service](https://learn.microsoft.com/azure/communication-services/) and closed it to new customers on 23 October 2026. The API sends over SMTP instead, so any provider works through one setting.
- **Checked under Azure Functions Core Tools 4.9** with a fake mail server. One valid enquiry produced one plain text email, a repeat produced none, and the log contained nothing the visitor wrote. Delivery through a real provider is part of [issue 033](033-live-enquiry.md).
- **Limits.** The daily cap and the repeat check hold for one running instance. The design explains why.
- Journeys changed with the progress. Magic Patterns, mocks and design system: N/A. The API has no interface.
