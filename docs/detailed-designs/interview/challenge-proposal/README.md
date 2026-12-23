# Challenge a proposal

## Overview

An interview tests a proposal against the evidence in the conversation. Each challenge pairs a question with a recommended answer, a concrete choice the author can accept or replace independently.

## Description

The `instructions` in `model.js` direct the local session to treat the exchange as data. The `context()` function in `interview.js` supplies the idea and current decisions. For a newsletter with assumed demand, the interviewer can suggest testing preorders with the stated audience. Live evaluation checks factual grounding because a response schema checks structure alone.

In `ui.js`, `question()` renders the title, challenge, recommendation and labelled field. The design replaces the current overwrite with a per-question acceptance flag. Yes hides the preserved field and displays the recommendation. Change restores the field. On send, `reply()` resolves either typed yes or the flag to that item's recommendation.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-005` | `L1-003` | The English interviewer must follow [grill-me](../../../../.agents/skills/grill-me/SKILL.md) and the interview rules using only the exchange. |
| `L2-006` | `L1-003` | Every question must offer a specific choice the person can accept independently. |

## Diagrams

The author uses perche to challenge a proposal. The page requests grounded questions through the browser Prompt API.

![System context — Challenge a proposal](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Challenge a proposal](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` coordinates a turn.

![Components — Challenge a proposal](diagrams/c4-component.png)

Each card keeps unsent text while its decision supplies the recommendation.

![Class structure — Challenge a proposal](diagrams/class-structure.png)

The model receives the existing audience with the proposal. Validation precedes display.

![Sequence for challenge — Challenge a proposal](diagrams/sequence-challenge.png)

Acceptance changes a single card. Submission resolves each recommendation by decision ID.

![Sequence for accept — Challenge a proposal](diagrams/sequence-accept.png)
