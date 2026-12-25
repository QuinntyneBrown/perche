# 029 — Turn a confirmed summary into a build plan

**Status:** Completed · **Type:** Slice · **Journey:** Get a build plan · **Effort:** 2 days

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

- [x] Journeys, Magic Patterns, HTML mocks and design system cover the new screen.
- [x] Write the [detailed design](../detailed-designs/plan/build-plan/).
- [x] Watch the acceptance tests fail, then make them pass.
- [x] Show the offer only on the confirmed summary, under the existing three buttons.
- [x] Open one prompt at a time, advance on copy and fall back to manual selection.
- [x] Make the browser’s Back button return to the confirmed summary.
- [x] Pass `npm run check`.

## Notes

- The interview does not rank its unchecked claims, so the line above the prompts shows the first one listed.
- Two sentences go beyond the plan’s wording: a note that **Copy all** includes the summary, and a note under stages 2 to 5 that those prompts read the files saved by the first.
- The gallery takes its prompt text from `web/plan.js`, and `render.mjs` now ignores Windows line endings when it embeds the logo masks.
- The five prompts still need [a trial on two real ideas](030-prompt-trial.md) before the feature is promoted.
