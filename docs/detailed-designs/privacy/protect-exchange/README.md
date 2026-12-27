# Protect the exchange

## Overview

The exchange consists of the proposal, questions, replies and review in one tab. The browser runs the interview locally. The author controls every export: an explicit copy, or text they check and send from the separate [contact page](../../contact/send-enquiry/).

## Description

The page in `index.html` disables connections and form destinations through its content security policy. The `interview()` function in `model.js` uses the local Prompt API. A missing model ends the attempt. Browser installation traffic remains separate from page activity.

The design confines state to `app.js` and unsent values to form controls. It excludes exchange data from storage, caches, navigation and logs. One cross-tab message is allowed: the summary, after the author opens the contact page. Fresh pages initialize empty fields with form restoration disabled. A reload discards the previous graph.

The `applyPlan()` function in `interview.js` builds a candidate map. The `validateGraph()` walk rejects unknown edges and cycles. The design rejects the entire update for duplicate IDs or attempted settled rewrites. The current merge skips settled proposals. Only the page sets confirmation. The `element()` helper in `ui.js` assigns text content. Locally assigned IDs keep untrusted strings out of markup and resource URLs.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-014` | `L1-007` | The app must use the browser Prompt API without an account, backend inference or external lookup. The interview page must send nothing the person writes. |
| `L2-015` | `L1-007` | Only the active tab must hold interview state, apart from copies the user explicitly requests and a summary the user carries to the contact page. |
| `L2-016` | `L1-007` | The page must retain control over decisions and render user and model strings as text. |

## Diagrams

The author uses perche to protect the exchange. The page processes the exchange locally through the browser Prompt API.

![System context — Protect the exchange](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Protect the exchange](diagrams/c4-container.png)

`ui.js` handles the interaction. `app.js` owns tab state.

![Components — Protect the exchange](diagrams/c4-component.png)

A candidate replaces the active graph only after every dependency passes validation.

![Class structure — Protect the exchange](diagrams/class-structure.png)

A missing model leaves the interview unavailable. No server receives the proposal.

![Sequence for local turn — Protect the exchange](diagrams/sequence-local-turn.png)

A new document has no access to prior decisions through the application.

![Sequence for reload — Protect the exchange](diagrams/sequence-reload.png)

A malformed proposal permits one repair against the original input. Invalid data never reaches the committed graph.

![Sequence for validate — Protect the exchange](diagrams/sequence-validate.png)
