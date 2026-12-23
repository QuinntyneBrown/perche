# perche

Stress-test an idea, plan, or decision in a private interview. Describe what you’re considering, answer a round of questions, and review the decisions you’ve reached.

Suppose you want to launch a paid newsletter. Before asking what price to test, perche might ask which readers you can reach. If you change your audience during review, perche lets you keep or revisit the decisions that depended on it.

## What works today

Interviews run in English using your browser’s on-device [Prompt API](https://developer.chrome.com/docs/ai/prompt-api). The app sends no prompts or answers to a server. It needs no account, API key, or cloud model. The interviewer can suggest ways to test an assumption, but it can’t look up facts for you.

**Reloading or closing the tab clears the interview.** Copy anything you want to keep. If setup or generation fails, you can edit your text and try again in the same tab.

The automated checks cover the [specified viewport widths](docs/specs/L2.md#verification-assumptions), keyboard controls and accessibility tree. Live model quality and spoken screen reader output need separate checks.

The [project brief](docs/project-brief.md) lists `https://perche.dev` as the intended site. Deployment and DNS are outside the project scope.

## Prerequisites

- **Development** — Use Git and Node.js **22.12 or newer** with npm. The [app](package.json) supports Node.js 22+, but the [locked version of `@axe-core/playwright`](package-lock.json) requires 22.12+ for accessibility tests.
- **Live interviews** — Use a browser that exposes `LanguageModel`, such as desktop Chrome on a [compatible device](https://developer.chrome.com/docs/ai/get-started). The first model download can be several gigabytes. Use an unmetered connection.

## Run locally

Run these commands from your projects directory.

```sh
git clone https://github.com/QuinntyneBrown/perche.git
cd perche
npm start
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/). The [development server](server.js) serves static files from [web/](web/) with no build step or runtime dependencies. You can start it before installing the test tools.

### Try an interview

Write an idea or choose one of the four examples under **Or try an example**. To restore your previous text, choose **Put my draft back** before editing the example. Use the theme button or press T outside a text field to switch themes.

| Status | Next step |
| --- | --- |
| Ready when you are | Choose **Start the interview**. |
| Set up the model to begin | Choose **Download the model**. Continue writing while Chrome downloads it. Start the interview when ready. |
| Downloading the model | Keep editing while setup finishes. You can stop a download started here. |
| This browser can’t run the interview | Check **Device requirements**. Use **Copy draft** to continue on another computer. |
| The check failed | Choose **Check again** to retry. |

1. Choose **Yes** to accept a recommendation. **Change** restores your unsent text. You can also type “yes”, write a custom answer or leave a question blank to revisit it.
2. Choose **Send answers** after answering at least one question. Inspect dependencies in the decision map. On phones, tap **Decision map** to expand it. **Reopen** revisits a decision and the answers that depend on it.
3. Review your draft, answers and unchecked claims. Choose **Change** to edit a decision. Keep the affected answers or ask to revisit them. Answer any new questions before confirming.
4. Choose **Yes, confirm this** and **Copy summary**. **Make a correction** withdraws approval. You’ll need to confirm again after editing.

Ctrl+Enter or ⌘+Enter starts a ready draft, sends replies or saves an edit. **Start over** lets you clear answers while retaining your proposal. **Start a new draft** after confirmation clears everything in the tab.

## Local development

Keep `npm start` running while you edit files in `web/`. Reload the page to see changes. Restart the server after editing `server.js`. To use another port, set the `PORT` environment variable before starting the server. Leave port 4174 free for Playwright.

## Testing

From the repository root, install the test tools and Chromium’s headless shell, then run both suites.

```sh
npm ci
npx playwright install chromium --only-shell
npm run check
```

- `npm test` runs the [decision](tests/interview.test.js) and [model](tests/model.test.js) unit tests. They cover question order, partial replies, revisions, confirmation, and invalid model output.
- `npm run test:browser` starts its own app server on port 4174. The [Playwright tests](tests/app.spec.js) check desktop and emulated phone layouts, keyboard controls, accessibility with axe, network requests, cancellation, and recovery. [Viewer tests](tests/issues.spec.js) cover issue progress and dependency links.

The [visual tests](tests/parity.spec.js) render the [gallery](docs/mocks/) examples with the app’s own templates and styles. They compare full-page screenshots for 73 product states in light and dark mode on phone and desktop.

Playwright checks native model availability without starting a download. It simulates `LanguageModel` for downloads and interview responses.

**Manual check for live generation** — Write a paid newsletter proposal on a supported device. Specify an audience of your own, such as first-time freelancers. Check that follow-ups reflect that choice, assumptions stay distinct from evidence, and the summary matches your answers and waits for confirmation. Record the outcome without sharing the conversation.

## Documentation and code

- Start with the [project brief](docs/project-brief.md). The [product requirements](docs/specs/L1.md) map user goals to [engineering acceptance criteria](docs/specs/L2.md).
- The [technical design](docs/detailed-designs/README.md) describes the intended behavior, including how to verify it. The [feature index](docs/detailed-designs/README.md#feature-designs) maps each design to its [acceptance criteria](docs/specs/L2.md).
- [web/model.js](web/model.js) adapts [grill-me](.agents/skills/grill-me/SKILL.md) and [grilling](.agents/skills/grilling/SKILL.md) into instructions for a fresh local session each round.
- [web/interview.js](web/interview.js) validates the model’s proposed changes, tracks answers, and decides which questions can be asked next.
- [web/app.js](web/app.js) handles setup, cancellation, and the interview flow. [web/round.js](web/round.js) prepares the decision map and review data. [web/ui.js](web/ui.js) renders all three screens.

## Contributing

Track work in numbered Markdown files under `docs/issues/`. [Repository instructions](AGENTS.md) ask contributors to avoid GitHub Issues. Run `npm run issues` from the repository root and open the [Issues Viewer](http://127.0.0.1:4321/). It refreshes as you save.

1. Start a focused branch from the latest `main`. Use a fork if you don’t have write access.
2. Find the work in the [issue index](docs/issues/README.md). For new work, copy [TEMPLATE.md](docs/issues/TEMPLATE.md) to the next unused `NNN-short-slug.md`. Match the heading to the number and link any dependencies.
3. For behavior changes, write a failing acceptance test first and reference the relevant L2 IDs. Update the implementation and documentation. Use fictional examples in tests and screenshots.
4. Run `npm run check`. Check off completed tasks and set the issue status to `Completed` when finished. Open a pull request against `main` linking the issue file. Describe the change, how to try it, and which automated and live checks you ran.

## Credits and license

perche uses the [MIT license](LICENSE). It started from the [bozza](https://github.com/QuinntyneBrown/bozza) template with skills from [Tutti](https://github.com/QuinntyneBrown/tutti/tree/e83b92fd05e8845a076bf3abd3ac275365aa8529). The bundled [DM Sans](web/fonts/dm-sans-LICENSE.txt) and [Newsreader](web/fonts/newsreader-LICENSE.txt) fonts use the SIL Open Font License.
