# perché designs

[Play the interview](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=fBerpamiJ59wYGfK8bfc3h) · [Desktop canvas](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=7xNwZeG3PducVyKJeZe8MU) · [Phone walkthrough](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=uBM51JckAURwCARCnmrm1V) · [Design manual](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=e1NFqakT8UtWUsvMMQiXDD) · [Project](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G)

Use a Magic Patterns account with project access. Play runs a scripted English interview. Screen controls show fixed moments, including errors that are hard to trigger on demand. Use fictional text. The [brief](project-brief.md) calls for local inference through the browser’s Prompt API, with no account, remote model or online research. Setup, progress and responses here are simulations. The intended site is `perche.dev`.

**Try the decision order.** Choose **A paid newsletter**, then **Download the model**. Add a sentence during setup, keeping the word “newsletter”. Start the interview when ready. Answer only the reader question with “Schools” and send. The time budget stays open. Answer it with “yes” to unlock price. Accept the price and launch test. In Review, change the reader, choose **Ask me again** and check that the budget remains settled. Review the revised outcome before confirming.

For the original tool-lending example, choose **Neighbours lending each other tools** and answer **Who pays** with “Free for everyone”. Running costs replace loan pricing. The plan and decision examples cover a team’s work cycle and a change in salary.

## Where to look

| Open | Inspect | Controls |
| --- | --- | --- |
| [Draft](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=sqDM9dDcVrnvjzBPJ27Eaj) | Compose, use an example, set up local AI, copy or recover | `state`, `progress`, `draft`, `theme` |
| [Interview](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=mgaqPyf4iaHoLEpP1NwQn2) | Current questions, map, earlier answers, follow-ups, generation and recovery | `state`, `example`, `round`, `theme` |
| [Review](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=t2zKxSQRHyRadp5HchT2Yc) | Summary, evidence gaps, corrections, confirmation and export | `state`, `example`, `theme` |
| [Build plan](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=kyxsBpfoy7Y8fiRCeV7wGa) | Copy five prompts one stage at a time | `state`, `offer`, `theme`, `clipboard` |
| [Contact](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=s8XzqYH6B8yrSTa41r816Q) | Check, edit and send a request for help | `state`, `theme` |
| [Phone walkthrough](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=uBM51JckAURwCARCnmrm1V) | Three rows of six 390 × 844 views, including dark error and fallback states | Open a view or resize the live design |
| [Play](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=fBerpamiJ59wYGfK8bfc3h) | Complete transitions with editable inputs | Set `browser` to ready, needs download, already downloading, unsupported, unavailable, insecure or check failed. Choose a one-time interruption with `download` or `model`. Set `clipboard` to denied for manual copy. |

