# My Hub visual composition - Phase 19

Phase 19 refines presentation only. The existing Gemini plan, response order, content
selection, data availability, eight decorators and four-cell DOM contracts are unchanged.

**Phase 22 update:** the visible learner selector is removed. Selection is URL-only;
the heading, synthetic notice, status feedback and Retry remain. Historical switching
evidence below predates that cleanup. See the [current audit](exl-academy-existing-block-audit.md).

Visual source of truth:
[the Phase 12 design foundation](exl-academy-design-foundation.md).
Data/DOM authority:
[Phase 16 frontend contracts](exl-academy-new-block-frontend-contracts.md),
[backend rendering guide](../../exl-academy-backend/docs/exl-academy-backend-block-integration.md)
and [current personalization rules](../../exl-academy-backend/docs/exl-academy-gemini-personalization.md).
Historical source-availability descriptions in the Phase 12 proposal are not new
runtime rules.

## 1. Direction and scope

Retain the enterprise learning identity: Roboto body text, Roboto Condensed 700
headings, existing ink/blue, white page, restrained neutral surfaces, 12px cards and
small borders/shadows. Text remains primary because no approved learning artwork
or production course/category navigation exists.

Page composition lives in [mock-learner-page.css](../styles/mock-learner-page.css);
the eight-block family shares [learning-blocks.css](../styles/learning-blocks.css).
Small block-specific styles retain each block's role. No new script, dependency,
font, image, layout engine or global shell override is introduced.

## 2. Page layout and ordering

The page has its existing synthetic heading/disclaimer/status feedback and Retry,
then a single ordered column of EDS sections. Every ready returned section receives
one full-width row; internal card grids provide density.

There is deliberately no side-by-side pairing of different sections. This keeps
long six-step paths and mixed block heights readable without tall mismatched columns.
It also preserves DOM, visual and keyboard order for any valid one-to-six plan.

No sorting, regrouping, CSS order, dense packing, mandatory Hero or fixed-position
Stats is added. An omitted block has no placeholder and creates no empty grid item.
The first returned section uses the same spacing whether it is Hero or a learning block.

## 3. Width and spacing

Tokens are scoped to the flagged main element or individual learning block, never
installed on `:root`, header/footer or ordinary My Hub.

| Rule | Mobile | Tablet, 600px+ | Desktop, 900px+ |
| --- | --- | --- | --- |
| Horizontal gutter, applied once | 16px | 24px | 32px |
| Section gap | 32px | 32px | 48px |
| Card gap | 16px | 20px | 24px |
| Ordinary card padding | 20px | 20px | 24px |
| KPI/category compact padding | 16px from 360px | 20px | 24px |
| Usable content maximum | Viewport minus gutters | Viewport minus gutters | 1200px cap |

The outer results box includes gutters in addition to the 1200px usable-content cap.
At 1440px, the measured outer width was 1264px and inner content/controls aligned at
1200px. Below the cap, content is viewport width minus both gutters.

EDS wrapper margins/padding are reset only inside the mock results. This avoids
double gutters while leaving framework and ordinary sections untouched.

## 4. Typography and shared surfaces

| Role | Mobile | Tablet | Desktop |
| --- | ---: | ---: | ---: |
| Page H1 | 32px | 36px | 44px |
| Section H2 | 22px | 24px | 28px |
| Card H3 | 18px | 20px | 20px |
| Learning body | 16px | 16px | 18px |
| Metadata/supporting/feedback | 14px | 14px | 14px |

Use the existing Roboto families/available weights and 1.25-1.6 line heights.
Descriptions may use a 76ch measure but remain complete. No line clamp, ellipsis,
fixed text height or hidden mandatory step is introduced.

Cards share neutral borders, white surfaces and restrained elevation. A pale brand
surface distinguishes an explicitly supplied feature/program summary. Status/evidence
chips retain words as well as color. Tabular numerals improve numeric scanning without
changing values. Unknown metrics remain visible text, not zero.

## 5. Block roles and responsive grids

| Block | Presentation | Internal grid |
| --- | --- | --- |
| Spotlight | Prominent title, pale surface, supplied actions; optional media splits at 900px | One feature; stacks below desktop |
| Stats | Consistent labels, emphasized numbers, quieter unavailable/supporting text | One below 360px; two from 360px; four at desktop |
| Continue | Shared course cards; lower state/progress grouping and explicit percentage | One/two/three at mobile/tablet/desktop |
| Recommended | Same card family without in-progress styling; explicit reason callout | One/two/three |
| Path | Natural-height program summary and vertical numbered, connected steps | One ordered vertical journey; no horizontal carousel |
| Skills | Evidence chips, clear score/practice label, neutral unassessed state, related-learning surface | One until 900px, then two |
| Categories | Quiet noninteractive tiles, strong taxonomy title, real count | One below 360px; two from 360px; four at desktop |
| Achievements | Calm completion accent, title/type/date/related learning and explicit nonofficial notice | One/two/three |

`--exl-learning-columns` is controlled by each block's CSS. Count-aware rules collapse
unused tracks: one item uses one column; two items do not reserve a third/fourth
column. Normal final-row whitespace is not filled with invented items.

Full-height card sizing applies only to actual list-grid cards. Standalone Spotlight
and Path summary cards keep their natural height; applying 100% height to those in an
outer grid can make a summary stretch over its steps and subsequent sections.

The original Hero/Columns/Cards files are untouched. Scoped mock-page rules remove
the image-oriented text-Hero minimum height, align summary/card surfaces and replace
the generic Cards fixed minimum track with shrinkable tracks. Their content and
decorator semantics remain unchanged.

