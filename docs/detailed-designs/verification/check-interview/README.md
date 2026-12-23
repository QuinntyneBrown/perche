# Check interview behaviour

## Overview

An evaluator checks predictable interactions with a simulated model and records native browser capability separately. A live quality check measures whether the actual interviewer follows the evidence in a proposal.

## Description

The `npm run check` command runs Node tests in `tests/interview.test.js` and `tests/model.test.js` before Playwright. The `device()` helper in `tests/app.spec.js` installs scripted responses for desktop and phone. Coverage includes dependency order, follow-ups, approval, recovery and request inspection.

The design supplements the two Playwright projects with the [L2 viewport matrix](../../../specs/L2.md#verification-assumptions). Acceptance cases cite L2 IDs and start with a failing test. The native probe reads availability without starting setup.

On a ready device the evaluator tests a paid newsletter and changes the suggested audience. The report records adaptation, evidence, summary accuracy and explicit approval as separate results. It omits interview text. Without a ready model the live evaluation remains unrun.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-021` | `L1-009` | Regression checks must separate deterministic coverage from native capability and quality observations. |

## Diagrams

The evaluator uses perche to check interview behaviour. The native check uses the browser Prompt API separately from the simulated suite.

![System context — Check interview behaviour](diagrams/c4-context.png)

The static host supplies the page assets. The tab owns the live state for this operation.

![Containers — Check interview behaviour](diagrams/c4-container.png)

perche page handles the interaction. app.js checks support.

![Components — Check interview behaviour](diagrams/c4-component.png)

The proposed report groups outcomes by execution mode and excludes prompt and reply content.

![Class structure — Check interview behaviour](diagrams/class-structure.png)

The simulated suite verifies interaction and request boundaries on both projects.

![Sequence for simulate — Check interview behaviour](diagrams/sequence-simulate.png)

An unavailable model yields a capability result alone. A ready model permits an independent quality assessment.

![Sequence for observe — Check interview behaviour](diagrams/sequence-observe.png)