Open the [offline HTML gallery](mocks/index.html) from disk to inspect all 84 states and the [design manual](mocks/pages/manual/default.html). Choose **Try the interview** for a scripted walkthrough. The [coverage table](mocks/README.md#coverage) maps the files to requirements. Add `?theme=dark&chrome=0` to a state URL for an unobstructed dark view.

## Identity and components

[Open the design manual](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=e1NFqakT8UtWUsvMMQiXDD) · [Inspect the component sheet](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=xq5PWhz9CjomrReXh6XL27) · [Get the CSS](assets/perche.css)

| Placement | Use on light | Use on dark | Minimum width |
| --- | --- | --- | --- |
| Full signature for the app header | [![perché](assets/logo-light.svg)](assets/logo-light.svg) | [Reversed signature](assets/logo-dark.svg) | 104 px |
| Symbol for compact spaces | [Eight strokes](assets/mark-light.svg) | [Reversed symbol](assets/mark-dark.svg) | 16 px |
| Name for text-led layouts | [Wordmark](assets/wordmark-light.svg) | [Reversed name](assets/wordmark-dark.svg) | 72 px |

The eight strokes lean seven degrees to the left. Keep half a symbol of space around each signature. The lowercase letters are outlined from [Newsreader](../web/fonts/newsreader-LICENSE.txt) at weight 600 with adjusted spacing. Each file stands alone. Use the accessible name “perché” once per signature.

Apply `.pc` to the surface and `data-mode="dark"` to that same element for the alternate palette. The manual’s moon switches themes. Use Newsreader for decisions and questions, [DM Sans](../web/fonts/dm-sans-LICENSE.txt) for actions and explanations. The [bundled fonts](../web/style.css) work locally. Green marks decisions, yellow highlights an idea, blue marks focus and rust accompanies an error message. The sheet shows spacing, control sizes, field validation, buttons and motion.

## Screen and dialog index

Select a screen, then choose the named **state**. Each state supports light and dark mode and resizes to the viewport. In Play, open **How it works** from any stage and **Model details** from Draft.

| Surface | States | Behaviour |
| --- | --- | --- |
| [Composer](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=sqDM9dDcVrnvjzBPJ27Eaj) | `checking`, `empty`, `filled`, `focus`, `invalid`, `limit` | Keep writing during the probe. Block whitespace, focus the field and cap at 4,000 units. |
| [Help and replacement dialogs](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=sqDM9dDcVrnvjzBPJ27Eaj) | `help`, `replace`, `undo`, `restored` | Explain privacy and shortcuts. Keep or replace original text, then offer undo until the first edit. |
| [Setup and status dialogs](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=sqDM9dDcVrnvjzBPJ27Eaj) | `checking details`, `consent`, `progress details`, `ready details`, `support details` | Inspect the probe, data cost, ongoing setup, eligibility and support guidance. Back or Escape dismisses without authorizing a download. |
| [Setup beside the draft](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=sqDM9dDcVrnvjzBPJ27Eaj) | `download`, `downloading`, `finishing`, `cancelled`, `failed`, `ready` | Explicit download, named progress bar, stop, connection and storage guidance, retry and separate start. |
| [Support and copy](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=sqDM9dDcVrnvjzBPJ27Eaj) | `unsupported`, `unavailable`, `insecure`, `check failed`, `copied`, `manual` | Distinguish missing API, model, secure context and failed probe. Offer device details, recheck and manual selection. |
| [First turn](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=mgaqPyf4iaHoLEpP1NwQn2) | `starting`, `start error`, `first` | Show the submitted draft while reading. Offer retry or return to edit if local AI fails. |
| [Current round](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=mgaqPyf4iaHoLEpP1NwQn2) | `default`, `focus`, `accepted`, `custom`, `limit`, `invalid` | Count replies separately from settled decisions. Restore unsent custom text on Change. Limit each answer to 2,000 units. Block all-blank submission. |
| [Map and branches](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=mgaqPyf4iaHoLEpP1NwQn2) | `map`, `original`, `partial`, `follow-up`, `rejected`, `free`, `reopened`, `last` | Inspect prerequisites, retired topics and the original draft. Keep question numbers stable. A rejection changes the proposal. A gap blocks only decisions that depend on it. |
| [Turn feedback](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=mgaqPyf4iaHoLEpP1NwQn2) | `thinking`, `stopped`, `failed`, `malformed`, `quota` | Lock duplicate sends, expose Stop, explain failure or limits and retry with the retained answers. |
| [Start over dialog in Interview](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=mgaqPyf4iaHoLEpP1NwQn2) or [Review](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=t2zKxSQRHyRadp5HchT2Yc) | `discard` | Keep going preserves pending text. Clear answers returns to the original draft. |
| [Shared understanding](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=t2zKxSQRHyRadp5HchT2Yc) | `review`, `simple`, `retired` | Show the proposal, trade-off, each decision and its source. Omit empty groups. Separate retired topics and untested claims. |
| [Correction](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=t2zKxSQRHyRadp5HchT2Yc) | `edit`, `invalid`, `unclear`, `limit`, `changed`, `kept`, `new question` | Cancel or save a definite answer. Keep or revisit dependent answers. A required new question replaces confirmation with Answer now. |
| [Confirmed summary](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=t2zKxSQRHyRadp5HchT2Yc) | `confirmed`, `copied`, `manual` | Only explicit confirmation locks the answers. Copy the draft, decisions and outstanding tests, select manually, withdraw approval or start a blank draft. One line below the summary offers a build plan. |
| [Build plan](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=kyxsBpfoy7Y8fiRCeV7wGa) | `default`, `next`, `last`, `settled`, `copied all`, `manual`, `manual all` | Show the first unchecked claim, then one open prompt. Copying opens the next stage. Back to summary and the browser’s Back button keep the confirmed result. |
| [Offer of help](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=kyxsBpfoy7Y8fiRCeV7wGa) | `offer`: `open`, `paused`, `off` | End the plan with one button, a note that no projects are being taken, or nothing. The gallery also shows a blocked tab. |
| [Contact](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=s8XzqYH6B8yrSTa41r816Q) | `default`, `empty`, `removed`, `invalid`, `sending`, `failed`, `sent`, `paused`, `off` | Show everything that will be sent. Send only on request, keep every field after a failure and confirm the reply address. The gallery also shows a summary over the limit. |

## Flow audit

The [interview journeys](journeys.md) below trace to the [acceptance criteria](specs/L2.md). The numbers in the last column are L2 suffixes. These are design outcomes. Implementation and native model checks are tracked [separately](detailed-designs/verification.md).

| Journey | What to verify in the design | L2 |
| --- | --- | --- |
| Stress-test a proposal privately | Help explains device-only operation, English, no external lookup and tab lifetime. No sign-in appears in the interview. | 014–016 |
| Test an assumption | A newsletter preorder tests demand. Review labels unverified claims and pairs them with tests. | 005 |
| Resolve decisions in order | Reader and budget appear together. Neither price nor the launch test appears as a question early. | 007 |
| Choose an answer | Mix Yes, typed “yes” and original text. Change restores the prior draft reply. | 006 |
| Change direction | A different reader changes the price prompt. Free loans retire the price and introduce funding. | 009 |
| Resolve gaps | Leave one blank, reject another and settle a third. Only open questions return. | 007–008 |
| Inspect interview progress | Check the tally, prerequisites and affected count before reopening a settled answer. | 023 |
| Review the outcome | Check each answer against its source and compare the summary with the original proposal. | 010 |
| Correct a decision | Revise the reader. Revisit price and launch in order while keeping the independent budget. | 011, 024 |
| Confirm and keep the result | Choose **Yes, confirm this** when satisfied. Check that the copy includes the draft, decisions and outstanding tests. | 011, 025 |
| Get a build plan | Copy the first prompt, check that the next opens, return to the summary and reopen the plan at the same stage. A correction discards it. | 027–030 |
| Ask for help | Open the contact page from the plan, edit or remove the summary, then send. A failure keeps the text. | 031–035 |
| Recover a failed interview | Start error, invalid output, failed follow-up and length limits leave the last valid exchange available. | 012, 016 |
| Draft an idea | Compose during checking, test blank input and check the character limit. | 001 |
| Check device support | Recheck a failed probe. Compare a missing API with a missing model. | 003 |
| Set up local AI | Only an explicit choice starts setup. Continue typing and start separately once ready. | 004 |
| Retry setup | Interrupt at 64%, edit the retained draft and retry. | 012 |
| Continue on another device | Copy exact multiline text. Denied access gives selection instructions. | 002 |
| Stop a pending turn | Stop download, Back to draft and Stop return control without advancing. | 013, 020 |
| Interview by keyboard | Tab and Shift+Tab move focus. Enter and Space activate buttons. Plain Enter adds a line. Ctrl or ⌘ + Enter submits. Escape dismisses dialogs and cancels edits. | 018 |
| Interview with a screen reader | Visible numbered labels identify replies. Live regions announce status and alerts. Focus moves to each heading or returns to the dialog trigger. | 019 |
| Interview on a small screen | Below 1,024 px the map collapses above questions and the draft precedes review. Below 576 px stack actions. Keep the bottom controls reachable while scrolling. | 017 |
| Start fresh | Clearing answers keeps the draft. Start a new draft after confirmation clears both. Reloading clears the tab. | 013, 015 |
| Correct a confirmed result | Choose **Make a correction**, check that all answers remain editable and confirm again. | 025 |
| Try an example | Replace multiline text with an example and restore the exact draft. | 022 |

**Verification.** Magic Patterns type checking and builds passed. The portable design was exercised with the project’s desktop and phone Playwright fixtures. The layout pass checked 64 screen states and the manual at all 13 widths in L2, from 320 to 1,440 px. The build plan and contact page were added on 25 December 2026 and are checked at the same widths. Keyboard, setup retry, decision order, revision, confirmation, clipboard denial and automated accessibility samples in both themes passed. The repository suite separately checks the application. Live generation, actual downloads, spoken screen-reader output and performance budgets remain outside this simulated design audit (020–021).
