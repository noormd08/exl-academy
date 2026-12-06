# Phase 25 - Backend-owned Hero and one-plus-five EDS integration

**Application implementation and final current-source native acceptance: PASS.**
**Overall environment/branded acceptance: PARTIAL.** Official development header/footer
modules currently return HTTP403; seven unchanged legacy backend listener checks are
sandbox-blocked here. Neither limitation is hidden by replacement content or a green claim.

Contract authorities:
[backend source/API contract](../../exl-academy-backend/docs/exl-academy-personalized-hero-contract.md),
[frontend raw/decorator contract](exl-academy-personalized-hero-frontend-contract.md),
[approved design](exl-academy-my-hub-redesign-spec.md) and
[unchanged Phase24 shell report](exl-academy-my-hub-phase24-implementation.md).

## A. Git status

| Repository | Branch | Initial commit |
|---|---|---|
| Frontend | `demo/clean-baseline-2026-12-04` | `b0d7f1adc61ed3a67a7f09ad5cebb77790443248` |
| Backend | `demo/clean-baseline-2026-12-04` | `19cd377267af021093f082e89845f89fcab5a140` |

Both started clean. The separate feature commits, exact final hashes and clean-tree
verification are supplied in the handoff/persisted results. This report belongs to
the frontend integration commit; resolve its hash with
`git log -1 --format=%H -- docs/exl-academy-phase25-hero-integration.md`.
Resolve the backend feature with its Hero-contract document history. Recovery branches
are preserved; no push/deployment, reset, amended history or artificial backend commit.

### Frontend files

| File | Purpose |
|---|---|
| [README](../README.md) | Current version2/Hero/asset/H1 behavior, preserving phase history. |
| [Learning helpers](../scripts/learning-block-utils.js) | Reuse heading/named facts/actions and explicit active-document URL cloning; old defaults retained. |
| [Retained asset factory](../scripts/local-eds-assets.js) | Optional module teardown for discarded Hero observers; same loading mechanism. |
| [Page asset adapter](../scripts/mock-learner-eds.js) | Verify dedicated mandatory Hero completion. |
| [Strict page API/parser](../scripts/mock-learner-page-api.js) | Version2 composition/index validation and dedicated H1/four-cell grammar. |
| [Page controller](../scripts/mock-learner-page.js) | Atomic ready-H1 ownership and disposal on load/error/stale staging. |
| [Hero contract reader](../scripts/personalized-hero-contract.js) | Exact source types, facts/identity/status/progress/media/action validation. |
| [Hero decorator](../blocks/personalized-hero-carousel/personalized-hero-carousel.js) | Manual group navigation/pagination/key/focus/resize/zero states and teardown. |
| [Hero stylesheet](../blocks/personalized-hero-carousel/personalized-hero-carousel.css) | Scoped responsive geometry, natural header/card height, focus/motion/color states. |
| [Asset tests](../test/learning-block-assets.test.mjs) | Retain eight-block behavior with updated page-envelope fixtures. |
| [Controller/API tests](../test/mock-learner-page.test.mjs) | Retain URL/Retry/stale/isolation/order tests, add fatal-Hero and Hero-only cases. |
| [Existing raw parser tests](../test/mock-learning-parser.test.mjs) | Preserve old grammar tests with explicit mandatory-first envelope fixtures. |
| [Hero tests](../test/personalized-hero.test.mjs) | Focused parser/carousel/source-value/security/resize/teardown regressions. |
| [Frontend contract](exl-academy-personalized-hero-frontend-contract.md) | Exact raw cells, lifecycle, controls and error semantics. |
| This report | Complete A-H implementation, source matrix, evidence and limits. |

### Backend files

