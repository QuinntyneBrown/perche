# Reopen a decision

## Overview

The decision map shows the original proposal and the status of each choice across rounds. Reopening a settled choice also reopens answers that rely on it, so an author can reconsider one branch independently.

## Description

The design adds a map to `showRound()` in `ui.js`. Its numerator counts settled answers. Its denominator excludes retired topics. Each row shows an answer, current number, missing prerequisite names or a retirement label. The reply tally remains separate.

The design extracts the dependency walk from `revise()` in `interview.js`. Starting with the selected ID, the walk adds each decision with a prerequisite in the set until the set stops growing. The preview counts other settled members once. Reopen removes affected answers and sources, clears the summary and recomputes `frontier()`. Buyer resumes its original number. Price and offer wait. Independent budget remains settled.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-023` | `L1-004` | The decision map must show the draft and distinguish progress across the interview from answers entered in this round. |

## Diagrams

The author uses perche to reopen a decision. The page updates the decision map through the browser DOM.

![System context — Reopen a decision](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Reopen a decision](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` commits a reopened branch.

![Components — Reopen a decision](diagrams/c4-component.png)

The map reads totals and affected IDs from the same graph used to select questions.

![Class structure — Reopen a decision](diagrams/class-structure.png)

A retired topic stays visible outside the progress total.

![Sequence for inspect — Reopen a decision](diagrams/sequence-inspect.png)

The preview and reset use the same set of dependent IDs.

![Sequence for reopen — Reopen a decision](diagrams/sequence-reopen.png)
