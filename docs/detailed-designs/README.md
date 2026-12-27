# perche technical design

perche runs one private English interview in a browser tab. The author drafts a proposal, prepares the local model and starts the interview. The page checks the model’s proposed questions against settled decisions. Only the author can approve the review.

## Feature designs

Each feature describes the target behaviour in the [detailed requirements](../specs/L2.md) and links it to a [product requirement](../specs/L1.md). The tables quote the source wording. The [interface reference](../designs.md) shows the corresponding screens. The [web modules](../../web/) implement this design. The [presentation layer](../../web/round.js) converts interview state into data for the [screen templates](../../web/ui.js).

| Subsystem | Feature | Requirements |
| --- | --- | --- |
| Draft | [Prepare a proposal](draft/prepare-proposal/) | L2-001, L2-002, L2-022 |
| Setup | [Prepare the local model](setup/prepare-model/) | L2-003, L2-004 |
| Interview | [Challenge a proposal](interview/challenge-proposal/) | L2-005, L2-006 |
| Interview | [Answer a round](interview/answer-round/) | L2-007, L2-008, L2-009 |
| Interview | [Reopen a decision](interview/reopen-decision/) | L2-023 |
| Review | [Inspect the summary](review/inspect-summary/) | L2-010 |
| Review | [Correct and confirm decisions](review/correct-and-confirm/) | L2-011, L2-024 |
| Review | [Copy a confirmed summary](review/copy-summary/) | L2-025 |
| Build plan | [Turn a summary into a build plan](plan/build-plan/) | L2-027, L2-028, L2-029, L2-030 |
| Contact | [Send an enquiry](contact/send-enquiry/) | L2-031, L2-032, L2-033, L2-034, L2-035 |
| Recovery | [Retry interrupted work](recovery/retry-operation/) | L2-012 |
| Recovery | [Stop or clear work](recovery/stop-work/) | L2-013 |
| Privacy | [Protect the exchange](privacy/protect-exchange/) | L2-014, L2-015, L2-016 |
| Access | [Navigate the interview](access/navigate-interview/) | L2-017, L2-018, L2-019 |
| Runtime | [Run one turn at a time](runtime/run-turn/) | L2-020 |
| Verification | [Check interview behaviour](verification/check-interview/) | L2-021 |

## Reading the diagrams

The C4 views move from the author and browser services to the deployed page and its modules. Class diagrams describe data and responsibilities, including proposed extensions to JavaScript objects. Sequence diagrams use Frontend for controls and Backend for local logic and browser services. The static host serves files. It receives no interview data. The contact API receives only an enquiry the person has checked and sent.

## Earlier design

The following notes, [decision protocol](decisions.md) and [verification matrix](verification.md) record earlier baselines. The feature designs above supersede them. In particular, download completion waits for an explicit start, a review correction offers a choice about dependent answers, and clearing answers retains the draft.

<details>
<summary>Earlier runtime and interaction notes</summary>

The browser owns one English interview per tab. Each turn is a transaction over a decision graph. A session proposes a change, the page validates it, and only the person can confirm the result. This keeps an interrupted turn disposable and lets the next session start from known decisions.

Read [the decision protocol](decisions.md) for the data contract and [the verification matrix](verification.md) for requirement dependencies and acceptance cases. These designs target the [brief](../project-brief.md) and [L2](../specs/L2.md). The code baseline is `3ce45e7`. Target behavior below includes work still to verify or implement.

## Runtime boundaries

```mermaid
flowchart LR
  Host[Static assets] -->|GET at load| Page
  subgraph Page[Current tab]
    UI[index.html + ui.js] -->|form values| App[app.js]
    App -->|committed state| UI
    App -->|begin / respond / revise / confirm| Rules[interview.js]
    App -->|candidate + signal| Adapter[model.js]
    Adapter -->|context / applyPlan| Rules
    Adapter -->|validated result| App
  end
  Adapter <-->|English text and structured update| LM[Browser LanguageModel]
  LM -->|browser managed setup| Install[Local model installation]
```

The development server serves allowlisted static GET paths under web/. Production needs a secure static origin with the same assets and policy. Localhost supports development. No interview endpoint, application database, identity service or remote fallback is part of the design. Fonts ship with the page. Model installation belongs to the browser and may use the network independently of page requests.

[app.js](../../web/app.js) owns support status, one active AbortController and the last committed state. [ui.js](../../web/ui.js) projects that state and owns unsent form text in the DOM. [interview.js](../../web/interview.js) has no device dependency. [model.js](../../web/model.js) accepts an injectable LanguageModel so the same controller can exercise deterministic and native paths.

## Entry and setup

Mount the textarea before probing. Disable only probe-dependent actions during the check. Preserve exact draft text, including line breaks, for editing and explicit clipboard writes. Reject whitespace and enforce 4,000 UTF-16 units in both the field and begin(). Trim only the submitted copy. On clipboard denial, explain how to dismiss the dialog and select the original text manually.

