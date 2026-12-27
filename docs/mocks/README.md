# perché HTML mocks

Open [the gallery](index.html) from disk with JavaScript enabled. Keep `docs/` and `web/fonts/` together. **Try the interview** starts at model setup. The 27 Draft, 23 Interview, 14 Review, 10 Build plan and 10 Contact links open fixed states from the [design index](../designs.md). The [design manual](pages/manual/default.html) and nine additional examples bring the set to 94 snapshots across 12 screen groups.

## Cast and catalog

One author and a scripted interviewer share the current tab. The examples cover a neighbourhood tool library, six-week team cycles, a smaller salary for a leadership role and a paid newsletter. Custom drafts use a general decision script. No dates, accounts or external services are needed.

- **Try a partial answer.** Choose the newsletter in [Setup](pages/draft/setup.html). Start the simulated download and edit the draft, keeping the word “newsletter”. Start the interview separately. Answer only First reader with “Schools”. Send, answer Time budget with “yes”, then accept the price and launch test. In Review change the reader and choose **Ask me again**. The budget stays settled.
- **Try a different branch.** In [Review](pages/review/default.html) change Who pays to “Free for everyone”. The price retires and **Answer now** leads to running costs. Confirm explicitly to unlock copying. **Make a correction** withdraws confirmation.
- **Copy a build plan.** Open the [confirmed summary](pages/review/confirmed.html) and choose **Get a build plan**. The renderer copies the prompt templates from [web/plan.js](../../web/plan.js), so the gallery shows the product’s own text.
- **Ask for help.** Choose **Talk to Quinn** at the end of the [offer](pages/plan/offer.html). The form works like the product, but nothing leaves the page.
- **Inspect a recovery.** Open [Interrupted download](pages/draft/interrupted.html), [Invalid model output](pages/interview/malformed.html) or [Manual copy](notifications/summary-notice/danger.html). Use the state menu beside **Gallery** to switch starting points. Opening a file resets the example.
- **Use the keyboard.** Tab moves between controls. Enter inserts a line in text. Ctrl or ⌘ + Enter starts, sends or saves. Escape dismisses a dialog or cancels a correction. Press T outside a field to switch palettes. Add `?theme=dark&chrome=0` to hide the mock navigation in a dark view. Use `?theme=light` to force light mode.

## Open questions and assumptions

- The [brief](../project-brief.md) defines one local route. There is no sign-in, hosted error page, billing flow or notification centre. The contact page is the only one that sends anything in the product. Notices appear in context. Question text comes from the scripted examples. Setup, progress, delays and errors are simulated. Device eligibility and model quality require separate checks in the application.
- Use fictional text. The walkthrough keeps edits in memory and clears them on reload. Opening a busy snapshot pauses it for inspection. A user-initiated action in the walkthrough runs the transition. Opening a copied snapshot leaves the clipboard alone. Choosing **Copy** requests a local write and falls back to manual selection on denial.
- The [manifest](manifest.json) retains earlier filenames for bookmarks. A `design` entry maps a filename to its Magic Patterns state when the names differ. For example, `draft/interrupted` shows Draft → failed, while `draft/failed` shows Interview → start error. The coverage matrix below uses filenames. The gallery uses the design names.
- The [design system](../design-system/index.html) supplies the gallery tokens and component styles extracted from the [brand sheet](../assets/perche.css). SVGs and bundled [DM Sans](../../web/fonts/dm-sans-LICENSE.txt) and [Newsreader](../../web/fonts/newsreader-LICENSE.txt) are shared. The renderer embeds the two SVG masks because local browsers can block cross-file masks. The component samples in the manual illustrate visual states. Use the interview for interactive controls.

## Comparison and verification

