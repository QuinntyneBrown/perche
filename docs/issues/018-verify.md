# 018 — Verify interview behavior, privacy and access

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 2 days

## Goal

Verify interview behavior, privacy and access in the private, single-tab experience described in the [brief](../project-brief.md) and [mocks](../mocks/).

## Dependencies

[017 — Correct, confirm and copy the review](017-review.md)

## Requirements and design

- [L2-014 — Local processing only](../specs/L2.md#l2-014-local-processing-only)
- [L2-015 — Limit data lifetime](../specs/L2.md#l2-015-limit-data-lifetime)
- [L2-016 — Validate untrusted content](../specs/L2.md#l2-016-validate-untrusted-content)
- [L2-017 — Responsive exchange](../specs/L2.md#l2-017-responsive-exchange)
- [L2-018 — Keyboard and focus](../specs/L2.md#l2-018-keyboard-and-focus)
- [L2-019 — Accessible feedback](../specs/L2.md#l2-019-accessible-feedback)
- [L2-020 — Bound local work](../specs/L2.md#l2-020-bound-local-work)
- [L2-021 — Repeatable verification](../specs/L2.md#l2-021-repeatable-verification)

See the [feature designs](../detailed-designs/README.md#feature-designs) and [parent epic](013-finish-interview.md).

## Definition of done

- [x] Review L1 and L2 acceptance criteria
- [x] Review journey estimates
- [x] Use the linked Perche prototype
- [x] Check the HTML states in both themes
- [x] Reuse mock components and tokens
- [x] Check the detailed feature design
- [x] Run failing acceptance cases and implement the behavior
- [x] Run npm test and reconcile status and journeys

## Verification scope

[Browser tests](../../tests/app.spec.js) exercise the 13 specified widths with long text, inspect accessible names and expanded state, check network and storage isolation and probe native availability. The timing test measures synchronous visible status updates and excludes model latency.

The native probe reported a required download. Live generation and spoken assistive technology output remain unverified. Journey completion measures deterministic browser outcomes, including accessibility tree and axe checks.

The [updated gallery](019-design-mocks.md) replaced the visual baseline during verification. [020](020-gallery-parity.md) tracks the new rendering and screenshot suite.
