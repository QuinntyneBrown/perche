# perche HTML mocks

## Cast and catalog

One author and the on-device interviewer share a tab. Today is 22 December 2026. The main example is a neighbour lending service with 20 tools in one building, a weekend price of 10% of retail and an eight-week trial. The other drafts cover six-week work cycles and a lower salary for a leadership position.

Open [the gallery](index.html) directly from disk. Start with [an empty draft](pages/draft/empty.html), choose the tool example and follow the interview. Use the state links to inspect alternate outcomes. Press T outside a field to switch themes. Append `?theme=dark&chrome=0` for a clean view. Escape leaves a dialog.

## Open questions and assumptions

- [Magic Patterns](../designs.md) supplies the screens, copy, light colours and type. Dark colours, recovery states and dialogs extend that design using the [requirements](../specs/L2.md) and existing app. Should the final product use inline confirmations or dialogs? These mocks use dialogs. Clear answers retains the draft under L2-013. Start a new draft clears it after confirmation.
- Each file depicts a fixed moment. Links simulate outcomes, including copies, downloads and model responses. Text edits stay on the current page. The three examples illustrate draft selection. The interview uses the tool example. No personal data is needed.
- All stages share the same route. There are no accounts, authentication, search, billing, hosted error routes or notification centre in the local app. Offline download failure appears under interrupted. Feedback is inline, with one message at a time.
- Schibsted Grotesk is bundled from Fontsource under the [OFL](assets/OFL.txt). Newsreader uses the [existing web font](../../web/fonts/newsreader-LICENSE.txt). Keep the repository layout when opening locally.

## Verification

From the repository root, run the following with Python Playwright and Chromium installed. Add `--write` to the first command after manifest changes.

```sh
python3 .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks
python3 .agents/skills/writing-html-mocks/scripts/screenshot_mocks.py docs/mocks
python3 .agents/skills/extracting-design-systems/scripts/check_contrast.py docs/mocks/assets/tokens.css --pairs .agents/skills/extracting-design-systems/assets/contrast-pairs.json
npm run check
```

## Coverage

<!-- coverage:start -->

Legend: ✅ mock exists · ➖ not applicable (reason in manifest) · ❌ missing

### Pages

| Screen | default | loading | empty | error | plan | decision | invalid | limit | setup | downloading | finishing | interrupted | unsupported | starting | failed | cancelled | first | map | accepted | custom | partial | follow-up | free | reopened | last | stopped | edit | changed | kept | new-question | retired | simple | confirmed | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Draft (`draft`) | [✅](pages/draft/default.html) | [✅](pages/draft/loading.html) | [✅](pages/draft/empty.html) | [✅](pages/draft/error.html) | [✅](pages/draft/plan.html) | [✅](pages/draft/decision.html) | [✅](pages/draft/invalid.html) | [✅](pages/draft/limit.html) | [✅](pages/draft/setup.html) | [✅](pages/draft/downloading.html) | [✅](pages/draft/finishing.html) | [✅](pages/draft/interrupted.html) | [✅](pages/draft/unsupported.html) | [✅](pages/draft/starting.html) | [✅](pages/draft/failed.html) | [✅](pages/draft/cancelled.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-003`, `L2-004`, `L2-012`, `L2-013`, `L2-014`, `L2-015`, `L2-022`, `L2-017`, `L2-018`, `L2-019` |
| Interview (`interview`) | [✅](pages/interview/default.html) | [✅](pages/interview/loading.html) | ➖ | [✅](pages/interview/error.html) |  |  | [✅](pages/interview/invalid.html) |  |  |  |  |  |  |  |  |  | [✅](pages/interview/first.html) | [✅](pages/interview/map.html) | [✅](pages/interview/accepted.html) | [✅](pages/interview/custom.html) | [✅](pages/interview/partial.html) | [✅](pages/interview/follow-up.html) | [✅](pages/interview/free.html) | [✅](pages/interview/reopened.html) | [✅](pages/interview/last.html) | [✅](pages/interview/stopped.html) |  |  |  |  |  |  |  | `L2-005`, `L2-006`, `L2-007`, `L2-008`, `L2-009`, `L2-010`, `L2-012`, `L2-013`, `L2-016`, `L2-020`, `L2-023`, `L2-017`, `L2-018`, `L2-019` |
| Review (`review`) | [✅](pages/review/default.html) | [✅](pages/review/loading.html) | ➖ | [✅](pages/review/error.html) |  |  | [✅](pages/review/invalid.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/review/edit.html) | [✅](pages/review/changed.html) | [✅](pages/review/kept.html) | [✅](pages/review/new-question.html) | [✅](pages/review/retired.html) | [✅](pages/review/simple.html) | [✅](pages/review/confirmed.html) | `L2-010`, `L2-011`, `L2-015`, `L2-016`, `L2-024`, `L2-025`, `L2-017`, `L2-018`, `L2-019` |

### Dialogs

| Screen | default | busy | invalid | ready | unsupported | progress | review | Requirements |
|---|---|---|---|---|---|---|---|---|
| How it works (`help`) | [✅](dialogs/help/default.html) | ➖ | ➖ |  |  |  |  | `L2-014`, `L2-015`, `L2-017`, `L2-018`, `L2-019` |
| On-device AI (`model`) | [✅](dialogs/model/default.html) | [✅](dialogs/model/busy.html) | ➖ | [✅](dialogs/model/ready.html) | [✅](dialogs/model/unsupported.html) | [✅](dialogs/model/progress.html) |  | `L2-002`, `L2-003`, `L2-004`, `L2-012`, `L2-017`, `L2-018`, `L2-019` |
| Replace draft (`replace`) | [✅](dialogs/replace/default.html) | ➖ | ➖ |  |  |  |  | `L2-001`, `L2-022`, `L2-017`, `L2-018`, `L2-019` |
| Start over (`discard`) | [✅](dialogs/discard/default.html) | ➖ | ➖ |  |  |  | [✅](dialogs/discard/review.html) | `L2-013`, `L2-015`, `L2-017`, `L2-018`, `L2-019` |

### Notifications

| Screen | info | success | warning | danger | with-action | persistent | Requirements |
|---|---|---|---|---|---|---|---|
| Draft feedback (`draft-notice`) | [✅](notifications/draft-notice/info.html) | [✅](notifications/draft-notice/success.html) | [✅](notifications/draft-notice/warning.html) | [✅](notifications/draft-notice/danger.html) | [✅](notifications/draft-notice/with-action.html) | [✅](notifications/draft-notice/persistent.html) | `L2-001`, `L2-002`, `L2-012`, `L2-017`, `L2-018`, `L2-019` |
| Summary feedback (`summary-notice`) | ➖ | [✅](notifications/summary-notice/success.html) | ➖ | [✅](notifications/summary-notice/danger.html) |  |  | `L2-011`, `L2-015`, `L2-025`, `L2-017`, `L2-018`, `L2-019` |

<!-- coverage:end -->
