# Retry interrupted work

## Overview

A turn is one attempt to produce a round or review. A failed download or turn leaves the last successful interview and the latest unsent text available for another attempt.

## Description

The `generate()` function in `app.js` holds a candidate separately from committed state. The `interview()` adapter in `model.js` allows one repair for invalid output. A rejected operation returns control to the page. The form retains its fields until a valid result replaces it.

The design distinguishes download, first turn and later turn errors. A download failure keeps the last percentage and suggests checking connection and storage. A first failure shows the draft with retry and Back to draft. Send again rebuilds a later candidate from retained replies and committed decisions. Each retry reads fresh edits and creates a new session.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-012` | `L1-006` | The app must preserve the last valid state and editable inputs across failed attempts. |

## Diagrams

The author uses perche to retry interrupted work. The page retries a failed operation through the browser Prompt API.

![System context — Retry interrupted work](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Retry interrupted work](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` owns the last valid state.

![Components — Retry interrupted work](diagrams/c4-component.png)

The candidate remains disposable until validation succeeds.

![Class structure — Retry interrupted work](diagrams/class-structure.png)

A failed download retains its last reported progress beside the editable draft.

![Sequence for resume download — Retry interrupted work](diagrams/sequence-resume-download.png)

Only a successful retry replaces the current form.

![Sequence for retry turn — Retry interrupted work](diagrams/sequence-retry-turn.png)
