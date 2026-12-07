# Course Outline - Phase 30 acceptance review

**Acceptance: PARTIAL. Exact responsive acceptance: NOT VERIFIED.**
**Executed native semantics/keyboard and frontend regressions passed.**

This report concerns the actual isolated synthetic preview. Source/authorization
decisions are in the separate [live-readiness report](exl-academy-cohort-course-outline-live-integration-readiness.md).
Neither report activates live My Hub, ALM or Gemini.

## A. Baseline, environment and scope

| Repository | Starting HEAD | Branch / starting tree |
| --- | --- | --- |
| Frontend | `6cd9bfd34a5be06930753acf148b1fb6f4141686` | demo/clean-baseline-2026-12-04 / clean |
| Backend, reference only | `335f99bcb2344505fc81cb73187ab6f1ef79102c` | same branch / clean |

The final documentation commit/hash and clean-tree result are in the handoff.
Resolve the persisted report's commit with:
`git log -1 --format=%H -- docs/exl-academy-cohort-course-outline-phase30-acceptance.md`.
Reviewed application code remains the Phase 29 baseline; only the two requested
Phase 30 documents are new. No frontend code/test/fixture fix, backend edit, user-change
discard, dependency installation, reset/stash/clean/amend, push or deployment.

Environment: macOS, Node v20.20.2, npm 10.8.2. Existing user-owned AEM local server.
Native route: [controlled preview](http://localhost:3000/course-outline-preview?rum=off).
Shared browser page ID: acaa0aad-0eb8-40bd-8d4e-1be877601509.
Browser engine/version and actual CSS viewport/DPR were not exposed by available tools.

Current tools allow native accessibility snapshots, DOM-selector targeting, key presses,
navigation/reload and screenshot crops. The current runPlaywrightCode tool definition
explicitly prohibits its use in this sandbox. There is no separate viewport-resize or
computed-style/preference-emulation tool. No scripting/CDP/shell workaround was used.
The existing manifest/scripts/tests have no configured Playwright/Puppeteer/axe/pa11y
runner. No new browser or accessibility dependency was added.

## B. Exact responsive matrix

**0 of 8 exact viewport configurations verified.** No screenshot pixel size, CSS
breakpoint, source inspection or old-route capture is substituted for CSS viewport
measurement. No responsive acceptance is claimed.

| Requested class | CSS width | CSS height | Actual measurement | Overflow/layout/focus at that size | Screenshot at that size |
| --- | ---: | ---: | --- | --- | --- |
| Small mobile | 320 | 740 | NOT VERIFIED | NOT VERIFIED | None |
| Mobile | 360 | 800 | NOT VERIFIED | NOT VERIFIED | None |
| Mobile | 390 | 844 | NOT VERIFIED | NOT VERIFIED | None |
| Large mobile | 430 | 932 | NOT VERIFIED | NOT VERIFIED | None |
| Tablet | 768 | 1024 | NOT VERIFIED | NOT VERIFIED | None |
| Small desktop | 1024 | 768 | NOT VERIFIED | NOT VERIFIED | None |
| Desktop | 1280 | 800 | NOT VERIFIED | NOT VERIFIED | None |
| Large desktop | 1440 | 900 | NOT VERIFIED | NOT VERIFIED | None |

Reason for every row: available native browser tools do not set/report exact CSS
viewport dimensions; scripting is prohibited and the repository has no existing
configured viewport runner. This is a tooling limitation, not an observed layout failure.

Current, unmeasured-viewport crops show readable source titles, separate H3/H4/state
hierarchy, wrapped unavailable detail and visible focus without observed overlap in
the captured areas. They do not establish full-page/block scrollWidth, clipping outside
the crops, long-content/zoom acceptance or any of the eight sizes.

Source-only support: [scoped CSS](../blocks/cohort-course-outline/cohort-course-outline.css)
uses min-width:0, wrapping, 16/20/24px section padding and 600/900px breakpoints.
[Shared learning styles](../styles/learning-blocks.css) and
[My Hub layout](../styles/mock-learner-page.css) retain existing tokens/shrinkable layout.
The isolated preview does not contain the live My Hub shell; surrounding live composition
and sidebar/layout acceptance are NOT VERIFIED and were not activated to test this block.

## C. Four approved synthetic states

Read the actual [Phase 28 contract](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-backend-contract.md),
[backend integration](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-backend-integration.md),
[Phase 29 implementation](exl-academy-cohort-course-outline-frontend-integration.md) and
[historical proposal](exl-academy-cohort-course-outline-frontend-contract-proposal.md).
The committed parser/decorator/accordion/CSS/bootstrap, four
[inert templates](../drafts/course-outline-preview.html) and
[focused tests](../test/course-outline.test.mjs) were reviewed against those authorities.
Phase 28 wins; no contract/source/fixture was altered.

| Approved example | Actual native observation at available viewport | Fixed-size acceptance |
| --- | --- | --- |
| Developer explicit web instance, ready | Separate program/curriculum titles; 57.5% program, 100/35/0/null sections; all five H4 items revealed in source order; child 20/70 does not replace parent 35; completed/null item has no fake 100% bar; fourth section static/known empty | NOT VERIFIED at all eight sizes |
| New Joiner no program, empty | H2, synthetic notice and exact no-learning-program-enrollment message; no H3/H4/button/progress created | NOT VERIFIED at all eight sizes |
| Developer selection required, unavailable | H2, synthetic notice and exact selection-required message; not presented as ready curriculum rows; no picker/action/fake progress | NOT VERIFIED at all eight sizes |
| HR unavailable child detail, ready | 16.67% program retained; actual five H4 items and independent controls; Show more reveals fourth static H3 with explicit completion/progress/child-detail unavailable text, no fake expander/item/bar | NOT VERIFIED at all eight sizes |

All four regions remain clearly synthetic. Raw row counts remain 10/1/1/10 with four
cells per row; focused tests consume the unchanged specimens. Phase 29's raw/full-DTO
backend parity is historical source provenance, not a new Phase 30 ALM/provider check.

## D. Actual semantic and keyboard acceptance

Native accessibility snapshots were inspected before/after actions and after reload.
DOM selectors targeted actual button tags/attributes and panel references.

| Check | Executed evidence / result |
| --- | --- |
| H2/H3/H4 | PASS: four block H2 headings; source H3 section titles; H4 item titles visible only when their actual panel is open |
| Native controls/names | PASS: six source-titled native accordion buttons and two descriptive Show more/fewer controls; no clickable DIV/fake empty-section toggle |
| aria-expanded/state | PASS: expanded snapshots track native Enter/Space; collapsed child content disappears; repeated toggles do not modify source values |
| aria-controls/present panel | PASS: each of the six controls was activated through a native XPath selector requiring its aria-controls value to match an existing OL ID |
| Unique IDs | PASS: sixth-control target additionally required no duplicate ID across preceding/ancestor elements; activation succeeded; unit ID/idempotence tests also pass |
| Hidden assistive content/focus | PASS: collapsed H4 items absent from native accessibility tree; Tab skips item headings/progress and known-empty/unavailable sections; hidden source panels retain no reachable controls |
| Order/independent disclosure | PASS: source H4 order retained; Developer orientation/guided/review simultaneously open; collapsing one leaves others open |
| Native roles | PASS in inspected tree: buttons/headings/lists/progress retain native semantics; named block region uses its H2; no conflicting custom control roles observed |
| Default state | PASS: reload restored all six sections collapsed, first three sections visible and both Show more controls unexpanded |
| Keyboard trap | No in-block trap observed: Tab reaches every control and wraps at the page boundary; no custom/global key handler or positive tabindex |
| Focus visibility | PASS at available viewport: native parent-section crop shows full blue outline; activating focus remains on toggled control |
| Automated a11y / screen reader | NOT RUN: no automated checker or actual VoiceOver/NVDA/screen-reader session |

The actual selector used for the ID/reference check was equivalent to:

```text
(//button[contains(@class,"course-outline-toggle")
  and @aria-controls=//ol/@id
  and not(//*[@id][@id=preceding::*/@id or @id=ancestor::*/@id])])[6]
```

This was an allowed native DOM target for a key interaction, not browser script execution.

### Recorded keyboard sequence

- Forward Tab: Developer orientation -> guided -> review -> Show more/fewer -> HR
  orientation -> guided -> review -> Show more/fewer -> Developer orientation.
- Reverse Shift+Tab traversed the same eight controls in reverse, including across
  both truthful header-only examples.
- Enter and Space each expanded/collapsed Developer orientation repeatedly. Guided
  exercises remained independently open; focus did not move on activation.
- Enter opened actual review H4 content. HR orientation/review used Enter; HR guided
  used Space twice and returned closed while other sections remained open.
- Developer Enter Show more exposed only its actual fourth section. Space Show fewer
  hid it, preserved the other expansions/order and retained focus on the same control.
- HR Space Show more exposed actual unavailable child detail without a fake control.
- Reload verified the documented defaults and left the preview in its initial state.

Programmatic focus-restoration branches for hiding a controlled focused descendant
are covered by the existing unit suite. No such ordinary focusable descendant exists
in these approved action-free examples; that branch is not claimed as a native
screen-reader/browser certification.

### Visual accessibility and measurement limits

- Current crops show readable text/state words on light backgrounds and a visibly
  contrasting blue focus outline, not color-only completion.
- Source declares minimum 44px controls, but native CSS-pixel target rectangles were
  NOT MEASURED. No exact target-size acceptance claim.
- Text zoom/resizing, all narrow widths, forced-colors and reduced-motion preference
  emulation were NOT VERIFIED. Block source has no timers/autoplay/scroll animation/
  transitions; shared guarded motion is source evidence only.
- Actual computed-style contrast/opacity/cascade measurements and an automated scan
  were NOT RUN. The following independent WCAG sRGB calculations use declared tokens
  only; they support source review, not rendered WCAG certification:

| Declared pair | Source-only contrast |
| --- | ---: |
| #131313 / white | 18.58:1 |
| #505050 / white; #505050 / #f8f8f8 | 8.06:1; 7.59:1 |
| #1d3ecf / white; #1d3ecf / #eef2ff | 7.95:1; 7.11:1 |
| Completed chip #166534 / #ecfdf3 | 6.76:1 |
| Progress #3b63fb / #e6e6e6 | 3.86:1 |
| Completed progress #166534 / #e6e6e6 | 5.71:1 |

No full WCAG or screen-reader certification is claimed.

## E. Screenshot evidence and defects

All Phase 30 native captures are from course-outline-preview?rum=off. Screenshot tools
returned chat image attachments/crops, not reusable filesystem paths; artifact listing
contained no Phase 30 screenshot-file URI. No path/device measurement is fabricated.

| Chat capture reference | Reproducible target under main | What it establishes |
| --- | --- | --- |
| S1: guided-exercises section including keyboard focus | [data-outline-example="Developer - explicit web instance"] .course-outline-section:nth-child(2) | Full focus outline, supplied state/progress, current-viewport hierarchy |
| S2: populated orientation/item crop | [data-outline-example="Developer - explicit web instance"] .cohort-course-outline | Visible orientation/H4 focus/content crop; not the full block or proof of both expanded panels in one image |
| S3: empty-program header state | [data-outline-example="New Joiner - no program enrollment"] .cohort-course-outline | Exact synthetic empty message, no fabricated curriculum |
| S4: selection-unavailable header state | [data-outline-example="Developer - selection required"] .cohort-course-outline | Exact unavailable message, not ready curriculum data |
| S5: unavailable child-detail section | [data-outline-example="HR - unavailable child details"] .course-outline-section:nth-child(4) | Truthful null detail, no invented toggle/progress |

Read accessibility snapshots for interaction state; these crops do not prove a
full-page responsive matrix. Old Hero/My Hub screenshots were not reused.
An initial button-only crop excluded the external focus outline; recapturing the
parent section showed it. This was capture framing, not a CSS defect.

**No genuine frontend defect was confirmed by executed checks; no fix or new test
was required.** Unknown viewport/zoom/contrast areas remain acceptance gaps, not
silently treated as passing or repaired without evidence.

## F. Regression and preservation

| Exact command/check | Fresh Phase 30 result |
| --- | --- |
| node --experimental-default-type=module --test test/course-outline.test.mjs | 36 passed |
| npm test | 251 passed, including all 215 prior cases and the 36 Outline cases |
| npm run lint | Passed; pre-existing baseline-browser-mapping age advisory only |
| npm run build:json | Passed; all three tracked component aggregates unchanged |
| curl --silent --show-error --fail --max-time 10 --output /dev/null --write-out 'Static native preview HTTP status: %{http_code}\n' 'http://localhost:3000/course-outline-preview?rum=off' | HTTP 200; static route only |
| Native existing preview / reload | Semantics/keyboard/four states/defaults observations above passed |
| Failed/cancelled/skipped unit cases | 0 / 0 / 0 |
| Automated accessibility / exact viewport runner | Not run / unavailable |

Full frontend test command includes existing blocks, Hero, parser/page-envelope, asset/
layout and normal closed-hub suites. Old tests were not modified. No backend tests,
production build, ALM/API/model call or live composition check was executed.
Existing native EDS source has no production bundler; the JSON check is not called one.

Git checks against backend 335f99b and frontend code baseline 6cd9bfd confirm unchanged
Phase 27 source/projection, Phase 28 contract/renderer, old blocks, Hero, Gemini eligibility,
one-plus-five/six-total limits, synthetic page API v2 and all four preview templates.
Outline remains backend-owned, non-repeatable, planner-ineligible and absent from live
My Hub. No environment files, credentials, raw ALM captures or generated aggregates added.

## G. Acceptance decision and next phase

Review is documented, but full responsive/visual accessibility acceptance is **not
complete**. Native current-viewport semantics/keyboard and all frontend regressions pass.
Mandatory fixed-size, zoom/preference and broader accessibility areas remain unverified.

Recommend a separately approved Phase 31 prerequisite effort: provide permitted exact-
viewport/browser measurement tooling or manual evidence for all eight sizes, close
native visual/accessibility limits, and resolve the independent source/authorization
gates before considering live implementation. Do not add dependencies simply to claim
a pass or infer current ALM permission from old documentation failures.

**Phase 31 has not started. Nothing is pushed, deployed or published.**
