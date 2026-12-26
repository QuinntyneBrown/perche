# Perché design system

Extracted on 22 December 2026 from [the gallery](../mocks/README.md). Open [the offline reference](index.html) in a browser. Run `python3 docs/design-system/render.py` from the repository to refresh the HTML. The catalog uses the checked-in skill references.

## Foundations

| Page | Purpose |
|---|---|
| [Colour](foundations/color.html) | Use forest green for decisions, warm paper for reading and blue for focus. |
| [Typography](foundations/typography.html) | Newsreader carries the question. DM Sans carries instructions and controls. |
| [Spacing](foundations/spacing.html) | Build rhythm in multiples of four. |
| [Layout](foundations/layout.html) | Align the reading column, decision map and action dock. |
| [Elevation](foundations/elevation.html) | Distinguish a raised choice from the page behind it. |
| [Shape](foundations/shape.html) | Use soft corners to group content and pills for actions. |
| [Motion](foundations/motion.html) | Show a change of state without delaying the next answer. |
| [Iconography](foundations/iconography.html) | The interview uses round ends and joins on a 24 unit grid. |
| [Theming](foundations/theming.html) | Switch the reading surface without changing content or position. |
| [Responsive](foundations/responsive.html) | Keep the next action and the current question reachable at every width. |
| [Accessibility](foundations/accessibility.html) | WCAG 2.2 AA is the target for the entire interview. |
| [Content and tone](foundations/content.html) | Address the writer directly and use sentence case. |

## Components

| Component | Variants | Additional states | Source |
|---|---|---|---|
| [Button](components/button.html) | primary, secondary, ghost, link, danger, leading, trailing, icon-only, block | loading, pressed, expanded | [Mock](../mocks/pages/draft/default.html) |
| [Button group](components/button-group.html) | segmented, toolbar | pressed | [Mock](../mocks/pages/interview/default.html) |
| [Link](components/link.html) | inline, standalone, external | visited | [Mock](../mocks/pages/draft/default.html) |
| [Menu](components/menu.html) | icons, shortcuts, sections, danger, checkable | open, checked | Core extension |
| [Text field](components/text-field.html) | text, email, password, number, search, prefix, suffix, icon, counter | invalid, readonly, required | Core extension |
| [Textarea](components/textarea.html) | auto-grow, counter | invalid, readonly, required | [Mock](../mocks/pages/draft/invalid.html) |
| [Select](components/select.html) | native, placeholder | invalid, required | Core extension |
| [Checkbox](components/checkbox.html) | single, group, description | checked, mixed, invalid | Core extension |
| [Radio group](components/radio-group.html) | vertical, horizontal, card | checked, invalid | Core extension |
| [Switch](components/switch.html) | left, right, description | checked | Core extension |
| [Form field](components/form-field.html) | help, error, counter | invalid, readonly, required | [Mock](../mocks/pages/interview/invalid.html) |
| [Form layout](components/form-layout.html) | single, two-column, inline, actions, summary | submitting, invalid | [Mock](../mocks/pages/interview/default.html) |
| [Top bar](components/top-bar.html) | actions, compact, search, tabs | expanded | [Mock](../mocks/pages/draft/default.html) |
| [Sidebar](components/sidebar.html) | grouped, collapsible, badges, icons | current, expanded | [Mock](../mocks/pages/interview/map.html) |
| [Tabs](components/tabs.html) | underline, pill, counts, scrollable | selected | Core extension |
| [Breadcrumb](components/breadcrumb.html) | full, collapsed | current | Core extension |
| [Pagination](components/pagination.html) | numbered, simple, page-size | current | Core extension |
| [Skip link](components/skip-link.html) | skip | focused | [Mock](../mocks/pages/draft/focus.html) |
| [Card](components/card.html) | default, interactive, header-footer, media, selected | selected | [Mock](../mocks/pages/draft/idea.html) |
| [Accordion](components/accordion.html) | single, multiple, icons | expanded | [Mock](../mocks/pages/interview/original.html) |
| [Dialog](components/dialog.html) | default, destructive, form, scrollable, sheet | open, busy, invalid, failed | [Mock](../mocks/dialogs/discard/default.html) |
| [Tooltip](components/tooltip.html) | text, shortcut | visible | Core extension |
| [Divider](components/divider.html) | horizontal, vertical, labelled | - | [Mock](../mocks/pages/review/default.html) |
| [Container](components/container.html) | container, grid, stack, cluster | - | [Mock](../mocks/pages/draft/default.html) |
| [Table](components/table.html) | default, dense, sortable, selectable, actions, sticky, expandable, scroll, cards | loading, empty, error, selected | Core extension |
| [List](components/list.html) | simple, two-line, icon, interactive, dividers | selected | [Mock](../mocks/pages/draft/setup.html) |
| [Description list](components/description-list.html) | horizontal, vertical | - | [Mock](../mocks/pages/review/default.html) |
| [Avatar](components/avatar.html) | image, initials, icon, group, status | - | Core extension |
| [Badge](components/badge.html) | neutral, info, success, warning, danger, solid, count | - | [Mock](../mocks/pages/interview/map.html) |
| [Chip](components/chip.html) | filter, removable, static | selected | Core extension |
| [Toast](components/toast.html) | info, success, warning, danger, action, stacked | leaving | [Mock](../mocks/notifications/summary-notice/success.html) |
| [Alert](components/alert.html) | info, success, warning, danger, persistent, action, dismissible | dismissed | [Mock](../mocks/notifications/draft-notice/danger.html) |
| [Inline message](components/inline-message.html) | hint, error, success | - | [Mock](../mocks/pages/draft/invalid.html) |
| [Progress bar](components/progress-bar.html) | determinate, indeterminate, labelled, success, danger | - | [Mock](../mocks/dialogs/model/progress.html) |
| [Spinner](components/spinner.html) | inline, standalone | - | [Mock](../mocks/pages/interview/loading.html) |
| [Skeleton](components/skeleton.html) | text, title, circle, rectangle, card, row | - | Core extension |
| [Empty state](components/empty-state.html) | first-run, no-results, permission, error | busy | [Mock](../mocks/pages/draft/empty.html) |
| [Error page](components/error-page.html) | 404, 403, 500, offline, maintenance | busy | [Mock](../mocks/pages/draft/unsupported.html) |
| [Decision map](components/decision-map.html) | expanded, collapsed | expanded, current | [Mock](../mocks/pages/interview/map.html) |
| [Question](components/question.html) | open, recommended | invalid, readonly | [Mock](../mocks/pages/interview/default.html) |
| [Recommendation](components/recommendation.html) | suggested, accepted | pressed | [Mock](../mocks/pages/interview/accepted.html) |
| [Action dock](components/action-dock.html) | ready, busy, error | busy | [Mock](../mocks/pages/interview/loading.html) |
| [Review summary](components/review-summary.html) | pending, confirmed | busy | [Mock](../mocks/pages/review/confirmed.html) |
| [Identity](components/identity.html) | signature, mark | - | [Mock](../mocks/pages/manual/default.html) |

