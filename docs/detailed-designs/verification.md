# Requirement and verification matrix

> This matrix describes the implementation at `21244f0`. For current acceptance criteria and numbering, use [L2](../specs/L2.md) and the [traceability table](../specs/L1.md#traceability).

Each row links a [product requirement](../specs/L1.md) to its [engineering requirement](../specs/L2.md), primary design section and prerequisite design IDs. Numbers in the final column match the source acceptance criteria in order. Read down by parent for coverage or look up an engineering ID to find its owner. Dependencies describe implementation order, independent of the user's decision graph. Privacy and validation apply throughout.

| Parent | Requirement | Design | Needs (L2 suffix) | Acceptance cases and expected results |
| --- | --- | --- | --- | --- |
| L1-001 | L2-001 | [Composer](README.md#entry-and-setup) | 015 | 1. Delay probe and retain latest multiline edit. 2. Reject blanks with zero creates. 3. Accept 4,000 units and block 4,001. |
| L1-001 | L2-002 | [Clipboard](README.md#entry-and-setup) | 001, 003 | 1. Compare unsupported copy byte for byte including newlines without inference. 2. Deny permission and verify instructions and selectable draft. |
| L1-002 | L2-003 | [Probe](README.md#entry-and-setup) | 014 | 1. Stub all three usable statuses and check distinct actions. 2. Remove API or return unavailable and inspect guidance and recheck. 3. Reject or return unknown then retry successfully with draft intact. |
| L1-002 | L2-004 | [Consent](README.md#entry-and-setup) | 001, 003 | 1. Dismiss explanation with zero creates. 2. Approve once and count one create with 25% then 75% progress. 3. Resolve setup and inspect first prompt without resubmission. |
| L1-003 | L2-005 | [Instructions](decisions.md#decision-protocol) | 014 | 1. Check live demand challenge for uncertainty and actionable preorder test. 2. Retain designers and reject invented figures, external claims, repetition or personal criticism. |
| L1-003 | L2-006 | [Proposal](decisions.md#contract-and-ownership) | 005, 016 | 1. Count numbered titles, questions, recommendations and fields from 1 to N. 2. Mix accept button and typed yes and compare two distinct answers. |
| L1-004 | L2-007 | [Frontier](decisions.md#from-input-to-a-committed-round) | 016 | 1. Shuffle plan and get buyer and budget exactly once. 2. Resolve buyer then budget and check price appears only after both. 3. Wait and submit blanks with no prompt. |
| L1-004 | L2-008 | [Follow-up](decisions.md#from-input-to-a-committed-round) | 006, 007 | 1. Mix yes, no and blank and require one settlement, a changed proposal and an open item. 2. Clarify vague input under same ID with downstream work blocked. 3. Accept 2,000 units and reject 2,001. |
| L1-004 | L2-009 | [Adaptation](decisions.md#dependency-example) | 008 | 1. Switch to schools and check next question and absence of audience repetition. 2. Retire unseen consumer branch while preserving unrelated open work. |
| L1-005 | L2-010 | [Review gate](decisions.md#from-input-to-a-committed-round) | 009 | 1. Inject premature summary and retain open work without Confirm. 2. Compare completed review against actual decisions and trade-off. |
| L1-005 | L2-011 | [Revision](decisions.md#revision-and-confirmation) | 010, 002 | 1. Change buyer and invalidate summary, price and offer only downstream. 2. Advance clock without approval and inspect absence of automatic transition. 3. Confirm and copy without prompt or request. |
| L1-006 | L2-012 | [Recovery](README.md#turn-lifecycle) | 004, 016 | 1. Fail create then edit and retry with new text. 2. Reject prompt or return two invalid updates and compare fields and graph to prior snapshot. 3. Retry and count one new render. |
| L1-006 | L2-013 | [Cancellation](README.md#turn-lifecycle) | 012 | 1. Abort during setup and prompt then deliver stale progress, success and rejection after retry. Assert no interference. 2. Dismiss reset with fields intact. 3. Discard and inspect next context for old markers. |
| L1-007 | L2-014 | [Local boundary](README.md#runtime-boundaries) | — | 1. Start locally in clean ready profile without sign-in. 2. Check URL, headers and bodies for markers and reject external analytics or inference. 3. Disable API and assert no fallback. |
| L1-007 | L2-015 | [Lifetime](README.md#privacy-and-security) | 014 | 1. Reload and open second tab and require empty state. 2. Scan cookies, web storage, IndexedDB, caches, console, URL and history for idea, reply and summary markers. |
| L1-007 | L2-016 | [Validation](decisions.md#from-input-to-a-committed-round) | 014 | 1. Render hostile handler markup as text with zero execution or fetch. 2. Inject malformed JSON, duplicates, unknown edges, cycles and settled rewrites and verify atomic rejection and at most one repair. 3. Inject approval instructions and verify human gate. |
| L1-008 | L2-017 | [Layout](README.md#presentation-and-access) | 006, 010, 012 | 1. Compare scrollWidth to clientWidth and inspect long tokens in every state. 2. Below 576 check stacking and touch reachability. 3. At larger widths check current questions and controls together without prior rounds. |
| L1-008 | L2-018 | [Focus](README.md#presentation-and-access) | 011, 013 | 1. Complete setup through revision and confirmation with Tab, Shift+Tab, Enter, Space and typing, checking focus rings. 2. Cycle modal focus and Escape to invoker. 3. Reach and activate Cancel while busy. |
| L1-008 | L2-019 | [Feedback](README.md#presentation-and-access) | 017, 018 | 1. Compare visible question labels with accessible names. 2. Hear support, progress, generation and errors without moving focus. 3. Run axe in both themes on composer, round and review with zero serious or critical findings. |
| L1-009 | L2-020 | [Resource limits](README.md#turn-lifecycle) | 013 | 1. Require 19 of 20 busy paints within 200 ms. 2. Activate Continue ten times and count one turn and commit. 3. Across 20 mixed outcomes require zero live sessions after each settles. |
| L1-009 | L2-021 | [Execution](#execution-and-evidence) | 005, 019, 020 | 1. Clean install and run all unit, desktop and phone checks. 2. Record native availability separately without setup. 3. Evaluate live newsletter audience change, evidence, summary and confirmation with text-free results. |

## Execution and evidence

Use Node 22 or newer. Run from the repository root.

```sh
npm ci
npx playwright install chromium --only-shell
npm run check
```

The existing gate runs Node tests for graph and adapter behavior, then Chromium on desktop (1440 × 900) and touch phone (375 × 812) against the static server on port 4174. It includes the issue viewer. Passing this gate does not certify every case above. For future implementation changes, write a failing acceptance test first with the [L2 header](../specs/L2.md#verification-assumptions) and tag each test with its IDs.

- **Unit.** Extend tests/interview.test.js with frozen candidate fixtures and exact ID sets. Exercise a mixed rewrite plus valid change against an already settled answer. Keep the existing newly accepted yes case distinct. In tests/model.test.js use deferred create and prompt promises, separate session counters and an abort-aware monitor. Also force a late resolution that ignores abort.
- **Browser.** Extend tests/app.spec.js with synthetic data and inject the fake model before page scripts. Repeat each UI case at widths 320, 375, 576, 768, 992, 1200 and 1440 with height 812. Include setup, error overlays and revision. Check each accessible name independently because the baseline repeats “Your answer” and puts question text in the description. Include the question number and title in the visible label and name. Verify speech manually with a screen reader.
- **Privacy.** Start listeners before navigation. Inspect request and console values in memory, including during failure and retry. Use separate synthetic markers for each field. Fail with the channel name alone. Exclude interview text from traces, screenshots and persistent reports.
- **Timing.** In foreground unthrottled desktop Chromium hold the fake create promise pending. Mark activation, observe visible busy text and sample the next painted frame using successive animation frames. Count threshold passes across 20 fresh starts. Exclude installation and model time. Count acquisition and destruction by session identity after draining delayed callbacks.
- **Native.** Probe without create and report capability only. On an eligible device separately observe a consented download if needed. With a ready model use the paid newsletter case and change the proposed audience. Check subsequent questions, treatment of unsupported claims, summary fidelity and explicit approval. Record browser version, device class, mode, criterion ID and pass, fail or untested only. An unavailable model leaves live quality untested.

## Trace maintenance

For every L2 heading compare its Traces to parent with the first column and its ordered acceptance numbers with the last column. Require one row per heading, every L1 represented, all section links resolvable and no missing or cyclic prerequisites. This revision covers nine parents, 21 rows and 57 cases. Reconcile changed source wording manually even when counts stay constant.
