# 033 — Send a real enquiry from the live site

**Status:** Open · **Type:** Slice · **Journey:** Ask for help · **Effort:** 0.5 days

## Goal

Prove the offer of help works end to end: send an enquiry from https://perche.dev, receive it and reply to it.

## Dependencies

[032 — Ask for help from the build plan](032-contact-page.md)

## Requirements

- [L2-034 — Deliver an enquiry](../specs/L2.md#l2-034-deliver-an-enquiry)

## Definition of done

- [ ] Choose the inbox that receives enquiries.
- [ ] Verify perche.dev as a sender with an email provider. Azure Communication Services Email is retiring and closed to new customers, so choose another SMTP provider. Enter the [settings](../detailed-designs/contact/send-enquiry/README.md#settings).
- [ ] Set `PERCHE_OFFER` to `open` and deploy.
- [ ] Send an enquiry from the live site. Check that it arrives outside the junk folder.
- [ ] Reply to it and confirm that the reply reaches the sender.
- [ ] Add an inbox filter. Send a test enquiry weekly at first.
