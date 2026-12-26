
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
