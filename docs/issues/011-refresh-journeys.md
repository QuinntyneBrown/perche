# 011 — Refresh journey estimates

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 0.5 days

## Goal

Reconcile the [journeys](../journeys.md) for the [interview](../project-brief.md) with the [current acceptance criteria](../specs/L2.md).

## Dependencies

[010 — Maintain the journey table](010-maintain-journeys.md)

## Definition of done

- [x] Match each journey to a [design check](../designs.md#flow-audit) and validate the four columns.
- [x] Compare each estimate with the implementation and run the repository checks.

## Evidence

[Setup](../../web/app.js) locks the draft and starts inference after download. Copy draft is limited to unavailable browsers. Examples can replace a draft but cannot restore it. Reset clears the proposal along with the answers.

[Interview controls](../../web/ui.js) overwrite unsent text on acceptance and show only a settled count during rounds. Review supports editing but lacks answer sources and a choice to keep dependent answers. Confirmation allows copying and restarting. Withdrawing confirmation is unimplemented. The [browser tests](../../tests/app.spec.js) exercise simulated interviews, leaving live model quality unverified.
