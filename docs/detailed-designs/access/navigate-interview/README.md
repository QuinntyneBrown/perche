# Navigate the interview

## Overview

Authors move between Draft, Interview and Review using touch, a keyboard or assistive technology. The decision map summarizes progress. A persistent action bar keeps the current task available during scrolling.

## Description

The design extends `style.css` with shrinking columns, wrapping for long tokens and scroll clearance equal to the action bar height. Below 576 CSS pixels questions stack. Below 1,024 pixels the tally toggles a collapsed map above questions. Review stacks the draft above decisions. Wider screens place the map or draft alongside the main content. Dialogs scroll internally.

The keyboard handler in `app.js` routes Control or Command plus Enter to the active form outside composition. Plain Enter inserts a newline. The `modal()` helper confines focus until dismissal and restores the invoker. Pending work leaves the relevant stop or back action reachable. The design extends `showStage()` to scroll to the top and focus the heading.

The `field()` helper associates each visible question label with its textarea. A persistent status region announces support, progress and generation. Alerts announce errors. The map toggle updates `aria-expanded` and hides collapsed controls from focus. Reduced motion removes entrance delays. Both themes target zero serious or critical axe findings.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-017` | `L1-008` | Every screen, dialog, progress and error state must fit the viewport and emphasize the current task. |
| `L2-018` | `L1-008` | Every action must be available without a pointer. |
| `L2-019` | `L1-008` | People using assistive technology must be able to identify questions and hear state changes. |

## Diagrams

The author uses perche to navigate the interview. The page presents layout and accessible names through the browser rendering engine.

![System context — Navigate the interview](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Navigate the interview](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` routes keyboard actions.

![Components — Navigate the interview](diagrams/c4-component.png)

Every field belongs to the active stage and exposes its own visible label.

![Class structure — Navigate the interview](diagrams/class-structure.png)

The breakpoint changes placement while scroll clearance protects the last control.

![Sequence for layout — Navigate the interview](diagrams/sequence-layout.png)

A shortcut uses the same validation as its button. Dialog dismissal restores focus.

![Sequence for keyboard — Navigate the interview](diagrams/sequence-keyboard.png)

Status updates reach assistive technology without moving focus.

![Sequence for announce — Navigate the interview](diagrams/sequence-announce.png)