| File | Purpose |
|---|---|
| [README](../../exl-academy-backend/README.md) | Current route/planner/version ownership and compatibility. |
| [Shared logical validators](../../exl-academy-backend/actions/shared/learning-blocks.js) | Closed Hero fields/types/status/identity/progress/media/award schema. |
| [Registry](../../exl-academy-backend/actions/eds-block-registry/registry.js) | Specific mandatory runtime-owned descriptor validation, preserving old rules. |
| [Descriptors](../../exl-academy-backend/actions/eds-block-registry/learning-blocks.js) | New distinct planner-ineligible/nonrepeatable renderable descriptor. |
| [Rendering-plan validator](../../exl-academy-backend/actions/eds-block-registry/rendering-plan.js) | Permit Hero internally, never in provider selection. |
| [Handler map](../../exl-academy-backend/actions/eds-block-orchestrator/handlers.js) | Register the dedicated handler alongside all old handlers. |
| [Source projections](../../exl-academy-backend/actions/eds-block-orchestrator/learning-handlers.js) | Deterministic Hero projection and reuse of program/award validation. |
| [Source/result validator](../../exl-academy-backend/actions/eds-block-orchestrator/validation.js) | Compare full Hero output to selected context; forbid omission. |
| [Availability](../../exl-academy-backend/actions/eds-block-planner/availability.js) | Route-specific non-Hero projection using existing ready-source resolver. |
| [Planner](../../exl-academy-backend/actions/eds-block-planner/service.js) | Dedicated max-five route entry point; legacy six behavior retained. |
| [Plan validator](../../exl-academy-backend/actions/eds-block-planner/validation.js) | Strict optional names/count/availability, no invalid-name stripping. |
| [Populator map](../../exl-academy-backend/actions/eds-block-populator/populators.js) | Register Hero population without replacing existing mappings. |
| [Typed row population](../../exl-academy-backend/actions/eds-block-populator/learning-populators.js) | Reuse typed rows with dedicated H1/schema/status intro. |
| [Independent typed reader](../../exl-academy-backend/actions/eds-block-populator/learning-validation.js) | Reconstruct/validate Hero fields without repopulating. |
| [Population validators](../../exl-academy-backend/actions/eds-block-populator/validation.js) | Standalone/source-aware validation and mandatory ready region. |
| [Renderer map](../../exl-academy-backend/actions/eds-html-renderer/renderers.js) | Register dedicated name through the existing renderer. |
| [Structured renderers](../../exl-academy-backend/actions/eds-html-renderer/learning-renderers.js) | Reuse escaped structured content/rows for Hero. |
| [HTML validator](../../exl-academy-backend/actions/eds-html-renderer/validation.js) | H1 only for Hero; exact escaped source structure/content. |
| [Page service](../../exl-academy-backend/actions/mock-learner-page/service.js) | One context, separate optional plan, backend prepend and strict version2 composition. |
| [API adapter](../../exl-academy-backend/actions/mock-learner-page/api.js) | Document deliberate version update; existing safe errors preserved. |
| [Composition validator](../../exl-academy-backend/actions/mock-learner-page/validation.js) | Mandatory-first unique Hero, explicit index mapping and six-slot invariant. |
| [Availability tests](../../exl-academy-backend/test/eds-block-availability.test.js) | Preserve source-signal tests under route max-five/version2. |
| [Registry tests](../../exl-academy-backend/test/eds-block-registry.test.js) | Verify new descriptor, exclusions, paths and runtime-only authoring ownership. |
| [Existing integration tests](../../exl-academy-backend/test/learning-block-integration.test.js) | Preserve all eight lower-stage contracts and valid page subsets. |
| [Page/API tests](../../exl-academy-backend/test/mock-learner-page.test.js) | Existing errors/isolation/stages plus explicit version2 expectations. |
| [Hero tests](../../exl-academy-backend/test/personalized-hero.test.js) | Source cardinality/order/edge cases, planner separation and final composition. |
| [Hero contract](../../exl-academy-backend/docs/exl-academy-personalized-hero-contract.md) | Source/schema/policy/versioning authority. |
| [Historical integration guide](../../exl-academy-backend/docs/exl-academy-backend-block-integration.md) | Small current-route note; old eight contracts retained. |
| [Historical personalization guide](../../exl-academy-backend/docs/exl-academy-gemini-personalization.md) | Small current-route note; bounded signal/legacy policy history retained. |

