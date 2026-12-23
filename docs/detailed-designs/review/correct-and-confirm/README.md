# Correct and confirm decisions

## Overview

An author can correct a settled answer before approving the interview. A dependent answer relies on that choice directly or through another decision. Review identifies these answers so the author can keep or reconsider them.

## Description

The design places `showEditor()` inside the selected review row. It labels the field with the topic and focuses the current answer. Escape and Cancel discard only pending text. Save rejects blank, uncertain or overlong input before trimming to a definite answer in the author’s words. The limit is 2,000 UTF-16 units.

During review, `revise()` stages dependent answers while `generate()` recalculates the review. A correction can retire a dependent decision that no longer applies, such as the price of a loan that is now free. A successful edit restores focus to Change. Newly required questions replace approval with an open count and Answer now. That action resumes the frontier.

With no new questions, the author can keep affected answers or reopen the entire dependent branch in prerequisite order. Independent answers survive. The design blocks `confirm()` during edits and unresolved choices. Explicit confirmation locks the rows and warns about loss on reload or close. No timer or model response grants approval.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-011` | `L1-005` | Only the person can approve the latest review. |
| `L2-024` | `L1-005` | Review must let the author correct an answer in place before confirming. |

## Diagrams

The author uses perche to correct and confirm decisions. The page recalculates a changed review through the browser Prompt API.

![System context — Correct and confirm decisions](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Correct and confirm decisions](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` coordinates review actions.

![Components — Correct and confirm decisions](diagrams/c4-component.png)

A pending editor belongs to a single review. Only saved text changes the decision.

![Class structure — Correct and confirm decisions](diagrams/class-structure.png)

Cancel restores the original source. Invalid text stays in the editor.

![Sequence for edit — Correct and confirm decisions](diagrams/sequence-edit.png)

A correction can introduce a question or leave a choice about existing answers.

![Sequence for resolve — Correct and confirm decisions](diagrams/sequence-resolve.png)

Approval changes local state without a model call.

![Sequence for confirm — Correct and confirm decisions](diagrams/sequence-confirm.png)