## 6. Variable compositions and source gates

Four-, five- and six-block responses need no special template. Fewer valid occurrences
also remain supported. Missing Path, Continue or awards simply removes that section.
An actual no-Hero Data Scientist composition was exercised through native switching.

Spotlight and Recommended Learning remain unavailable in ordinary planner requests.
Their appearance was reviewed in the existing authored laboratory only, not presented
as live recommendations or featured content. No learner-ID layout rules are used.

Stats preserves null active programs and unavailable session hours. Skills preserves
unassessed values; awards preserve synthetic/nonofficial provenance. No new count,
percentage, prerequisite, proficiency, award, image, destination or download is created.

## 7. Loading, empty, blocked and error states

The controller's text, roles, aria-busy, cancellation, Retry and atomic insertion
remain unchanged.

- Loading uses the existing polite feedback and a quiet minimum results area, not
  fictional cards or numerical placeholders.
- Ready content has no reserved empty bands for missing blocks.
- All-omitted/empty content retains the existing truthful status.
- Unavailable metrics/assessments retain their supplied distinction from numeric zero.
- Safe errors use a restrained red surface and border with a reachable Retry action.
- Retry retains a minimum 44px target and visible separated focus ring.

## 8. Content, assets and interaction

Keep complete titles/descriptions, wrapping metadata/chips, six-step paths, long
learning/award references and supplied optional actions. Missing action/media produces
no fake control or blank image reservation.

Optional approved media keeps existing alt text and aspect treatment. No artwork or
asset URL was added. Navigation remains a supplied native anchor; cards are not made
clickable. Authored preview links remain explicitly preview-only.

Only cards containing real links have optional subtle hover border/shadow transitions,
and only when reduced motion is not requested. No card movement, numerical animation,
autoplay or layout calculation is added.

## 9. Accessibility

Keep one page H1, block H2 and item H3, native labeled select/links/buttons, exact
accessible progress/meter values, meaningful evidence text and supplied image alt.
Unassessed and unavailable text is neutral, not a failed/zero-scoring state.

Focus is 3px dark blue with a white separator. Essential text is not clipped.
Forced-color rules retain visible card/chip boundaries and native progress/meter
semantics. No positive tabindex or visual/source reordering is introduced.

Native Chrome checks measured 841 opaque foreground/background text pairs across the
ten desktop pages, with zero threshold failures. The selector target was at least
44px, Tab/Shift+Tab returned to its visible 3px outline, reduced-motion controls had
zero-duration transitions/animations and forced-color mode was exercised.

These are scoped automated native checks, not manual screen-reader, physical-device,
Safari or complete WCAG certification.

## 10. Native browser validation matrix

The user launched a dependency-free CDP acceptance script from macOS Terminal in an
isolated native headless Chrome profile. The agent did not bypass the active sandbox.
The runner captured actual API responses, not intercepted/mocked replies, and compared
their order and complete backend-owned content to the decorated page.

| Check | Executed result |
| --- | --- |
| Ten actual learner pages at 1440px | All ready; actual response order equals DOM order |
| Representative profiles | Developer, Manager, Data Scientist, New Joiner |
| Widths per representative | 320, 360, 390, 430, 600, 768, 1024, 1200, 1440 |
| Responsive observations | 36; no measured horizontal/vertical learning-content overflow or truncation |
| Registered assets | 24 unique JS/CSS/theme assets finished before local shell-module loading on all ten pages |
| Decorators | Exact one call per selected occurrence, excluding CSS-only Hero |
| In-page switches | Four representative learners; no block-module reloads or stylesheet accumulation |
| Feedback | Real-browser offline/Retry and latency/loading/cancellation checks passed; these are separate fault emulations |
| Ordinary My Hub | No mock request, selector, mock state or new learning stylesheet; one header/footer |
| Authored supplement | All eight existing blocks captured individually at 1200px; no card overflow |

Viewport measurements are native CSS viewport emulation at DPR1, not physical-device
acceptance. The original automated suites also passed: 180 frontend and 955 backend
tests, zero failures/skips. Full frontend lint passed.

## 11. Screenshot evidence and limitations

The accompanying Phase 19 implementation report links the actual PNG evidence:

- Developer, Manager, Data Scientist and New Joiner desktop full-page extents.
- Developer at 390px and Manager at 768px.
- Eight individually captured authored blocks, explicitly labeled as synthetic
  laboratory fixtures rather than live Gemini compositions.

Screenshot dimensions were checked against requested full-page or block capture
extents. Small integrated-panel captures are not represented as full-page images.
Cold Developer captures have incomplete remote-shell painting; use the other
captures and computed layout evidence for the unchanged shell. Broken/late remote
shell imagery and its existing resource/CORS/CSP warnings are not hidden or fixed here.

An initial run exposed the Path height interaction and a real provider rate-limit
error. The height root cause was fixed and provider checks were paced in the test
runner only. A second test-only assertion counted legacy normal-page stylesheets as
new assets; the exact-inventory correction passed on a no-provider finishing run.
Failure evidence was retained instead of being called acceptance evidence.

## 12. Preservation and phase boundary

All changes are ten existing stylesheets, this guide and the directly related README.
No JavaScript, framework, authoring model, backend implementation, fixture, planner
request, dependency manifest, global shell or normal My Hub behavior changes.

The preloaded/retained local EDS architecture and safe detached parser/decoration
remain intact. There is no second rendering mechanism and no new page endpoint.

Phase 19 stops here. Phase 20 final end-to-end demo validation requires separate review
and explicit approval.