No fixture/catalog, credential/environment, package/dependency, generated aggregate,
old block/model, global framework/style, sidebar implementation or raw capture is changed
or belongs in these commits.

## B. Hero contract and source policy

Hero logical schema is exactly version1 `schemaVersion`, `heading`, `status`, `items`,
with optional supporting `description`. Greeting is `Welcome, ${verified jobRole}`.
There is no personal-name/avatar source.

Cards are ordered typed course/program/achievement references with stable IDs and
supplied title/state, exact active progress where applicable, and optional verified
description/category/duration/media/actions. Course/program IDs retain prefixes;
award IDs come from explicit records and related titles from the catalog.
No frontend catalog join/progress calculation or title-derived route exists.

Selection follows Phase23: all STARTED courses in activity order, then independently
validated ENROLLED/STARTED program summaries in activity order; only without usable
ongoing cards, explicit awards sorted newest supplied timestamp then ascending stable
ID. No random/Gemini/interest/goal ranking or completion-created award.
Detailed Path's multi-program selection rule remains unchanged; Hero shows valid
summaries separately rather than inventing a primary detailed path.

Phase23 explicitly retains all qualifying items. There is no arbitrary three-card
cap: three is the current fixture maximum. Context/source cardinality and identity
binding reject missing, reordered, duplicated or extra cards; a controlled six-card
source test confirms no truncation. Existing one-million-character per-section safety
limit fails explicitly rather than trimming content.

Zero-card `empty`/`unavailable` states still render the actual greeting and supplied
truthful message. Malformed data is a safe error, never fake empty success. Current
ten learners all have usable cards; zero/larger-list scenarios are controlled tests.
No approved runtime image/action provider exists: all20 actual cards are text-only,
with no fake CTA, certificate link, blank image box, rating or background artwork.

## C. Planner and combined response

The new name is renderable/nonrepeatable and never planner-eligible. Legacy `hero`
remains compatible globally but is forbidden in synthetic My Hub optional planning.
Only this route uses `planMyHubBlocks`, max-five; exported `planEdsBlocks` retains six.
Before Phase25, the page service was the verified sole production consumer of the original planner,
but programmatic compatibility was still preserved.

Gemini input remains only bounded `learnerSignals` and currently available descriptors.
No Hero name/card data, course/program IDs, catalog, raw activity, assessment/session
history, award details, HTML, media/actions, URLs or credentials are added.
The provider response remains exactly `{schemaVersion:1, blocks:[names in order]}`.

The page now explicitly returns **version2** with only:

```text
schemaVersion, demoOnly, source, optionalPlan, sections, omittedSections
```

`optionalPlan` is the separate version1 provider plan. The full internal render plan
is `[personalized-hero-carousel, ...optionalPlan.blocks]`; final index0 is backend-owned
Hero, provider position `i` maps to `planIndex=i+1`. Every index has one rendering or
omission record. Hero must render first, exactly once, and cannot be omitted.
Optional names are validated against current source readiness; invalid Hero/unknown/
unavailable/over-limit output is rejected, not stripped or padded.

One mandatory plus up to five optional occurrences totals at most six, including
indexed omissions. Registry repeatability is preserved. Zero optional availability
permits explicit Hero-only success without a provider call; provider failures retain
the established error/Retry contract, not an empty/default plan.
The current request preserves exact Gemini optional order, not the earlier proposed
canonical client sorting/inventory. Standalone old rendering envelopes remain version1;
an old combined-page client rejects version2 safely, without a compatibility fallback.

## D. Frontend lifecycle, presentation and accessibility

