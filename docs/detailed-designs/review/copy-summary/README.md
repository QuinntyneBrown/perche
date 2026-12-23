# Copy a confirmed summary

## Overview

Confirmation marks a review as approved in the current tab. The author can copy the approved result before leaving or withdraw approval to correct an answer.

## Description

The design changes the output assembled by `showReview()` in `ui.js`. Draft contains the original proposal. Decided lists active settled topics and answers in review order. Not checked yet follows only when claim and test pairs exist. Retired answers stay out of the copy.

The `copy()` helper in `app.js` reports Copied after success. Denial leaves selectable text and manual instructions. The proposed correction action clears only `confirmed` and calls `render()`. Reapproval requires another explicit confirmation.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-025` | `L1-005` | The author must control whether to copy the result or withdraw confirmation. |

## Diagrams

The author uses perche to copy a confirmed summary. The page writes the approved result through the system clipboard.

![System context — Copy a confirmed summary](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Copy a confirmed summary](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` handles copy and withdrawal.

![Components — Copy a confirmed summary](diagrams/c4-component.png)

Formatting reads the confirmed review. Withdrawal leaves the underlying answers intact.

![Class structure — Copy a confirmed summary](diagrams/class-structure.png)

Only the author’s copy action writes outside the tab.

![Sequence for export — Copy a confirmed summary](diagrams/sequence-export.png)

Withdrawal restores editing without discarding answers.

![Sequence for withdraw — Copy a confirmed summary](diagrams/sequence-withdraw.png)
