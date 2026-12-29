<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg">
    <img src="docs/assets/logo-light.svg" alt="perché" width="292">
  </picture>
</h1>

<p align="center">
  <a href="https://perche.dev/"><strong>Try perché</strong></a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="docs/getting-started.md">User guide</a> ·
  <a href="docs/viddeos/README.md">Video walkthroughs</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

**perché** is a web app that helps you test a proposal through a private AI interview. It runs in your browser using an on-device model. You don’t need an account or an API key.

For example, ask *“Should I charge for my newsletter from day one?”* The interviewer might ask who your first readers will be. If you change your audience later, the decision map shows which answers to revisit.

## Features

- **Test assumptions.** Identify claims that need evidence and get a suggestion for how to check them.
- **Trace decisions.** See which questions depend on earlier answers and reopen a decision without restarting the interview.
- **Review and export.** Correct the draft, confirm your decisions, and copy a summary that includes unresolved assumptions.
- **Plan a software project.** Turn a confirmed summary into [five prompts for an AI coding tool](docs/getting-started.md#get-a-build-plan).

## Quickstart

Open [perche.dev](https://perche.dev/) in a browser that supports the on-device [Prompt API](https://developer.chrome.com/docs/ai/prompt-api). Check the [device requirements](https://developer.chrome.com/docs/ai/get-started) before downloading the model.

1. Write a proposal in English or select **Or try an example**.
2. If prompted, select **Download the model**. The initial download can take several gigabytes.
3. Select **Start the interview**. Answer one or more questions and select **Send answers**. Repeat until the summary appears.
4. Review the summary, select **Yes, confirm this**, then select **Copy summary**.

**Copy your summary before reloading or closing the tab.** Either action clears the interview. See [Privacy](PRIVACY.md) for details on local processing and what you share when you copy a prompt or send an enquiry.

### Run locally

With Git, Node.js 22.12 or later, and npm installed, run the following commands.

```sh
git clone https://github.com/QuinntyneBrown/perche.git
cd perche
npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173/). The development server serves [web/](web/) directly, so you can skip dependency installation and compilation. The local contact form never sends email.

To try the interview without a supported model, open `docs/mocks/index.html` directly in your browser and select **Try the interview**. The [gallery](docs/mocks/README.md) uses scripted responses.

## Documentation

| Topic | Resources |
| --- | --- |
| Using perché | [Your first interview](docs/getting-started.md) · [Video walkthroughs](docs/viddeos/README.md) |
| Product | [Project brief](docs/project-brief.md) · [Requirements](docs/specs/L1.md) · [User journeys](docs/journeys.md) |
| Design | [Interface and brand assets](docs/designs.md) · [Design system](docs/design-system/README.md) · [HTML gallery](docs/mocks/README.md) |
| Engineering | [Technical design](docs/detailed-designs/README.md) · [Acceptance criteria](docs/specs/L2.md) · [Testing](CONTRIBUTING.md#testing) |

## Contributing

Read the [contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md). We track work in [numbered Markdown files](docs/issues/README.md). Run `npm run issues` to browse them locally.

To run the unit and browser tests, run the following commands from the repository root.

```sh
npm ci
npx playwright install chromium --only-shell
npm run check
```

## Support and security

See the [support guide](SUPPORT.md) for setup and recovery help. Report suspected vulnerabilities privately by following the [security policy](SECURITY.md).

## License

perché is licensed under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for fonts, media, and credits.