The new block has a dedicated strict intro (two cells: H1/optional description and
schema/status named facts) and exactly four item cells: content, facts, optional image,
supplied actions. Existing eleven grammars/H2 intros are unchanged. Only the new Hero
permits H1. Inert parsing, tag/attribute/URL allowlists, safe reconstruction, independent
field validation and detached staging precede atomic insertion.

Loading/error keeps the original synthetic H1, disclosure/live feedback and Retry.
Ready insertion removes that temporary H1 and uses the Hero's sole greeting H1.
Malformed/missing Hero fails the entire staged page; no partial neighbor is inserted.
Discarded old/failed/stale stages dispose the new resize observer/listener through
the existing retained asset adapter. Same-node decoration is a no-op.

Assets remain module-relative/retained: **12 JS +14 CSS =26 registered resources**
complete before the local header/footer loader. The authored eight-block laboratory
inventory/models and normal My Hub are unchanged. Hero is backend-generated, not an
author-selectable model; no generated aggregates were needed.

Two cards appear only at an actual inner track of at least600px; otherwise one.
Track max760px, card max380px/start-aligned, gaps24px desktop/16px smaller.
Min Hero height400/384px grows with text; padding32/24/20/16px and H1 typography follow
the approved design. A final single card is not stretched/cloned. The Hero header
uses scoped auto-height instead of the global navigation header's fixed64px.

Manual Previous/Next and actual page indicators keep activating focus and stop at ends.
At most four pages have44px dot targets; larger lists use arrows/text count.
Arrow keys are scoped to focused controls, not links/document. Enter/Space are native.
Resizing preserves a focused card/action's visibility; no decorative card tab stop,
positive tabindex, global trap, autoplay or required animation.
Exact PROGRESS/TIME and explicit nonofficial award notices reuse existing helpers.
Polite position announcements remain accessible and genuinely visually clipped;
they are not removed to make the visual probe pass. Reduced-motion/forced-color styles
and visible focus are implemented; full certification is not claimed.

## E. Ten-learner results

The actual selected-source matrix and final native responses agree:

| Learner | Role | Status | Slides/types | Important omissions |
|---|---|---|---|---|
| 001 | Developer | ready | 3:2 courses +1 program | Legacy program membership unavailable; award deferred behind ongoing cards. |
| 002 | Business | ready | 3:2 courses +1 program | Non-started courses; no explicit awards. |
| 003 | Manager | ready | 1 enrolled program | No STARTED course; existing award is fallback only, not a filler. |
| 004 | Data Scientist | ready | 1 course | Completed program excluded; award deferred while SQL is ongoing. |
| 005 | UX Designer | ready | 3:2 courses +1 program | Non-started courses; no awards. |
| 006 | Marketing Specialist | ready | 3:2 courses +1 program | Non-started courses; no awards. |
| 007 | Project Manager | ready | 1 explicit award | No ongoing course/program; completed program is not a continuation card. |
| 008 | HR Professional | ready | 1 program | No STARTED course/award; unknown recorded hours do not create Hero metrics. |
| 009 | Cloud Engineer | ready | 3:2 courses +1 program | Non-started courses; no awards. |
| 010 | New Joiner | ready | 1 course | No program enrollment or explicit awards; no second card manufactured. |

Totals: **20 slides =12 courses +7 programs +1 explicit award**. All20 have no approved
runtime image/primary/secondary action. Source records and exact values:

