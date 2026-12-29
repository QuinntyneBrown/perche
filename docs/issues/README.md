# perche issue index

- [001 — Specify the interview](001-interview-requirements.md)
- [002 — Design the local interview](002-interview-design.md)
- [003 — Write the root README](003-root-readme.md)
- [004 — Rank interview journeys](004-rank-journeys.md)
- [005 — Link the perche prototype](005-magic-patterns.md)
- [006 — Mock the local interview](006-html-mocks.md)
- [007 — Align interview requirements with the prototype](007-align-specs.md)
- [008 — Design the identity and interview](008-design-interfaces.md)
- [009 — Document the interview features](009-feature-designs.md)
- [010 — Maintain the journey table](010-maintain-journeys.md)
- [011 — Refresh journey estimates](011-refresh-journeys.md)
- [012 — Cross-check journey sources](012-journey-sources.md)
- [013 — Complete the local interview](013-finish-interview.md)
- [014 — Track challenge evidence and decision history](014-decision-state.md)
- [015 — Prepare and recover a local draft](015-draft-setup.md)
- [016 — Answer and inspect decisions](016-answer-round.md)
- [017 — Correct, confirm and copy the review](017-review.md)
- [018 — Verify interview behavior, privacy and access](018-verify.md)
- [019 — Bring the HTML gallery up to date](019-design-mocks.md)
- [020 — Match the updated Perche gallery](020-gallery-parity.md)
- [021 — Film every Perche journey](021-journey-films.md)
- [022 — Extract the Perche design system](022-design-system.md)
- [023 — Recover from invalid local interview responses](023-model-repair.md)
- [024 — Accent the logo and wordmark](024-brand.md)
- [025 — Publish the repository guide](025-repository-docs.md)
- [026 — Publish Perche to Azure on every push to main](026-publish-to-azure.md)
- [027 — Show a preview when Perche is shared](027-link-previews.md)
- [028 — Specify the build plan and the offer of help](028-build-plan-requirements.md)
- [029 — Turn a confirmed summary into a build plan](029-build-plan-screen.md)
- [030 — Try the build prompts on two real ideas](030-prompt-trial.md)
- [031 — Email an enquiry from the site](031-contact-api.md)
- [032 — Ask for help from the build plan](032-contact-page.md)
- [033 — Send a real enquiry from the live site](033-live-enquiry.md)
- [034 — Add a build plan and an offer of help](034-optional-layers.md)
- [035 — Set creative defaults for videos](035-video-defaults.md)
- [036 — Film the build plan and the offer of help](036-build-plan-film.md)
- [037 — Refresh the root README](037-root-readme.md)
- [038 — Convert Playwright acceptance tests to page objects](038-playwright-page-objects.md)

The [live index](http://127.0.0.1:4321) reads numbered files directly and refreshes when you save.

Run `npm run issues` from the repository root with Node 22 or newer.
Set PORT to change the port. Stop with Ctrl+C. Alternatively, open
`tools/issues-viewer/index.html` in a browser and select the repository folder.

## Adding work

1. Copy [TEMPLATE.md](TEMPLATE.md) to NNN-short-slug.md. Start at 001, increment without gaps across epics and slices, and never reuse a number. Match the heading to the number.
2. Keep the metadata on one line. Use Epic to group work or Slice for an individual issue. Enter a journey code or n/a and estimate effort in days.
3. Link child slices from their epic. Under Dependencies, list prerequisites as relative links such as `[001 — Setup](001-setup.md)`. Follow a link to check its status. Dependencies are informational.
4. Check tasks with `- [x]`. Partial progress displays as In progress under Open. Change Status to Completed when finished. Done and Closed also count. Slice completion and effort use status, while checklist totals count individual tasks. All three exclude epics.