Compared the three linked screens in [Magic Patterns](../designs.md#where-to-look) with the gallery in the repository’s Playwright projects. Used the screen sources with the same local fonts for the full comparison, plus live previews for the main screens. With mock navigation hidden, all 64 light states at that time matched the measured document heights and positions and sizes of headings, panels, fields, dialogs, sidebars and action bars at 1280 × 900 and 390 × 844. Minor icon and glyph rendering differences remain. Fixes included the phone map’s initial state, clipboard fallback height, progress alignment and theme icons.

Checked both themes across the [L2 widths](../specs/L2.md), plus 360 and 1280 px. Automated accessibility checks cover Draft, Interview, Review, Build plan and Contact in both themes. Manual screen-reader output, physical phones, real model downloads and generation quality remain outside this mock review.

Run these commands at the repository root with the [test prerequisites](../../README.md#testing).

```sh
node docs/mocks/render.mjs --check
python .agents/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks
npm run check
```

To make fresh captures, set the environment variable `CAPTURE` to `1` and run `npm run test:browser -- mocks.spec.js --grep "offline gallery"`. Playwright writes the captures under `test-results/`.

Edit the shared templates in `assets/views.js`, fixture copy in `assets/examples.js`, transitions in `assets/interview.js` and event handlers in `assets/mock.js`. Run `node docs/mocks/render.mjs` to regenerate the HTML and masks. After a manifest change run the coverage command with `--write` between two renderer runs so the project gallery replaces the checker’s generic index.

## Coverage

<!-- coverage:start -->

Legend: ✅ mock exists · ➖ not applicable (reason in manifest) · ❌ missing

### Pages

| Screen | default | loading | empty | error | plan | decision | invalid | limit | setup | downloading | finishing | interrupted | unsupported | starting | failed | cancelled | launch | idea | focus | ready | unavailable | insecure | first | map | accepted | custom | partial | follow-up | free | reopened | last | stopped | original | rejected | malformed | quota | edit | changed | kept | new-question | retired | simple | confirmed | unclear | next | settled | copied-all | manual | manual-all | offer | paused | blocked | removed | sending | sent | off | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Draft (`draft`) | [✅](pages/draft/default.html) | [✅](pages/draft/loading.html) | [✅](pages/draft/empty.html) | [✅](pages/draft/error.html) | [✅](pages/draft/plan.html) | [✅](pages/draft/decision.html) | [✅](pages/draft/invalid.html) | [✅](pages/draft/limit.html) | [✅](pages/draft/setup.html) | [✅](pages/draft/downloading.html) | [✅](pages/draft/finishing.html) | [✅](pages/draft/interrupted.html) | [✅](pages/draft/unsupported.html) | [✅](pages/draft/starting.html) | [✅](pages/draft/failed.html) | [✅](pages/draft/cancelled.html) | [✅](pages/draft/launch.html) | [✅](pages/draft/idea.html) | [✅](pages/draft/focus.html) | [✅](pages/draft/ready.html) | [✅](pages/draft/unavailable.html) | [✅](pages/draft/insecure.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-003`, `L2-004`, `L2-012`, `L2-013`, `L2-014`, `L2-015`, `L2-017`, `L2-018`, `L2-019`, `L2-022` |
| Interview (`interview`) | [✅](pages/interview/default.html) | [✅](pages/interview/loading.html) | ➖ | [✅](pages/interview/error.html) |  |  | [✅](pages/interview/invalid.html) | [✅](pages/interview/limit.html) |  |  |  |  |  |  |  |  |  |  | [✅](pages/interview/focus.html) |  |  |  | [✅](pages/interview/first.html) | [✅](pages/interview/map.html) | [✅](pages/interview/accepted.html) | [✅](pages/interview/custom.html) | [✅](pages/interview/partial.html) | [✅](pages/interview/follow-up.html) | [✅](pages/interview/free.html) | [✅](pages/interview/reopened.html) | [✅](pages/interview/last.html) | [✅](pages/interview/stopped.html) | [✅](pages/interview/original.html) | [✅](pages/interview/rejected.html) | [✅](pages/interview/malformed.html) | [✅](pages/interview/quota.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-005`, `L2-006`, `L2-007`, `L2-008`, `L2-009`, `L2-010`, `L2-012`, `L2-013`, `L2-016`, `L2-017`, `L2-018`, `L2-019`, `L2-020`, `L2-023` |
| Review (`review`) | [✅](pages/review/default.html) | [✅](pages/review/loading.html) | ➖ | [✅](pages/review/error.html) |  |  | [✅](pages/review/invalid.html) | [✅](pages/review/limit.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/review/edit.html) | [✅](pages/review/changed.html) | [✅](pages/review/kept.html) | [✅](pages/review/new-question.html) | [✅](pages/review/retired.html) | [✅](pages/review/simple.html) | [✅](pages/review/confirmed.html) | [✅](pages/review/unclear.html) |  |  |  |  |  |  |  |  |  |  |  |  | `L2-010`, `L2-011`, `L2-015`, `L2-016`, `L2-017`, `L2-018`, `L2-019`, `L2-024`, `L2-025`, `L2-027` |
| Build plan (`plan`) | [✅](pages/plan/default.html) | ➖ | ➖ | ➖ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/plan/last.html) |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/plan/next.html) | [✅](pages/plan/settled.html) | [✅](pages/plan/copied-all.html) | [✅](pages/plan/manual.html) | [✅](pages/plan/manual-all.html) | [✅](pages/plan/offer.html) | [✅](pages/plan/paused.html) | [✅](pages/plan/blocked.html) |  |  |  |  | `L2-015`, `L2-017`, `L2-018`, `L2-019`, `L2-027`, `L2-028`, `L2-029`, `L2-030`, `L2-031`, `L2-032` |
| Contact (`contact`) | [✅](pages/contact/default.html) | ➖ | [✅](pages/contact/empty.html) | ➖ |  |  | [✅](pages/contact/invalid.html) | [✅](pages/contact/limit.html) |  |  |  |  |  |  | [✅](pages/contact/failed.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/contact/paused.html) |  | [✅](pages/contact/removed.html) | [✅](pages/contact/sending.html) | [✅](pages/contact/sent.html) | [✅](pages/contact/off.html) | `L2-015`, `L2-017`, `L2-018`, `L2-019`, `L2-031`, `L2-032`, `L2-033` |
| Identity and components (`manual`) | [✅](pages/manual/default.html) | ➖ | ➖ | ➖ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-017`, `L2-018`, `L2-019` |

### Dialogs

| Screen | default | busy | invalid | ready | unsupported | progress | review | Requirements |
|---|---|---|---|---|---|---|---|---|
| How it works (`help`) | [✅](dialogs/help/default.html) | ➖ | ➖ |  |  |  |  | `L2-014`, `L2-015`, `L2-017`, `L2-018`, `L2-019` |
| On-device AI (`model`) | [✅](dialogs/model/default.html) | [✅](dialogs/model/busy.html) | ➖ | [✅](dialogs/model/ready.html) | [✅](dialogs/model/unsupported.html) | [✅](dialogs/model/progress.html) |  | `L2-002`, `L2-003`, `L2-004`, `L2-012`, `L2-017`, `L2-018`, `L2-019` |
| Replace draft (`replace`) | [✅](dialogs/replace/default.html) | ➖ | ➖ |  |  |  |  | `L2-001`, `L2-017`, `L2-018`, `L2-019`, `L2-022` |
| Start over (`discard`) | [✅](dialogs/discard/default.html) | ➖ | ➖ |  |  |  | [✅](dialogs/discard/review.html) | `L2-013`, `L2-015`, `L2-017`, `L2-018`, `L2-019` |

### Notifications

| Screen | info | success | warning | danger | with-action | persistent | restored | Requirements |
|---|---|---|---|---|---|---|---|---|
| Draft feedback (`draft-notice`) | [✅](notifications/draft-notice/info.html) | [✅](notifications/draft-notice/success.html) | [✅](notifications/draft-notice/warning.html) | [✅](notifications/draft-notice/danger.html) | [✅](notifications/draft-notice/with-action.html) | [✅](notifications/draft-notice/persistent.html) | [✅](notifications/draft-notice/restored.html) | `L2-001`, `L2-002`, `L2-012`, `L2-017`, `L2-018`, `L2-019` |
| Summary feedback (`summary-notice`) | ➖ | [✅](notifications/summary-notice/success.html) | ➖ | [✅](notifications/summary-notice/danger.html) |  |  |  | `L2-011`, `L2-015`, `L2-017`, `L2-018`, `L2-019`, `L2-025` |

<!-- coverage:end -->