| Learner suffix | Kind/source record | Catalog/explicit title | State/progress |
|---|---|---|---|
| 001 | `course:17048545` | VILT A1 - Build Content Fragments | STARTED40% |
| 001 | `course:demo-v2-web-react-components` | Demo: React Component Composition | STARTED45% |
| 001 | `learningProgram:demo-v2-web` | Demo Program: JavaScript and React Interface Engineering | STARTED57.5% |
| 002 | `course:demo-v2-marketo-journeys-marketo-campaigns` | Demo: Campaign Logic and Quality Review | STARTED65% |
| 002 | `course:demo-v2-business-analytics-excel-formulas` | Demo: Excel Formulas and Error Checking | STARTED30% |
| 002 | `learningProgram:demo-v2-marketo-journeys` | Demo Program: Marketo Lifecycle and Campaign Concepts | STARTED77.5% |
| 003 | `learningProgram:demo-v2-workfront-collaboration` | Demo Program: Workfront Collaboration and Proofing | ENROLLED0% |
| 004 | `course:demo-v2-sql-engineering-sql-select` | Demo: SQL Filtering and Null Semantics | STARTED55% |
| 005 | `course:demo-v2-figma-systems-figma-components` | Demo: Figma Component Variants and States | STARTED50% |
| 005 | `course:demo-v2-accessibility-accessibility-foundations` | Demo: Accessibility Foundations for Product Teams | STARTED25% |
| 005 | `learningProgram:demo-v2-figma-systems` | Demo Program: Figma Components and Design-system Handoffs | STARTED41.67% |
| 006 | `course:demo-v2-experience-cloud-journey-orchestration` | Demo: Customer Journey Orchestration Concepts | STARTED35% |
| 006 | `course:demo-v2-marketing-strategy-campaign-briefs` | Demo: Writing a Clear Campaign Brief | STARTED45% |
| 006 | `learningProgram:demo-v2-experience-cloud` | Demo Program: Experience Cloud Journey Planning | STARTED39.17% |
| 007 | `achievement:DEMO_USER_007:agile-sequence` | Demo award: Agile team foundations; related `learningProgram:demo-v2-agile-scrum` | Explicit COMPLETED award; no invented percentage |
| 008 | `learningProgram:demo-v2-people-operations` | Demo Program: Talent Development and People Analytics Foundations | STARTED16.67% |
| 009 | `course:demo-v2-cloud-devops-aws-foundations` | Demo: AWS Service Selection Foundations | STARTED60% |
| 009 | `course:demo-v2-cloud-devops-infrastructure-code` | Demo: Infrastructure as Code Review Practices | STARTED35% |
| 009 | `learningProgram:demo-v2-cloud-devops` | Demo Program: Cloud Infrastructure and Delivery Foundations | STARTED60% |
| 010 | `course:demo-v2-professional-foundations-workplace-onboarding` | Demo: Finding Your Way in a New Workplace | STARTED20% |

The session-delivered JSON matrix includes full supplied descriptions/metadata and
per-source omission reasons. It is labeled in-process source evidence, not HTTP/provider
capture. Native verified titles/IDs/state/progress match those fields for every learner.

### Final actual optional plans

Hero was first in every rendered response; optional order below is copied unchanged
from that response, not a fixed layout or expected model template:

| Learner suffix | Optional names in actual order | Final rendered count |
|---|---|---:|
| 001 | continue-learning, skills-development, learning-stats, achievements, explore-categories | 6 |
| 002 | continue-learning, learning-path, skills-development, learning-stats | 5 |
| 003 | learning-path, skills-development, learning-stats, explore-categories | 5 |
| 004 | continue-learning, skills-development, achievements, explore-categories | 5 |
| 005 | continue-learning, learning-path, skills-development, learning-stats, explore-categories | 6 |
| 006 | continue-learning, learning-path, skills-development, learning-stats, explore-categories | 6 |
| 007 | learning-stats, achievements, explore-categories | 4 |
| 008 | learning-path, skills-development, learning-stats, explore-categories | 5 |
| 009 | continue-learning, learning-path, skills-development, learning-stats, explore-categories | 6 |
| 010 | continue-learning, skills-development, explore-categories | 4 |

## F. Validation and captures

### Automated/in-process checks

