# Cohort Course Outline - Phase 29 frontend integration

**Frontend implementation and controlled local preview only.**
**Not live My Hub integration, Gemini selection or ALM connectivity.**

Authoritative source:
[Phase 28 backend contract](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-backend-contract.md)
and [integration report](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-backend-integration.md).
The [earlier frontend proposal](exl-academy-cohort-course-outline-frontend-contract-proposal.md)
is historical; Phase 28's Curriculum title/canonical-binding/header-preview rules win.
Interaction authority:
[My Hub design](exl-academy-my-hub-redesign-spec.md#6-cohort-course-outline).

## A. Git state and files

| Repository | Initial HEAD | Branch |
| --- | --- | --- |
| Frontend | `0edd32488080e1c9be25a1254344cecf8d2d82a4` | demo/clean-baseline-2026-12-04 |
| Backend, reference only | `335f99bcb2344505fc81cb73187ab6f1ef79102c` | demo/clean-baseline-2026-12-04 |

Both started clean. No user changes were discarded. The final frontend commit/hash and
clean-tree checks are supplied in the handoff; resolve this document's commit using
`git log -1 --format=%H -- docs/exl-academy-cohort-course-outline-frontend-integration.md`.
No backend commit, reset/stash/clean/amend, recovery-branch change, push or deployment.

Seven new frontend files and one modified file:

| File | Purpose |
| --- | --- |
| [course-outline-contract.js](../scripts/course-outline-contract.js) | Exact raw DOM/fact/schema/identity/order/status/null reconstruction and validation |
| [cohort-course-outline.js](../blocks/cohort-course-outline/cohort-course-outline.js) | Native accessible accordion, exact supplied content, header states, scoped invalid/error handling |
| [cohort-course-outline.css](../blocks/cohort-course-outline/cohort-course-outline.css) | Scoped responsive hierarchy, controls, progress and focus |
| [course-outline-preview.js](../scripts/course-outline-preview.js) | Isolated local bootstrap using existing EDS registration and retained asset factory |
| [course-outline-preview.html](../drafts/course-outline-preview.html) | Four inert, exact backend-produced synthetic examples |
| [course-outline.test.mjs](../test/course-outline.test.mjs) | 36 focused source/parser/decorator/keyboard-state/error/preview-registration cases |
| This document | Full A-I implementation, preview, checks, boundaries and limits |
| [mock-learner-page-api.js](../scripts/mock-learner-page-api.js) | Small shared inert parser/copy extraction and a lazy preview-only entry point |

No authoring model, package/dependency, global CSS, sidebar, Hero, old decorator or
generated aggregate changes. Existing tests remain unchanged.

## B. Exact contract parsing

[readCourseOutline](../scripts/course-outline-contract.js#L306) reconstructs the exact
Phase 28/27 logical shape from named facts and source reference lists:

- One H2 header, H3 sections and H4 items; exactly four plain DIV cells on every row.
- Separate Context title and **Curriculum title**, not a title used as identity.
- Exact synthetic schema/source/version/provenance, canonical learner/program/instance
  binding, section/item parent references, unique stable IDs and increasing explicit order.
- Nullable facts are required blank values, distinct from missing, zero or literal null.
- Numeric values must be finite and obey their source status/evidence rules. No
  frontend means, inherited child completion, title-derived order or inferred enrollment.
- Known-empty child arrays and unavailable child detail remain distinct.
- Header-only empty/unavailable messages retain their exact supplied semantics.
- No actions/media are approved in Phase 29's actual source. Nonempty action cells,
  anchors, images, videos, frames or other controls are rejected, not silently dropped.
  The latent backend approved-action capability remains unchanged and needs later approval.

The raw response is one plain DIV containing the named block DIV. Its rows are:

| Exact Row kind fact | Cell 1 | Cell 2 | Cell 3 | Cell 4 in this approved mode |
| --- | --- | --- | --- | --- |
| header | H2, optional P message | Header/context/binding/curriculum P/STRONG facts | Section-ID UL/LI, or empty | Empty |
| section | H3, optional P description | Section/parent/order/state/evidence facts | Item-ID UL/LI, or empty | Empty |
| lesson | H4, optional P description | Item/parent/order/LO/access/state/evidence facts | Empty | Empty |

The exact wire spelling lesson applies to every item row. Item kind separately
preserves course/module/lesson/activity. The reconstructed root retains all eleven
fields: schemaVersion, source, demoOnly, status, reason, message, heading, provenance,
context, binding and curriculum. Enrollment ID remains the source-derived
`${learnerId}/${loId}` key, not a stored enrollment/cohort identifier.

The live synchronous parser remains restricted to its previous twelve names.
[parseCourseOutlineEdsSection](../scripts/mock-learner-page-api.js#L387) is a separate
async preview-only entry point, lazily importing the new reader. It shares the existing
inert-template parsing and safe node-copy path rather than another HTML framework.
Only inert template parsing uses innerHTML; active content is reconstructed with DOM
creation/text nodes after validation. No unvalidated active HTML insertion.

Raw tags/attributes, duplicate/unknown facts, incorrect headings/cells/parents/order,
unsafe content and inconsistent states fail closed. EDS-generated root registration/
loading metadata is accepted only by the decorator path; incoming raw HTML has its
exact bare class and no predecorated attributes.

Four specimen raw strings and **every reconstructed logical field** were independently
compared to current Phase 28 backend outputs in a read-only in-process check. All matched.
Frontend cannot authenticate a provider or prove catalog ownership from a source marker;
the backend remains the source/relationship authority.

## C. EDS integration and live boundary

The new block exports the ordinary default EDS decorator and uses the existing
learning DOM/progress primitives. The preview calls core decorateSections/decorateBlocks
and the retained module-relative asset factory for one block name plus shared CSS.
No aem.js edit, alternate loader/framework, remote shell replacement or global code-base
mutation.

The authored eight-block inventory and live PAGE_BLOCKS twelve-name list are unchanged.
Neither live My Hub nor normal no-flag My Hub imports/decorates the new block assets.
The backend descriptor remains backend-owned, non-repeatable and planner-ineligible;
its historical frontend-readiness metadata is not rewritten in this frontend-only phase.

Each laboratory example comes from a separate one-block internal plan. The laboratory
is not one repeated-block learner composition and does not relax backend repeatability.
No learner picker, source selection API or live optionalPlan entry.

## D. Accordion, source content and accessibility

[The decorator](../blocks/cohort-course-outline/cohort-course-outline.js#L36) implements
the approved multiple-open design, not screenshot-inferred behavior:

- All sections with known nonempty children initially collapsed.
- H3 contains a real native button with the exact source title, aria-expanded and a
  unique instance-scoped aria-controls panel ID. H4 titles remain source-ordered.
- Native Enter/Space activation; no custom/global key handler, autofocus or focus trap.
- Collapsed panels use native hidden plus the shared hidden CSS; their contents are
  neither visible nor in the ordinary focus sequence.
- Collapsing a controlled focused descendant restores focus to its button. Otherwise
  activation focus remains undisturbed.
- Multiple sections stay open independently. Repeated toggles change no source data.
- First three sections visible initially; Show more reveals only actual remaining
  sections. Show fewer preserves order/expansion and restores focus if necessary.
- Known empty children produce a static H3 row. Unavailable children produce a static
  row with truthful unavailable text, not a fake expander or new request.
- Native labeled progress displays exact supplied numbers including zero; unknown
  percentage has no bar and does not become 100 from Completed.
- Program title, curriculum title and block H2 stay distinct; no new Hero/page H1.
- Same-node decoration is a no-op. IDs/listeners/content are not duplicated.
- Invalid content is replaced by one scoped alert and logged warning; unsafe root
  attributes are removed, the failure notice is visible and neighbors remain intact.

The module uses no timer, autoplay, animated scrolling or transition. Shared reduced-
motion/forced-color styles and scoped visible focus remain applicable.

## E. Responsive styling and controlled preview

Scoped CSS uses existing Roboto/Condensed, learning ink/accent/status tokens, borders/
radii and native progress. No Tailwind, new fonts/icons/artwork or dashboard redesign.
Mobile-first natural-width wrapping; 16px section padding, 20px from 600px, 24px from
900px. At desktop, title and state use shrinkable grid columns; smaller layouts stack.
Minimum 44px buttons, visible focus, intrinsic status chips and no text clamping.

Run using the existing frontend terminal:

```bash
aem up --no-open --no-stop-other --html-folder drafts --html-mount /
```

Open:
[controlled synthetic preview](http://localhost:3000/course-outline-preview?rum=off).
The existing rum=off option avoids optional preview telemetry. No backend listener,
token, learner API or model request is needed to populate this static page.

Templates are generated from the unchanged escaped Phase 28 renderer at backend
commit `335f99bcb2344505fc81cb73187ab6f1ef79102c`:

| Independent example | Source outcome | Raw rows | Approved data |
| --- | --- | ---: | --- |
| Developer explicit web instance | ready | 10 | 57.5% program, 100/35/0/null sections and source items |
| New Joiner no program | empty | 1 | Exact no-program message |
| Developer no exact selection | unavailable | 1 | Exact selection-required message |
| HR child detail unavailable | ready | 10 | Existing 16.67% program and null detail on fourth section |

No records/titles/progress were authored for the preview. Templates remain inert until
validated, then only their safe block is mounted in the proper EDS section position.
Case containers stay hidden until registration/decoration succeeds. Readiness checks
require all expected blocks and verified output; no success-shaped unregistered state.

Native observations at the current integrated-browser viewport:

- Four actual decorated semantic regions and exact ready/empty/unavailable messages.
- Enter opens orientation; supplied H4 items preserve completed/100 and completed/null.
- Space opens guided exercises while orientation remains open; source 20/70 values.
- Space collapses only orientation and hides its items, retaining the other expansion.
- Enter/Space Show more/fewer reveals/hides the actual fourth static section.
- HR Show more exposes explicit unavailable child detail without a button/bar.
- Keyboard activating controls remain active; visible focus captured in a native crop.
- Reload restores the default collapsed state with the same static source.
- Native screenshots are attached in the chat; crops are not full-page/device acceptance.

The initial native check exposed incorrect EDS nesting: raw blocks were unregistered
despite a ready message. It was fixed at the bootstrap placement/readiness checks and
reproduced in a focused registration test. That initial result is not called a pass.

Exact 1440/768/390 or physical-device/native-overflow measurements were **not executed**:
current browser tools do not expose viewport resize or permit arbitrary Playwright
execution. CSS/source checks and current-viewport observations are not substituted
for those measurements. Manual follow-up: resize the preview to desktop/tablet/mobile,
open multiple sections and inspect wrapping, focus and overflow before broader acceptance.

## F. Tests, lint and build

| Check | Executed result |
| --- | --- |
| Full frontend baseline npm test | 215 passed |
| Focused Outline tests | 36 passed |
| Final complete frontend npm test | 251 passed = 215 retained + 36 new |
| Failed/cancelled/skipped cases | 0 / 0 / 0 |
| Frontend npm run lint | Passed; pre-existing browser-mapping age advisory only |
| Existing npm run build:json | Passed; all three tracked aggregates byte-identical |
| Production bundle/build | Not available: repository has no production bundler/build script; EDS serves native JS/CSS |
| Source HTML and complete DTO parity | All four examples matched unchanged backend output |
| Native current-viewport interactions | Passed observations listed above, separate from unit tests |
| Exact three-width/device emulation | Not executed, unsupported by current browser tools |

Commands:

```bash
node --experimental-default-type=module --test test/course-outline.test.mjs
npm test
npm run lint
npm run build:json
```

Tests use the existing dependency-free test DOM, extended only inside the new suite
for inert-template construction/focus. They are not a browser layout/screen-reader engine.
Focused cases protect raw grammar/parents/order/title/null/provenance/escaping, malformed
content, independent expansion/collapse, hidden focus, disclosure, idempotence and EDS
registration/error isolation. Existing test files were not changed.

Initial new-code lint errors were corrected; no pre-existing test failure was found.
No package installation, backend regression execution or source/contract update.

## G. Preservation

Backend repository, Phase 27 dataset/projection/validation and Phase 28 contract remain
unchanged. Existing Hero, sidebar, global shell, old blocks/styles, live parser names/
page API schema v2, one-plus-five/six-total planning, learner selection, old asset
inventories and normal My Hub behavior are preserved.

Only the existing raw parse/copy routine is shared with the new preview entry. Live
envelope/name validation and controller flow remain unchanged. No backend endpoint,
Gemini descriptor/prompt/planner change, live curriculum request or new data fixture.
The static synthetic HTML is an approved development example, not a raw ALM capture.

## H. Limitations

- Not live API/My Hub integration, ALM connectivity, real Gemini planning or production
  deployment. Native network/provider counts were not independently instrumented.
- No approved navigation/media, so no actions/images/videos are created.
- Exact desktop/tablet/mobile viewport metrics, manual screen-reader/WCAG certification,
  physical devices, other browser engines and full branded-shell acceptance are unverified.
- Production bundle command does not exist; authoring JSON build is not mislabeled as it.
- Earlier shell403/backend-listener limits were neither tested nor worked around here.

## I. Next recommendation

Review this frontend/controlled preview first. Recommend a separately approved Phase 30
for fixed-width/native accessibility acceptance and a coordinated source-gated live
composition decision. Review frontend/backend readiness, source ownership, nullable
states and exact raw compatibility before any planner/page activation; preserve Hero,
six-slot budget and normal My Hub.

**Phase 30 has not started. Nothing is pushed, deployed or published.**
