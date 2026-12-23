# Decision protocol

> Historical baseline. The [feature designs](README.md#feature-designs) define current behaviour, including the choice to retain dependent answers after a correction.

[Runtime](README.md) · [Verification](verification.md)

The [grill-me](../../.agents/skills/grill-me/SKILL.md) entry delegates to [grilling](../../.agents/skills/grilling/SKILL.md). Adapt the tree to a directed acyclic graph because a choice can have several prerequisites. Use only the exchange for facts. The browser has no research tools. Treat unsupported claims as hypotheses and recommend a concrete way to test them. For example, challenge assumed newsletter demand by proposing a preorder test with the stated audience. Ask about the trade-off between early evidence and time spent producing a sample. Do not invent sales or ask again who the audience is.

## Contract and ownership

All lengths count UTF-16 units before trimming. Required text must contain a non-whitespace character. The following types describe the wire boundary and page memory.

```ts
type Proposal = {
  id: string
  title: string
  question: string
  recommendation: string
  dependsOn: string[]
}
type Decision = Proposal & {
  asked?: boolean
  answer?: string
  note?: string
  reply?: string
}
type State = {
  idea: string
  decisions: Decision[]
  round: number
  summary: string
  confirmed: boolean
}
type Plan = {
  decisions: Proposal[]
  clarify: string[]
  retire: string[]
  summary: string
}
```

| Value | Constraint and writer |
| --- | --- |
| idea, summary | Up to 4,000 each. begin sets the idea. Only a complete plan can populate summary. |
| id, dependsOn entries | Stable ASCII IDs matching `^[a-z0-9][a-z0-9_-]{0,63}$` case-insensitively. Request lowercase, compare exact keys and permit forward references within an update. |
| title, question, recommendation | Model supplies up to 150, 2,000 and 2,000 respectively. Each question has one independently acceptable choice. |
| asked, round | Page marks every displayed decision and increments the initial zero counter once per new question set. |
| answer, note, reply | Up to 2,000 each. A settled value, unresolved feedback or candidate custom input respectively. Only reply is transient across validation. |
| confirmed | Initially false. Only the confirm handler can set it true. |

Send JSON.stringify of idea and decisions only as user data. Put the fixed English instructions in initialPrompts with system role. Require all four Plan fields through responseConstraint, using empty arrays for absent changes. Parse and validate again locally. Never spread model objects into state. Unexpected authority fields such as confirmed cannot grant permissions.

## From input to a committed round

1. begin(idea) returns an empty graph with no summary. For later turns respond(state, answers) looks up own properties keyed by ready ID. Ignore hidden or blank answers. Reject all-blank submissions before inference.
2. A per-question accept button fills that field with yes. A trimmed, case-insensitive yes with optional periods or exclamation marks settles the exact displayed recommendation. No, skip and uncertainty expressions become notes. A custom value becomes reply. Work on copies so a failed call cannot settle even a yes.
3. applyPlan(turn, plan) verifies clarify refers only to custom replies. Move those replies into notes and require a focused follow-up under the same ID. Settle other replies verbatim after trimming. Clear stale notes on settlement. A rejected recommendation needs a different proposal. Keep unanswered items even if omitted.
4. Remove only obsolete, never-asked, unanswered IDs in retire. Merge new and changed open proposals by ID, retaining insertion order and page-owned metadata. Reject duplicate proposals, conflicts with retirement, attempts to change settled decisions and aliases that repeat settled work. Compare normalized titles and questions without punctuation or case as an initial duplicate check. Semantic repetition still needs live evaluation.
5. Validate the entire resulting map before publishing. Traverse each prerequisite recursively with visiting and finished sets. A missing key or return to a visiting key invalidates the update, including disconnected cycles. Deleting a prerequisite requires retiring or rewiring affected open branches in the same plan. Graph validation takes O(V + E) time and O(V) extra space. The baseline duplicate scan can take quadratic time across proposals. Keep plans small and index normalized strings if profiling warrants it.
6. frontier(state) builds a set of answered IDs and selects every unanswered item whose dependencies all belong to that set. Number the result from one in map order. Ignore premature summary text while open work remains. Wait for input after rendering. An empty graph cannot end the interview. A nonempty acyclic graph with no ready items must be fully settled because following any open prerequisites would otherwise reach an open root.
7. If fully settled, require a nonblank summary and display it with the chosen answers. Check the key trade-off against the decisions during review. Never infer approval from silence, model text or completion. A malformed update gets one repair prompt in the same session using the same candidate. A second failure discards the candidate.

## Dependency example

```mermaid
flowchart LR
  Buyer --> Price
  Budget --> Price
  Price --> Offer
  Buyer --> Consumer[Consumer channel]
```

Arrows point from prerequisite to dependent. Price stores `dependsOn: ["buyer","budget"]`. Display buyer and budget together. If the buyer changes from the suggested consumers to schools while budget is blank, settle schools, retire the unseen consumer channel and show budget alone. A vague budget reply keeps price blocked. Once budget settles, ask for a school price, then the offer. A valid final response can use this shape.

```json
{"decisions":[],"clarify":[],"retire":[],"summary":"We chose a school pilot at the agreed price. A smaller pilot limits exposure but gives less evidence about wider demand."}
```

## Revision and confirmation

From an unconfirmed review, Back abandons the editor and an unchanged value returns without inference. Reject blank saves. For a change, revise(state, id, input) clears the candidate summary and computes the transitive closure of dependents by adding any node with an affected prerequisite until no ID is added. Remove affected answers and notes, keep the asked flags and feed the replacement through the reply rules. Revalidate through the same turn pipeline. Hide confirmation during the edit and retry. On failure keep the typed correction and previous committed review available via Back.

Changing buyer in the example reopens price and offer while budget remains settled. If the buyer needs clarification, only buyer is ready. Retired decisions are absent and must be proposed again if relevant. Once a new summary is valid, confirm(state) checks for summary and no open items. Freeze editing, expose copy and perform no model or network action.

## Baseline differences to test first

At the design baseline, applyPlan skips proposals for settled IDs and some aliases. A mixed update can therefore commit other changes despite a rewrite attempt. Reject the whole invalid update before merge and verify that the old round survives both failures. Distinguish this from a new user answer by checking which values were already settled on entry. The adapter also relies on instructions for changed recommendations and focused clarifications. Require a replacement proposal on explicit rejection or clarification, compare normalized text to catch unchanged output, then assess meaning with live examples. These are implementation follow-ups.
