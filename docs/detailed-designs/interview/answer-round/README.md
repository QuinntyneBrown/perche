# Answer a round

## Overview

A round groups the questions an author can answer now. A prerequisite is an earlier decision whose answer another question needs. The frontier contains all unanswered decisions with settled prerequisites.

## Description

The `frontier()` function in `interview.js` builds a set of settled IDs. Price waits for both buyer and budget. The design assigns a permanent number on first display. Returning items keep their numbers and appear first with a Still open label. The action bar counts entered replies against this round alone.

The `respond()` function rejects an empty submission and caps replies at 2,000 UTF-16 units. During generation, the reading status and Stop replace the tally and send action. Editing and reopening pause until completion.

The `applyPlan()` function carries blank items forward, records rejection as a note and promotes a custom reply unless `clarify` names its ID. The design checks for a changed recommendation after rejection. A switch to schools retires only irrelevant, unasked and unanswered consumer choices. A separate list retains retired titles for review.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-007` | `L1-004` | A decision is ready exactly when it is open and every prerequisite has a settled answer. |
| `L2-008` | `L1-004` | A partial submission must preserve unanswered choices and distinguish rejection from agreement. |
| `L2-009` | `L1-004` | Each valid update must use the latest answers and preserve settled decisions. |

## Diagrams

The author uses perche to answer a round. The page requests follow-up questions through the browser Prompt API.

![System context — Answer a round](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Answer a round](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` controls submission.

![Components — Answer a round](diagrams/c4-component.png)

Prerequisite IDs determine eligibility. Display numbers survive movement between rounds.

![Class structure — Answer a round](diagrams/class-structure.png)

An empty round submission leaves all questions editable.

![Sequence for select — Answer a round](diagrams/sequence-select.png)

Rejection requests an alternative. Clarification keeps dependent decisions blocked.

![Sequence for follow up — Answer a round](diagrams/sequence-follow-up.png)

The model can retire an unseen branch. The page preserves settled answers.

![Sequence for adapt — Answer a round](diagrams/sequence-adapt.png)
