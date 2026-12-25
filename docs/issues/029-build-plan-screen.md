# 029 — Turn a confirmed summary into a build plan

**Status:** Open · **Type:** Slice · **Journey:** Get a build plan · **Effort:** 2 days

## Goal

Turn a confirmed summary into five prompts that someone can paste into an AI coding tool, one stage at a time. The plan appears instantly from written templates and needs no model call.

## Dependencies

[028 — Specify the build plan and the offer of help](028-build-plan-requirements.md)

## Requirements

- [L2-027 — Offer the build plan](../specs/L2.md#l2-027-offer-the-build-plan)
- [L2-028 — Write the build prompts](../specs/L2.md#l2-028-write-the-build-prompts)
- [L2-029 — Work through the stages](../specs/L2.md#l2-029-work-through-the-stages)
- [L2-030 — Leave and return to the plan](../specs/L2.md#l2-030-leave-and-return-to-the-plan)

## Definition of done

- [ ] Journeys, Magic Patterns, HTML mocks and design system cover the new screen.
- [ ] Write the [detailed design](../detailed-designs/plan/build-plan/).
- [ ] Watch the acceptance tests fail, then make them pass.
- [ ] Show the offer only on the confirmed summary, under the existing three buttons.
- [ ] Open one prompt at a time, advance on copy and fall back to manual selection.
- [ ] Make the browser’s Back button return to the confirmed summary.
- [ ] Pass `npm run check`.
