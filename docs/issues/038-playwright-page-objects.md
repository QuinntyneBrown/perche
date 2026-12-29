# 038 — Convert Playwright acceptance tests to page objects

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 3 days

## Goal

Exercise the frontend without downloading or running a model. Make each [acceptance criterion](../specs/L2.md) traceable to a test.

## Dependencies

- [018 — Verify interview behavior, privacy and access](018-verify.md)

## Definition of done

- [x] Review [repeatable verification](../specs/L2.md#l2-021-repeatable-verification) and the existing acceptance criteria.
- [x] Review journeys. The test harness changes no user goals.
- [x] Magic Patterns N/A — no screen changes.
- [x] HTML mocks N/A — no new states.
- [x] Design system N/A — no component changes.
- [x] Detailed design N/A — tests only, as requested.
- [x] Convert Playwright tests to page objects, mock the Prompt API and check criterion coverage.
- [x] Run npm run check and review journeys again.
