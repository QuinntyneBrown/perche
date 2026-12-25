# 028 — Specify the build plan and the offer of help

**Status:** Completed · **Type:** Slice · **Journey:** Get a build plan, Ask for help · **Effort:** 0.5 days

## Goal

Add two optional layers to the [requirements](../specs/L1.md), each reached only after the one before it is finished. A build plan follows a confirmed summary, and an offer of help follows the build plan. Settle how the second one fits the privacy promise in the [project brief](../project-brief.md).

## Dependencies

None.

## Definition of done

- [x] Add product requirements L1-011 and L1-012 and detailed requirements L2-027 to L2-035.
- [x] Word the privacy exception in the brief, L2-014 and L2-015. It covers only text the person has seen and chosen to send.
- [x] Add both journeys to the [journey table](../journeys.md).
- [x] File the remaining work as issues under [the epic](034-optional-layers.md).
- [x] Pass `npm test`.

## Notes

- Magic Patterns, mocks, design system and detailed design: N/A. This issue changes documents only.
- The public [privacy page](../../PRIVACY.md) changes with the contact form in issue 032, because the exception is not true until then.
- Rules that keep it simple: nothing new before “That’s settled.”, one new offer per screen, every layer is a complete ending, no extra questions, one prompt open at a time, and no accounts, pop-ups, countdowns, banners or chat bubbles.
