# Turn a summary into a build plan

## Overview

A confirmed summary can become five prompts for an AI coding tool. The prompts come from written templates in the page, so the plan opens at once and needs no model or network.

## Description

`prompts()` in [plan.js](../../../../web/plan.js) takes the summary text that **Copy summary** already uses and returns five titled prompts. Only the first carries that text. It tells the tool to save the text as `docs/brief.md`, and the later prompts read that file. `fence()` removes BRIEF markers from the summary until none remain, then adds one pair. It joins strings instead of replacing a placeholder, so `$&` in an answer stays as written.

The `plan` template in [ui.js](../../../../web/ui.js) shows one open prompt. It puts the first unchecked claim above them, because the interview does not rank claims by risk. The prompt sits in a read-only field. It escapes the text and gives manual selection a target.

[app.js](../../../../web/app.js) keeps the plan in memory beside the graph. `openPlan()` writes it on the first visit and reuses it later. A correction or a new draft discards it. Copying advances only after the clipboard accepts the text. `copyId` discards a result that arrives after the person has moved on.

Opening the plan adds one history entry that holds only the screen name. Back returns to the summary without a request. Forward reopens the plan only while the summary is confirmed. A reload starts with an empty draft, so startup clears an old entry.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-027` | `L1-011` | The confirmed summary must offer a build plan without changing anything that comes before it. |
| `L2-028` | `L1-011` | Five fixed templates must carry the confirmed summary from requirements to review. |
| `L2-029` | `L1-011` | The plan must show one prompt at a time and let the person copy each one. |
| `L2-030` | `L1-011` | Leaving the plan must never lose the confirmed summary. |

## Diagrams

The author takes the prompts to a coding tool of their choice. perche never contacts it.

![System context — Turn a summary into a build plan](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the plan.

![Containers — Turn a summary into a build plan](diagrams/c4-container.png)

`plan.js` has no access to the page. It takes a string and returns strings.

![Components — Turn a summary into a build plan](diagrams/c4-component.png)

The plan refers to a confirmed review and cannot outlive a correction.

![Class structure — Turn a summary into a build plan](diagrams/class-structure.png)

Copying opens the next stage. A denied clipboard leaves the same stage open.

![Sequence for copy — Turn a summary into a build plan](diagrams/sequence-copy.png)

Back keeps the summary and the progress through the plan.

![Sequence for return — Turn a summary into a build plan](diagrams/sequence-return.png)