| Check | Executed result |
|---|---|
| Frontend baseline | 190/190 passed. |
| Final complete frontend `npm test` | **215/215 passed**, zero failed/skipped/cancelled; all old cases retained,25 additions. |
| Backend baseline full suite | 1,034 discovered:1,027 passed,7 sandbox listener failures. |
| Current21 executable backend suites | **1,077/1,077 passed**, zero failures/skips;50 added cases relative to executable baseline. |
| Changed registry test follow-up | 98/98 passed with full backend lint after test-structure correction. |
| Seven unchanged legacy listener cases | Still explicitly BLOCKED here; no new full-suite totals supplied by the user, not claimed passed. |
| Both repository lint commands | PASS; only preexisting frontend browser-mapping age advisory. |
| Frontend authoring build | PASS; all three tracked aggregates byte-identical. No production bundle script exists. |
| Catalog/activity check commands | PASS;300/30 catalog,77 supplement records and all original data preserved. |
| Actual-source Hero pipeline smoke | All ten/20 cards through existing stages, no context mutation. |

Old page fixtures were retargeted to the intentionally new version2 contract, not
weakened. Standalone old rendering/all-omitted and legacy six-name planner assertions
remain. Controlled lower-stage Spotlight/Recommended tests still render their contracts;
ordinary page tests now require genuinely eligible optional names.

New tests cover exact source selection/ordering/cardinality/provenance, invalid/null
progress, missing/mismatched membership/references, duplicates/isolation/empty fallback,
planner exclusions/max-five/zero availability, strict final metadata/indexes, fatal
malformed Hero, raw parser/XSS/URL boundaries, group/pagination/keyboard/focus/resize,
optional media/zero state and teardown. A real native-discovered inert-template action
cloning bug was reproduced offline and fixed by supplying the active document without
relaxing URL rules. Long Hero header containment is checked natively.

### Native actual responses versus controlled contracts

Three immutable user-run evidence folders document the process:

- `2026-12-06T18-17-36-410Z`: first all-ten/90-width source run. Actual10 contexts/pages
  were200. History/BFCache, real rapid overlap, invalid IDs, normal isolation, actual
  owning-terminal outage/keyboard Retry and reduced motion passed. Five interactive
  visual probes wrongly counted the clipped live announcement; the separate controlled
  action case exposed the inert-document bug. Original overall FAIL is retained.
- `2026-12-06T18-37-37-142Z`: fixed parser/probe follow-up. Six profiles/two widths,
  all multi-card native keys/pagination/focus/repeat, drawer and native controlled
  media/empty parsing passed. Application PASS; official shell403 still FAIL.
- `2026-12-06T18-47-16-094Z`: **final current-source10 learners x9 widths =90 passing
  observations**, all application checks PASS, refreshed8 captures. Scoped header
  auto-height and long supporting text containment passed. The verifier's33 current
  frontend fingerprints match checkout bytes;26 retained asset bodies and helper
  source bodies matched actual responses before local shell loading. Original PARTIAL
  is retained because official shell still fails.

Widths:320,360,390,430,600,768,1024,1200,1440px. Checks include actual-response order,
mandatory-first/max-six, correct source fields, exact progress/zero, one H1/unique IDs,
no picker/positive tabindex, no page overflow/clamped text/overlapping sections,
actual track/card geometry and44px controls. No client/API/provider interception or
artificial response delay was used. All actual selected EDS decorators completed;
not all twelve names were selected live. Controlled media/zero-card cases use real
native parser/decorator but are explicitly **not actual learner/model selections**.

Actual history/normal/outage/motion results are retained from the first source run,
not unnecessarily repeated in the final layout pass. Normal/flagless cases generated
zero new synthetic requests/registered assets. Actual outage restored Manager HTTP200,
Welcome Manager and zero repeated assets. No default page or alternate learner was used.
This is native headless Chrome CSS viewport emulation at DPR1, not physical devices,
manual screen-reader/other-engine/WCAG certification. Google transport calls/timing were
not independently instrumented; actual configured backend responses are not a claimed
wire-call count. Unit fake clients are never described as live model evidence.

