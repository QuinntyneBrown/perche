# Prepare a proposal

## Overview

The draft holds the English idea, plan or decision that starts a perche interview. An author can adapt an example or take the text to another device even when local interviewing is unavailable.

## Description

The textarea `#idea` in `index.html` owns the exact text. The support callback updates controls independently. In `app.js`, `submitIdea()` checks for whitespace and returns focus on failure. The field and `begin()` enforce 4,000 UTF-16 units before trimming the submitted copy.

The design extends the current replacement dialog with a temporary snapshot of original text. The Idea, Plan and Decision examples cover tool lending, six-week cycles and a lower salary for a leadership role. Switching untouched examples preserves the snapshot. Restoring or editing clears it.

The design moves the existing `copy()` action onto Draft for every nonblank value. It passes the raw field value to the clipboard and reports success only after the write resolves.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-001` | `L1-001` | The composer must accept English free text without waiting for the support check. |
| `L2-002` | `L1-001` | Copy draft must be independent of model availability. |
| `L2-022` | `L1-001` | Draft must offer editable examples under Or try an example. |

## Diagrams

The author uses perche to prepare a proposal. The page writes explicitly selected text through the system clipboard.

![System context — Prepare a proposal](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Prepare a proposal](diagrams/c4-container.png)

`index.html` handles the interaction. `app.js` coordinates examples and copy.

![Components — Prepare a proposal](diagrams/c4-component.png)

The composer keeps reversible edits separate from the trimmed proposal that starts an interview.

![Class structure — Prepare a proposal](diagrams/class-structure.png)

The support result leaves edits intact. A blank submission returns focus without starting work.

![Sequence for validate — Prepare a proposal](diagrams/sequence-validate.png)

An untouched example leaves the original draft recoverable.

![Sequence for replace — Prepare a proposal](diagrams/sequence-replace.png)

Clipboard denial leaves the original text available for manual selection.

![Sequence for copy — Prepare a proposal](diagrams/sequence-copy.png)
