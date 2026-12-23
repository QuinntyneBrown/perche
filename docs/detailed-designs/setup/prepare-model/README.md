# Prepare the local model

## Overview

The local model is the browser facility that generates interview questions on the device. A support check identifies whether the browser can run it. The author controls installation and the first interview separately.

## Description

In `app.js`, `checkSupport()` calls `availability()` in `model.js` with English text input and output options. A missing API or unavailable model leads to copy, compatibility guidance and recheck. Guidance covers browser, operating system, storage and hardware. An unknown result or rejection offers another probe.

The design separates download from `interview()`, which currently creates a session and prompts in one operation. A new setup handler calls `LanguageModel.create()` directly on consent, even with an empty draft. It explains the one-time download and local processing before consent.

The monitor rounds `loaded × 100` into a named progress bar beside the editable field. An existing download shows status without a creation request. Availability alone supplies no percentage. Setup destroys its session on completion and enables a separate start action. Start validates the latest draft and opens Interview with the draft and a reading status.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-003` | `L1-002` | The page must query LanguageModel availability for English text without creating a session. |
| `L2-004` | `L1-002` | The browser must receive a download request only after explicit consent. |

## Diagrams

The author uses perche to prepare the local model. The page checks readiness and requests installation through the browser Prompt API.

![System context — Prepare the local model](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Prepare the local model](diagrams/c4-container.png)

`index.html` handles the interaction. `app.js` separates download from start.

![Components — Prepare the local model](diagrams/c4-component.png)

Setup tracks progress separately from the support result. Only explicit actions request sessions.

![Class structure — Prepare the local model](diagrams/class-structure.png)

The probe selects an action without sending draft text.

![Sequence for probe — Prepare the local model](diagrams/sequence-probe.png)

Download completion returns control to the author before the first question.

![Sequence for install — Prepare the local model](diagrams/sequence-install.png)