Call availability() with expectedInputs and expectedOutputs each set to an English text descriptor. Send no draft and never create a session from a probe. Recheck replaces support state alone.

| Result | Controller action |
| --- | --- |
| available | Enable Start interview for submission after validation. |
| downloadable | Explain local storage, data usage and automatic start. Only Download and start authorizes create(). |
| downloading | Identify existing setup. View progress explicitly joins it with a valid draft. |
| missing API or unavailable | Offer copy and recheck. Explain secure context, compatible desktop Chrome, disk space and AI settings. |
| rejection or unknown value | Show check failure and allow another probe. |

Back or Escape closes setup without creating anything. Revalidate the current draft on approval. Call create directly in the gesture handler before yielding. If availability changes and creation fails, recheck before another start and obtain consent for any newly required setup.

## Turn lifecycle

```mermaid
sequenceDiagram
  actor Person
  participant C as Controller
  participant M as Adapter
  participant S as Local session
  participant G as Graph
  Person->>C: Start, approve setup, continue or save revision
  C->>G: Build candidate from committed state and fields
  G-->>C: Candidate
  C->>C: Claim active slot, show busy and focus Cancel
  C->>M: interview(candidate, callbacks, model)
  M->>S: create with signal and monitor
  S-->>M: Progress then ready
  M-->>C: generating()
  loop First prompt and at most one repair on invalid data
    M->>S: prompt with signal and response schema
    S-->>M: JSON text
    M->>G: applyPlan on original candidate
    G-->>M: Next state or validation error
  end
  M->>S: destroy in finally
  M-->>C: Resolve or reject
  alt Still current and valid
    C->>C: Replace state once and render
  else Current failure
    C->>C: Restore fields in place and announce recovery
  else Superseded
    C->>C: Ignore completion
  end
```

Reject a second submit synchronously while active. Disable form, examples and reset during work. Update visible status before awaiting any promise. Report rounded loaded × 100 in a progress element beside the draft. Hide it as soon as generating() signals readiness and use the original candidate without a second click. Keep validation and rendering proportional to the small current exchange where possible. Measure busy paint separately from model latency.

| Event | Recovery and ownership |
| --- | --- |
| Creation or setup rejects | Keep the composer or current form mounted. Suggest checking connection and disk space. Retry reads fresh edits. |
| Prompt rejects or repair fails | Show a generation error. Unlock the exact fields, including partial replies or revision. Retry constructs a new candidate and session. |
| Context quota exceeded | Suggest shortening editable input. Never silently truncate settled answers. If the graph itself exceeds capacity, allow copying text and explicit restart. |
| Cancel | Abort, release the slot immediately and return focus to the input. Ignore stale progress, results, errors and cleanup using signal and request identity. Destroy even a session that resolves after cancellation. Browser installation may continue. |
| Start over | Dismissal preserves the form. Explicit discard removes state, original text, editor, answers, feedback and rendered exchange. Reprobe and focus the empty composer. |

Cleanup may unlock controls only for the owning request. A cancelled session still winding down has no commit rights. The adapter must destroy each acquired session once, including on parse failure. Never retry a device failure automatically.

## Presentation and access

Use a single reading column with the proposal in collapsed details and only the current round or review mounted. Below 576 CSS pixels stack actions and questions. Use shrinking grid tracks, zero minimum inline size for children and overflow-wrap anywhere for long tokens. Constrain dialogs to the viewport with internal vertical scrolling. Keep actions adjacent to their inputs even on desktop.

Use native forms, buttons and a modal dialog. Associate each numbered question with a visible label and a unique textarea ID. Preserve Enter for multiline text and allow Ctrl or Command plus Enter outside IME composition. Keep visible focus in both themes. Trap modal focus until Escape or dismissal, then restore the invoker unless a new stage has opened. Move focus to the new stage heading on success and keep Cancel keyboard reachable throughout work.

Keep a mounted status region for support, progress and generation. Announce errors with an alert and bring feedback into view without rebuilding the form. Avoid announcing each keystroke. Verify actual speech separately from axe.

## Privacy and security

Treat model and user strings as untrusted text nodes or field values. Generate control identifiers locally, use maps for decision lookup and never interpolate text into HTML, URLs, styles or executable attributes. Maintain the page policy with self-only default sources and no connections, form destinations, objects or base overrides. The policy supplements safe rendering because same-origin asset URLs could still leak text.

Keep values out of navigation, logs, storage, caches, analytics and cross-tab messaging. Disable form restoration for sensitive fields and check reload behavior in real browsers. Copy only on an explicit gesture. The clipboard and browser-managed model files outlive the tab by design. Do not promise erasure of user copies or protection from privileged extensions. Surface fixed error messages instead of raw model output or exception details.

</details>
