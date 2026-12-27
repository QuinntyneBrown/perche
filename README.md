<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.svg">
    <img src="docs/assets/logo-light.svg" alt="perché" width="292">
  </picture>
</h1>

<p align="center"><strong>Stress-test a decision in a private, on-device interview.</strong></p>

<p align="center">
  <a href="#quickstart">Quickstart</a> ·
  <a href="docs/getting-started.md">Your first interview</a> ·
  <a href="docs/viddeos/README.md">Watch a walkthrough</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

Describe a proposal in English. **perché** asks questions, shows which decisions depend on earlier answers, and turns your choices into a summary you can review and copy. If you are building software, it can then turn that summary into a [build plan](docs/getting-started.md#get-a-build-plan): five prompts for your AI coding tool.

> **Should I charge for my newsletter from day one?**
>
> Start by deciding which readers you can reach. If you change that audience later, the decision map shows which answers to reconsider. You can revisit pricing without starting over.

## Quickstart

Use Git, Node.js 22.12 or newer, and npm. For live interviews, use a browser with the on-device [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) on a [compatible device](https://developer.chrome.com/docs/ai/get-started).

```sh
git clone https://github.com/QuinntyneBrown/perche.git
cd perche
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/). The server serves [web/](web/) directly. There is no build step or package installation for the app.

1. Write a proposal or choose **Or try an example**.
2. If prompted, choose **Download the model**. The first download can take several gigabytes.
3. Choose **Start the interview**, answer a question, and select **Send answers**.
4. Review your decisions and unchecked claims. Choose **Yes, confirm this**, then **Copy summary**.

**Reloading or closing the tab clears the interview.** The app processes your answers locally without an account or API key. [Learn how your data is handled](PRIVACY.md).

If your browser cannot run the model, open [the gallery](docs/mocks/index.html) from your local checkout for a scripted walkthrough. See [troubleshooting](SUPPORT.md) for setup and recovery.

## Documentation

| I want to… | Start here |
| --- | --- |
| Try a full interview | [User guide](docs/getting-started.md) · [Journey films](docs/viddeos/README.md) |
| Understand the product | [Project brief](docs/project-brief.md) · [Requirements](docs/specs/L1.md) · [Journeys](docs/journeys.md) |
| Explore the interface | [Designs and brand assets](docs/designs.md) · [Design system](docs/design-system/README.md) · [HTML gallery](docs/mocks/README.md) |
| Work on the code | [Technical design](docs/detailed-designs/README.md) · [Acceptance criteria](docs/specs/L2.md) · [Tests](CONTRIBUTING.md#testing) |

## Contributing

Start with the [contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md). We track work in [numbered Markdown files](docs/issues/README.md). Report vulnerabilities [privately](SECURITY.md).

## License

perché is available under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for fonts, media, and project credits.
