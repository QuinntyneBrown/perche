# Contributing to perché

Read the [code of conduct](CODE_OF_CONDUCT.md) and [repository instructions](AGENTS.md). For a suspected vulnerability, use the [private reporting process](SECURITY.md).

## Choose work

We track work in numbered Markdown files under `docs/issues/`. Do not use GitHub Issues. Run `npm run issues` from the repository root and open the [Issues Viewer](http://127.0.0.1:4321/). It refreshes as you save.

1. Start a focused branch from the latest `main`. Use a fork if you don’t have write access.
2. Find the work in the [issue index](docs/issues/README.md). For new work, copy [TEMPLATE.md](docs/issues/TEMPLATE.md) to the next unused `NNN-short-slug.md`. Match the heading to the number and link any dependencies.
3. For behavior changes, write a failing acceptance test first and reference the relevant L2 IDs. Update the implementation and documentation. Use fictional examples in tests and screenshots.
4. Run `npm run check`. Check off completed tasks and set the issue status to `Completed` when finished. Open a pull request against `main` linking the issue file. Describe the change, how to try it, and which automated and live checks you ran.

Review the [journey table](docs/journeys.md) against the requirements, designs and mocks before each commit. Include any changes to user goals or progress in the same commit. Leave accurate rows alone.

## Local development

[Start the app](README.md#quickstart) with Node.js 22.12 or newer and npm. The app runs on Node.js 22+, and the locked accessibility tools require 22.12+.

Keep `npm start` running while you edit files in `web/`. Reload the page to see changes. Restart the server after editing `server.js`. To use another port, set the `PORT` environment variable before starting the server. Leave port 4174 free for Playwright.

## Testing

From the repository root, install the test tools and Chromium’s headless shell, then run both suites.

```sh
npm ci
npx playwright install chromium --only-shell
npm run check
```

- `npm test` runs the [decision](tests/interview.test.js) and [model](tests/model.test.js) unit tests. They cover question order, partial replies, revisions, confirmation, and invalid model output. [Enquiry tests](tests/enquiry.test.js) cover the contact API.
- `npm run test:browser` starts its own app server on port 4174. The [Playwright tests](tests/app.spec.js) check desktop and emulated phone layouts, keyboard controls, accessibility with axe, network requests, cancellation, and recovery. [Viewer tests](tests/issues.spec.js) cover issue progress and dependency links.

The [visual tests](tests/parity.spec.js) render the [gallery](docs/mocks/) examples with the app’s own templates and styles. They compare full-page screenshots for 93 product states in light and dark mode on phone and desktop.

Playwright checks native model availability without starting a download. It simulates `LanguageModel` for downloads and interview responses.

**Manual check for live generation** — Write a paid newsletter proposal on a supported device. Specify an audience of your own, such as first-time freelancers. Check that follow-ups reflect that choice, assumptions stay distinct from evidence, and the summary matches your answers and waits for confirmation. Record the outcome without sharing the conversation.

## Where to make changes

- Start with the [project brief](docs/project-brief.md). The [product requirements](docs/specs/L1.md) map user goals to [engineering acceptance criteria](docs/specs/L2.md).
- The [technical design](docs/detailed-designs/README.md) describes the intended behavior, including how to verify it. The [feature index](docs/detailed-designs/README.md#feature-designs) maps each design to its [acceptance criteria](docs/specs/L2.md).
- [api/enquiry.js](api/enquiry.js) checks an enquiry and composes the email. [api/contact.js](api/contact.js) connects it to Azure Functions and SMTP. To run the deployed version, use `npm ci` in `api/` and [Azure Functions Core Tools](https://learn.microsoft.com/azure/azure-functions/functions-run-local). `npm start` uses a stand-in that never sends email.
- [web/model.js](web/model.js) adapts [grilling](.agents/skills/grilling/SKILL.md) into instructions for a fresh local session each round.
- [web/interview.js](web/interview.js) validates the model’s proposed changes, tracks answers, and decides which questions can be asked next.
- [web/app.js](web/app.js) handles setup, cancellation, and the interview flow. [web/round.js](web/round.js) prepares the decision map and review data. [web/plan.js](web/plan.js) writes the build prompts. [web/ui.js](web/ui.js) renders every screen.
- [web/contact.js](web/contact.js) is a separate page and the only one that may send anything. Keep `connect-src 'none'` in [web/index.html](web/index.html). [tools/offer.mjs](tools/offer.mjs) publishes the [offer of help](docs/detailed-designs/contact/send-enquiry/README.md#settings) during deployment. Preview it with `PERCHE_OFFER=open npm start`.

For visual changes, edit the [gallery templates](docs/mocks/assets/views.js) and run `node docs/mocks/render.mjs`. Rebuild the design reference with `python3 docs/design-system/render.py` when its sources change. Review generated files in both themes and include the relevant outputs in your pull request.

If the logo or opening sketch changes, run `node tools/share/render.mjs` to rebuild the [link preview image](web/share.png) and [site icon](web/icon.png).
