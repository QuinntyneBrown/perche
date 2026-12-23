# 020 — Match the updated Perche gallery

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 3 days

## Goal

Use the [current interface](../designs.md) throughout the private interview and check its appearance against the gallery.

## Dependencies

[018 — Verify interview behavior, privacy and access](018-verify.md) and [019 — Update the gallery](019-design-mocks.md)

## Requirements and design

Follow [L2-017](../specs/L2.md#l2-017-responsive-exchange), [L2-018](../specs/L2.md#l2-018-keyboard-and-focus), [L2-019](../specs/L2.md#l2-019-accessible-feedback) and the [access design](../detailed-designs/access/navigate-interview/).

## Definition of done

- [x] Check the interview requirements.
- [x] Review all journeys against the new states.
- [x] Check the linked prototype.
- [x] Cover the current [gallery](../mocks/).
- [x] Reuse the shared brand and component styles.
- [x] Check the detailed designs.
- [x] Start with failing screenshots and verify both themes on phone and desktop.
- [x] Run npm test and close the epic.

## Verification scope

The [visual tests](../../tests/parity.spec.js) compare the app renderer against 73 gallery states using identical example data at 375 × 812 and 1440 × 900 in light and dark mode. All 292 full-page PNGs must match exactly. The design manual documents components and has no product screen.

The [interaction tests](../../tests/app.spec.js) exercise the controller separately, including a browser download already in progress and a correction that makes pricing obsolete. See [018](018-verify.md) for the limits of simulated model and accessibility checks.
