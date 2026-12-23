# Run one turn at a time

## Overview

A turn consumes a temporary browser model session. The author sees an immediate busy state. Repeated clicks during the same operation produce a single update.

## Description

The `generate()` function in `app.js` claims `active` synchronously before awaiting model work. The `busy()` function updates controls immediately. Only the owning request commits or unlocks the form.

The `interview()` function in `model.js` wraps every acquired session in `try/finally`. Success, rejection and cancellation all reach `destroy()`. A rejected creation returns no session to release.

The design measures activation to visible busy status in foreground desktop Chromium with a delayed model. At least 19 of 20 starts meet 200 ms. Ten rapid sends produce at most one turn. Twenty mixed outcomes leave zero active sessions after each settlement.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-020` | `L1-009` | The interface must acknowledge work promptly and prevent overlapping turns. |

## Diagrams

The author uses perche to run one turn at a time. The page creates and releases sessions through the browser Prompt API.

![System context — Run one turn at a time](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Run one turn at a time](diagrams/c4-container.png)

`app.js / busy()` handles the interaction. `app.js / generate()` guards the active slot.

![Components — Run one turn at a time](diagrams/c4-component.png)

A turn acquires at most one session. Repair reuses that session.

![Class structure — Run one turn at a time](diagrams/class-structure.png)

The active slot closes before the first asynchronous operation.

![Sequence for claim — Run one turn at a time](diagrams/sequence-claim.png)

Cleanup runs even if the session arrives after cancellation.

![Sequence for release — Run one turn at a time](diagrams/sequence-release.png)
