# 021 — Film every Perche journey

**Status:** Completed · **Type:** Slice · **Journey:** n/a · **Effort:** 5 days

## Goal

Show the [private interview](../project-brief.md) in motion. Give each [journey](../journeys.md) its own narrated browser demo in [the film library](../viddeos/).

## Dependencies

[020 — Match the updated Perche gallery](020-gallery-parity.md)

## Definition of done

- [x] Record the running app with visible controls, actions and responses. Identify simulated browser services.
- [x] Mix Kokoro narration with Port of Spain Carnival Flow, use swipe transitions and omit captions.
- [x] Verify the 23 outputs, review frames, check journey coverage and run npm run check.

## Verification

[Film checks](../../tools/films/verify.mjs) decoded 23 MP4s and verified the audio mix, 1080p frames, timing, absence of subtitle tracks and chapter playback in Chrome. Reviewed the five scene samples per film against the [journey table](../journeys.md). This change documents existing paths and leaves journey completion unchanged.