## Patterns

| Page | Purpose |
|---|---|
| [Forms](patterns/forms.html) | Collect related answers in a single round. |
| [Feedback and loading](patterns/feedback.html) | Explain how much work remains during model setup. |
| [Empty and error states](patterns/empty-states.html) | Guide a writer with no draft or no matching answers. |
| [Navigation and page structure](patterns/navigation.html) | Move from the draft to the interview and back to a decision. |
| [Dialogs and overlays](patterns/dialogs.html) | Pause for a decision that could remove work. |
| [Data tables and lists](patterns/data-tables.html) | Compare decisions and inspect their state. |
| [Notifications](patterns/notifications.html) | Report a copy outcome while the writer keeps reading. |
| [Content and tone](patterns/content.html) | Write recovery messages that protect a private draft. |

## Tokens

Load [tokens.css](tokens/tokens.css) before [components.css](assets/components.css). The [DTCG export](tokens/tokens.json) carries light defaults and dark overrides. Regenerate it with the extracting-design-systems skill’s tokens_to_json.py after editing CSS. Extend [contrast pairs](tokens/contrast-pairs.json) for new surfaces.

## Drift found in the mocks

| Evidence | Decision |
|---|---|
| Draft, interview and review | Shared typography and palette came from docs/assets/perche.css, outside the harvest. The gallery now imports the extracted styles. Production keeps its own bundle and screenshot parity tests. |
| Draft compose and interview dock | The reusable kit uses 4 px steps. Retain exact size primitives for existing 5, 6, 10, 14, 18, 22 and 26 px offsets and other optical adjustments in gallery selectors to preserve pixel parity. |
| Recommendations, examples, results and identity | New surfaces use 4, 8, 12, 20 and full corners. Existing screens retain 2, 14, 16, 18 and 24 px exceptions. Circles remain proportional. |
| Manual and draft | Preserve the evergreen signature, cream, sun and sample ink across themes. Use starter ramps for supplementary status colours, extended elevations, motion and core controls absent from the interview. |
| Map and draft | Preserve the existing 370, 575, 800 and 1023 px boundaries. The four, eight and twelve track grid guides new layouts. The interview uses its own fluid two-column split and a 760 px stacked cap. |
| Build plan | The numbered stages reuse the accordion pattern as a list of papers with one open at a time. Their styles live with the other screen selectors because no other screen needs them. |
| Contact | The page has the first single-line fields in the product. They use the textarea’s border, focus ring and error colour. |
| Modal | A brighter dark raised surface distinguishes new overlays. Existing product dialogs retain paper. Existing buttons use 150 ms transitions and model preparation retains the slow spin. |

## Verification

The mock checker, design system checker and contrast checker live under .agents/skills. Use the repository’s npm run check for application, gallery, accessibility and visual parity coverage. Visual examples describe implementation contracts. Application actions such as copying the author’s answers require an application handler.

Checked on 22 December 2026.

| Check | Result |
|---|---|
| check_mocks.py | 12 groups and 94 snapshots, no errors or warnings |
| check_design_system.py | 65 pages, no errors or warnings |
| check_contrast.py | 95 pairs per theme, 190 passes |
| tokens_to_json.py | 298 named tokens and 72 theme overrides |
| Chromium screenshots | Reviewed the index, colour, button, dialog, textarea, draft, map and confirmation at 360 and 1280 px in light and dark modes |
| npm run check | 12 Node tests and 50 Playwright cases covering desktop and phone, including gallery parity and catalog keyboard checks |

Automated checks do not establish full conformance. Manual screen-reader testing and physical device review remain outstanding.

Scanned the catalog with axe-core in Chromium using the WCAG A and AA rules for 2.0, 2.1 AA and 2.2 AA. Expanded the state matrices and repeated the scan in light and dark themes. No violations were reported.
