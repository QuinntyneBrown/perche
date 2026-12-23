# perche

Stress-test an idea, plan or decision in a private interview. Describe what you’re considering, answer a round of questions, and review the decisions you’ve reached.

[Project brief](docs/project-brief.md) · [Intended site](https://perche.dev) · [Interview rules](.agents/skills/grilling/SKILL.md)

## Run locally

Use Node.js 22.12 or newer. The app has no build step or runtime packages.

```sh
git clone https://github.com/QuinntyneBrown/perche.git
cd perche
npm start
```

Open [the local app](http://127.0.0.1:4173/) in a compatible desktop browser. The server only serves static files from [web](web/).

perche checks for the [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) on the device. If setup is needed, enter a draft, choose **Set up AI**, then **Download and start**. The browser manages the model download. See [Chrome’s device and storage requirements](https://developer.chrome.com/docs/ai/get-started) if the model is unavailable. The interface adapts to phone screens, but the browser still needs to support local inference. You can copy a draft to continue on a compatible device.

## Try an interview

> I’m thinking about launching a paid newsletter for independent designers. How can I tell if it’s worth the time?

A first question might ask which designers you can reach. If you agree with its suggested audience, type **yes** or select **Accept recommendation**. Otherwise write your own answer. Leave a question blank to revisit it after answering others. Choose **Continue** or press **Ctrl+Enter** or **⌘+Enter**.

The next round might ask how to test demand with that audience. When every decision has an answer, review the summary. Editing an answer reopens decisions that rely on it. Confirm when the summary reflects your choices, then copy it if you want to keep it.

## How it works

- [The model adapter](web/model.js) adapts [grill-me](.agents/skills/grill-me/SKILL.md) and [grilling](.agents/skills/grilling/SKILL.md) for an English text interview. It uses a new on-device session for each round and requests a structured update. It cannot research external facts. Check important assumptions before acting.
- [The decision graph](web/interview.js) validates dependencies, keeps accepted answers, and presents every open question whose prerequisites are settled. The model proposes follow-ups. Only the user can confirm the final summary.
- [The interface](web/app.js) keeps the interview in tab memory. Reloading clears it. Setup errors, interrupted generation and rejected updates leave the current inputs editable. There is no cloud model, telemetry or remote font service. The page blocks network connections through its content security policy.

## Verify changes

```sh
npm ci
npx playwright install chromium --only-shell
npm run check
```

Run `npm test` for decision and model unit tests, or `npm run test:browser` for the Playwright suite. The latter starts a separate local server on port 4174. It checks desktop and phone layouts, keyboard controls, accessibility with axe, privacy, cancellation, recovery and the interview flow.

The suite checks native model availability without initiating a download. Deterministic browser tests supply a simulated `LanguageModel` for setup and generation. To assess the quality of live questions, run the example on an eligible device, give a different audience than the one suggested, and check that subsequent questions reflect the change. Review the final summary against your answers.

## Credits

Based on [bozza](https://github.com/QuinntyneBrown/bozza) with skills from [Tutti](https://github.com/QuinntyneBrown/tutti/tree/e83b92fd05e8845a076bf3abd3ac275365aa8529). See the [MIT license](LICENSE). Bundled Latin fonts [DM Sans](web/fonts/dm-sans-LICENSE.txt) and [Newsreader](web/fonts/newsreader-LICENSE.txt) are distributed under the SIL Open Font License.

## Issues Viewer

Run `npm run issues` from the repository root and open http://127.0.0.1:4321.
See the [issue index](docs/issues/README.md) for numbering, dependencies and completion.