### Refreshed screenshot evidence

Every capture uses the final actual backend response/current CSS. They are
**learning-surface/Hero evidence, not complete branded EXL shell acceptance**:

| Capture | Viewport | PNG dimensions | State |
|---|---:|---|---|
| Developer full page | 1440 | 1440 x3828 | Mandatory Hero +5 actual optional sections |
| Developer Hero close-up | 1440 | 1152 x740 | First2 of3 source cards |
| Developer Hero later | 1440 | 1152 x795 | Program card, page2 of2 |
| Mobile Hero | 390 | 358 x580 | First course, page1 of3 |
| Mobile Hero later | 390 | 358 x664 | React course, page2 of3 |
| Tablet Hero | 768 | 720 x708 | Two cards, page1 of2 |
| Manager Hero | 1440 | 1152 x646 | Single enrolled program0%; no carousel controls |
| New Joiner Hero | 1440 | 1152 x646 | Single course20%; no extra card/controls |

PNG sizes were checked against actual clip extents. Files/JSON/verifier are session
handoff artifacts, excluded from Git. Earlier failed captures/runs are not overwritten
or relabeled. The visually clipped announcement remains a polite live region; only
the visual measurement was corrected.

## G. Outstanding issues and preservation

- **Official shell BLOCKED:** current native header/footer JS requests at the canonical
  Adobe development origin returned403/ERR_ABORTED, including normal My Hub. Phase24's
  prior HTTP200 is historical, not current acceptance. No alternate origin, proxy,
  replacement markup, local icon substitution or CSS concealment was introduced.
- **Footer icon issue retained:** Phase24's six missing local paths
  `/icons/home.svg`, `/icons/facebook.svg`, `/icons/twitter.svg`,
  `/icons/linkedin.svg`, `/icons/instagram.svg`, `/icons/adchoices-small.svg` remain
  unresolved. Current403 prevents footer decoration, so that icon issue is not falsely
  claimed newly reproduced or fixed.
- **Missing providers/media/actions:** no approved Hero artwork/navigation, Spotlight/
  recommendation, nested curriculum/cohort/discovery, rating or official credential
  provider was enabled. Unknown values remain unavailable; no source record was added.
- **Sandbox:** the seven legacy listener tests hit `listen EPERM127.0.0.1`. All other
  suites passed. No rebind/skip/source workaround or new full-suite success claim.
- **Certification limits:** physical devices, Safari/other engines, manual screen reader,
  full forced-color visual audit and full WCAG certification remain unverified.
- **Preserved:** original learner/catalog/activity files, all existing block JS/CSS/models,
  normal/public ALM boundaries, shared Gemini client, Phase24 sidebar and its tests,
  global page/framework/style files, manifests/authoring aggregates and recovery refs.
  No frontend context fetch/progress derivation/learner switcher, new route, dependency,
  deployment or push.

## H. Next phase recommendation

Stop here. **Phase26 has not started.**
Recommend separately approving Cohort Course Outline **source/contract work first**:

1. Establish an authorized genuine cohort/curriculum provider, or explicitly approve a
   separate synthetic nested curriculum dataset. Existing flat program `courseIds`
   are not weeks/sections/lessons or a cohort identity.
2. Specify stable entity/section/lesson/parent IDs, supplied ordering/enrollment binding,
   nullable per-level completion/progress and approved derivation/navigation rules.
   Preserve unknown versus zero; do not infer curriculum from titles/duration.
3. Review provenance/ownership, strict backend/EDS/raw/frontend contracts and invalid/
   empty/unavailable examples before permitting an accordion/Show more implementation.
4. Obtain authorized official-shell resolution separately before full branded acceptance.
   Do not conceal the403/icon issue while moving to curriculum work.

No Course Outline, Gallery, Discovery, ALM activation or new provider/data is implemented
by this phase or this recommendation.
