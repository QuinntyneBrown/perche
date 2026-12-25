# 027 — Show a preview when Perche is shared

**Status:** Completed · **Type:** Slice · **Journey:** Share Perche · **Effort:** 0.5 days

## Goal

Show the right image, title and description when someone shares https://perche.dev on Slack, LinkedIn, X, Instagram, Facebook, WhatsApp, text messages and similar apps. This helps people recognize the [private interview](../project-brief.md) before opening it.

## Dependencies

- [026 — Publish Perche to Azure on every push to main](026-publish-to-azure.md)

## Definition of done

- [x] Specify the behavior in [L2-026](../specs/L2.md#l2-026-preview-a-shared-link) and add the journey.
- [x] Watch the acceptance test fail, then make it pass.
- [x] Serve the preview tags in the page source, without JavaScript.
- [x] Publish an image that stays recognizable when cropped to a square.
- [x] Pass `npm run check`.

## Notes

- Magic Patterns, HTML mocks and design system: N/A. No app screen or component changes. The card reuses the existing logo and colors.
- Detailed design: N/A. The change adds static tags and images, with no runtime behavior.
- Each app decides how to draw a preview and may cache an old one. Instagram shows link previews in direct messages, not in post captions.
- Sources: [Open Graph](https://ogp.me/), [Facebook](https://developers.facebook.com/docs/sharing/webmasters/images/), [WhatsApp](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews), [LinkedIn](https://www.linkedin.com/help/linkedin/answer/a521928), [Apple Messages](https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages) and [Slack](https://docs.slack.dev/messaging/unfurling-links-in-messages).
