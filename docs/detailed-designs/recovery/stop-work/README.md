# Stop or clear work

## Overview

Stopping releases the active operation while preserving editable text. Clearing answers starts another interview from the original draft. Starting a new draft after confirmation clears the entire exchange.

## Description

The `active` controller in `app.js` identifies the sole operation with permission to commit. The design extends the existing cancellation handler to Stop download, Back to draft and Stop. Each aborts the signal and releases ownership immediately. The adapter destroys a late session even after ownership changes.

The design splits `reset()` into two outcomes. Keep going dismisses the dialog without touching pending fields. Clear answers restores the original proposal after dropping replies, decisions and review state. Start a new draft also removes the proposal and example snapshot.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-013` | `L1-006` | Cancellation must isolate abandoned work from later attempts. |

## Diagrams

The author uses perche to stop or clear work. The page signals cancellation through the browser’s `AbortController`.

![System context — Stop or clear work](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Stop or clear work](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` controls request ownership.

![Components — Stop or clear work](diagrams/c4-component.png)

The controller compares request identity before applying progress, results, errors or cleanup.

![Class structure — Stop or clear work](diagrams/class-structure.png)

An abandoned operation loses permission to change the page immediately.

![Sequence for stop — Stop or clear work](diagrams/sequence-stop.png)

The reset action determines whether the proposal survives.

![Sequence for clear — Stop or clear work](diagrams/sequence-clear.png)
