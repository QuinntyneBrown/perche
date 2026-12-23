# Inspect the summary

## Overview

Review brings the original draft, settled decisions and remaining uncertainties together before approval. An unchecked assumption is a claim without evidence in the exchange. Each assumption includes a test.

## Description

The `applyPlan()` function in `interview.js` clears premature summaries and returns the next frontier. Initial review requires a nonempty graph with every active answer settled and a nonblank summary within 4,000 UTF-16 units.

The design extends the schema in `model.js` with claim and test pairs. The page validates both strings and records answer origin at acceptance. Text equality alone cannot distinguish a typed answer from an accepted recommendation.

The design extends `showReview()` in `ui.js` with the original draft, one row per active ID, answer sources and settled and open totals. Empty retirement and assumption sections disappear. The narrative explains the trade-off. The decision rows remain authoritative.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-010` | `L1-005` | The app must present a review only after every remaining decision settles. |

## Diagrams

The author uses perche to inspect the summary. The page obtains a proposed summary through the browser Prompt API.

![System context — Inspect the summary](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Inspect the summary](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` selects the next stage.

![Components — Inspect the summary](diagrams/c4-component.png)

Each unchecked claim belongs to the current review and carries its own test.

![Class structure — Inspect the summary](diagrams/class-structure.png)

An open choice takes precedence over a premature summary.

![Sequence for gate — Inspect the summary](diagrams/sequence-gate.png)
