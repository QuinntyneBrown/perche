# perche designs

[Open perche in Magic Patterns](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G)

Sign in with an account that has access to the project. The prototype follows the [project brief](project-brief.md) and uses simulated model setup and prewritten questions.

To try the flow, choose **Neighbours lending each other tools** on the Draft screen. In Interview, choose **Yes** to accept a recommendation or write your own answer. In Review, check the decisions and change any answer before confirming.

[Browse the static HTML mocks](mocks/index.html) from a local checkout to compare screen states and themes without signing in.

## Identity and components

[Open the design manual](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=e1NFqakT8UtWUsvMMQiXDD) · [Inspect the component sheet](https://www.magicpatterns.com/os/oNxHjsEXNqRSmroRFBjc5G?file=xq5PWhz9CjomrReXh6XL27) · [Get the CSS](assets/perche.css)

| Placement | Use on light | Use on dark | Minimum width |
| --- | --- | --- | --- |
| Full signature for the app header | [![perche](assets/logo-light.svg)](assets/logo-light.svg) | [Reversed signature](assets/logo-dark.svg) | 104 px |
| Symbol for compact spaces | [Eight strokes](assets/mark-light.svg) | [Reversed symbol](assets/mark-dark.svg) | 16 px |
| Name for text-led layouts | [Wordmark](assets/wordmark-light.svg) | [Reversed name](assets/wordmark-dark.svg) | 72 px |

The eight strokes lean seven degrees to the left. Keep half a symbol of space around each signature. The lowercase letters are outlined from [Newsreader](../web/fonts/newsreader-LICENSE.txt) at weight 600 with adjusted spacing. Each file stands alone. Use the accessible name “perche” once per signature.

Apply `.pc` to the surface and `data-mode="dark"` to that same element for the alternate palette. The manual’s moon switches themes. Use Newsreader for decisions and questions, [DM Sans](../web/fonts/dm-sans-LICENSE.txt) for actions and explanations. The [bundled fonts](../web/style.css) work locally. Green marks decisions, yellow highlights an idea, blue marks focus and rust accompanies an error message. The sheet shows spacing, control sizes, field validation, buttons and motion.
