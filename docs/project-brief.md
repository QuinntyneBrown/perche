# perche

**Display name** — perche

**Canonical repository** — https://github.com/QuinntyneBrown/perche

**Intended site** — https://perche.dev

## Supplied brief

Build a radically simple, focused, responsive, client-side web app for people who want to stress-test an idea, a plan or a decision. A user enters a prompt and the in-browser agent grills them using the browser's onboard AI model through Google's Prompt API (LanguageModel). Keep the interview on device. Do not send the user's prompt or conversation to a remote model.

Apply the grill-me skill and its underlying grilling instructions to the interview. Use the repository's skill text where available and adapt it for an in-browser agent. Track decisions and their dependencies. In each round ask only questions that can be answered now. Number the questions, challenge assumptions constructively and give a recommended answer for each so that "yes" can accept it. Wait for the user's answers, adapt the next round and follow up on unresolved decisions without repeating settled ones. When the questions are resolved, summarize the shared understanding for the user to confirm.

Keep attention on the prompt and the current exchange. Make it comfortable to read, answer and navigate on phones and desktops, including by keyboard. Handle model availability, user-initiated setup or download, progress, unsupported browsers and failures clearly. Preserve the draft when setup or generation fails. Verify the responsive experience and the interview flow. Treat https://perche.dev as the intended site address. Domain purchase and DNS changes are outside this brief.

## How the interview should work

1. Someone considering a change describes their idea in their own words. They can edit the draft while they check whether their browser can run the model.
2. The browser starts any required download only after the user opts in. Progress and recovery instructions appear alongside the draft.
3. The interviewer uses [grill-me](../.agents/skills/grill-me/SKILL.md) and [grilling](../.agents/skills/grilling/SKILL.md) to map the choices. It asks all currently answerable questions together. A person can accept individual recommendations or supply their own answers.
4. Each reply can change which decisions matter next. A missing answer stays open. A question about pricing, for example, may have to wait until the intended buyer is clear.
5. Once all decisions are resolved, the user reviews a summary and can correct or explicitly confirm it.

## Implementation assumptions and success criteria

- The first release works in English and holds the exchange in memory for the current tab. Reloading clears it. No account is needed, and the interview needs no server-side processing.
- Local inference is required. On unsupported devices the user can still compose and copy a draft. The app explains what is needed to continue.
- The agent uses the information in the exchange. It distinguishes assumptions from established facts and can suggest a way to test a claim without inventing evidence or looking it up online.
- Setup and generation failures leave editable text intact. No request from the interview page includes a prompt, reply or summary. See the exception under [Optional layers](#optional-layers).
- A keyboard user can start, answer, review and confirm. Narrow screens require no horizontal scrolling. Status changes are announced, and every answer has a visible label.
- Tests cover the decision order, follow-ups, explicit confirmation, recoverable errors and the phone and desktop layouts. Domain administration is outside this project.

## Optional layers

Added on 25 December 2026. The interview stays as it is. Each layer opens only after the one before it is finished, and someone who stops at any layer has a complete result.

1. **The build plan.** A confirmed summary can become five prompts to paste into an AI coding tool, one stage at a time. The prompts come from written templates in the page. There is no model call and no request.
2. **The offer of help.** The build plan ends with one button that opens a contact page in a new tab.

**Privacy exception.** The contact page may send one thing: text the person has seen and chosen to send. It is a separate page, so the interview page keeps its block on network connections. Nothing is sent before **Send to Quinn** is pressed. The message is emailed, not stored. There are no analytics. Success is measured by enquiries received.
