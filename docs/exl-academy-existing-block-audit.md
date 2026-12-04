# EXL Academy - Existing Block Audit and My Hub Design Gaps

**Phase 22. Date: December 4, 2026.**

This is a current-source audit and a targeted learner-selector cleanup, not a dashboard
implementation. All proposed blocks, layouts, contracts and policy changes below require
separate approval. Phase 23 has not started.

## 1. Evidence and visual-comparison scope

Both repositories were inspected directly, including decorators, CSS, authoring models,
page loading, API adapters, context preparation, registry, planner, semantic handlers,
JSON population, HTML rendering, source validators and current fixtures. Earlier guides
are supporting material, not proof that a source or feature currently exists.

The reference screenshots mentioned in the brief were not attached. The user explicitly
approved proceeding with the written requirements and marking screenshot-specific
comparisons as pending. Therefore visual compatibility below is a capability assessment,
not a pixel comparison or acceptance of the proposed Adobe Learning Manager composition.
No reference artwork was copied or invented.

Supporting contracts:
[frontend DOM grammar](exl-academy-new-block-frontend-contracts.md),
[existing visual composition](exl-academy-visual-composition.md),
[backend integration](../../exl-academy-backend/docs/exl-academy-backend-block-integration.md)
and [current personalization](../../exl-academy-backend/docs/exl-academy-gemini-personalization.md).
Their historical selector/policy descriptions must be read with their phase updates.

## 2. Verified Git baseline

| Repository | Initial HEAD | Current branch | Recovery branch and original HEAD |
| --- | --- | --- | --- |
| Frontend | `c465fbee5e7be03458964d638785dff51b97e4b2` | `demo/clean-baseline-2026-12-04` | `backup/pre-cleanup-2026-12-04` at `96bc0cd3798ff500500448cfed97223e41ec85f3` |
| Backend | `19cd377267af021093f082e89845f89fcab5a140` | `demo/clean-baseline-2026-12-04` | `backup/pre-cleanup-2026-12-04` at `cc546c9cd265bb886e2a3ca5ccb3589d0cbd04da` |

Both working trees were clean and the expected Phase 21 commits were HEAD before edits.
No reset, stash, branch replacement, recovery-branch change, push or deployment is part
of this phase. Backend application/data files do not need changes for selector removal.

## 3. Current composition, shell and API ownership

- [Draft My Hub](../drafts/my-hub.plain.html) supplies the four legacy `pl-*` roots.
  The [page entry point](../scripts/scripts.js) checks local host and feature flags.
  `mockForYou=1` retains precedence; otherwise `mockLearnerPage=1` mounts the synthetic
  learner controller. Without either flag, the
  [normal controller](../scripts/pl-layout.js) uses the unchanged
  [closed plan](../scripts/pl-plan.js). Normal My Hub does not fetch synthetic content.
- The [synthetic controller](../scripts/mock-learner-page.js) replaces main content
  only, retaining the synthetic H1/disclaimer, loading/error/empty feedback and Retry.
  [Its API utility](../scripts/mock-learner-page-api.js) sends only the validated learner
  ID to `GET http://127.0.0.1:9081/api/mock/learners/{learnerId}/page`, with no-store
  and cancellation. The browser does not separately fetch learner context.
- [Backend routes](../../exl-academy-backend/scripts/mock-for-you.js) also expose
  `GET /api/mock/learners/{learnerId}/context`. The
  [context adapter](../../exl-academy-backend/actions/mock-learner-context/api.js)
  loads four local datasets; the
  [pure context service](../../exl-academy-backend/actions/mock-learner-context/service.js)
  selects and joins only the requested learner's activity.
- The [page service](../../exl-academy-backend/actions/mock-learner-page/service.js)
  passes context through availability/planning, semantic orchestration, typed JSON
  population and escaped EDS HTML rendering. It does not expose a public block/content
  selection override. Dependency-injected test selections are not a production provider.
- [Registry](../../exl-academy-backend/actions/eds-block-registry/registry.js):
  18 descriptors, 11 renderable names and 11 statically planner-eligible names.
  [Availability](../../exl-academy-backend/actions/eds-block-planner/availability.js)
  independently filters to ready sources. All ordinary requests exclude Spotlight
  and Recommended Learning. Legacy `pl-*`, header, footer and fragment are excluded.
- The [planner instruction/schema](../../exl-academy-backend/actions/eds-block-planner/service.js)
  permits only names and order, one to six occurrences, with no mandatory first block.
  It does not select courses/programs, generate learner copy/HTML, infer recommendations
  or compute progress. **No planner rule is changed here.**
- [Local asset loading](../scripts/local-eds-assets.js) resolves modules through
  `import.meta.url` before the shell starts. The
  [synthetic adapter](../scripts/mock-learner-eds.js) prepares 11 JS and 13 CSS resources:
  block styles plus shared/control styles. Retained modules, once-only guards, detached
  decoration and atomic insertion protect later requests from shell path mutation.
- [Header](../blocks/header/header.js) and [footer](../blocks/footer/footer.js)
  delegate to the configured Adobe development modules. They remain outside learner
  results. No replacement, alternate origin, access bypass or global shell edit is made.
- [Authored preview registration](../scripts/learning-blocks.js) and
  [the existing laboratory](../drafts/learning-blocks.plain.html) serve
  `http://localhost:3000/learning-blocks`. Its eight authored examples are contract
  fixtures across different learners, not one person's live recommendations.

The page response still contains exactly
`schemaVersion`, `demoOnly`, `source`, `sections`, `omittedSections`.
Rendered items are `{planIndex, block, html}`; omissions are
`{planIndex, block, status, reason}`. There is no separate profile, carousel, sidebar
or cohort payload. Adding a new block or response field requires deliberate future
backend and strict frontend contract work; arbitrary HTML is not accepted.

## 4. Shared contract and presentation rules

The eight personalized blocks use an introductory H2 row/cell, then item rows with four
physical DIV cells: content H3/description; named facts; media or related-learning text;
supplied actions. Stats instead uses metric identity, label, nullable value, supporting
text. [Shared intro authoring](../models/_learning-intro.json) is separate from each
dedicated item model. Grouped authoring fields must not become extra physical cells.

[Frontend field parsing and primitives](../scripts/learning-block-utils.js) preserve
supplied values, require exact named facts, validate optional images/actions, render
native progress/meter semantics and guard repeated decoration. Missing image/action
means no invented placeholder/link. A missing image resource is removed with a warning.
Known empty authored blocks hide; invalid authored input produces a scoped safe alert.
The live adapter rejects invalid/partial decoration rather than accepting an error card.

[Backend field definitions](../../exl-academy-backend/actions/shared/learning-blocks.js),
[independent JSON validation](../../exl-academy-backend/actions/eds-block-populator/learning-validation.js),
[closed HTML validation](../../exl-academy-backend/actions/eds-html-renderer/validation.js)
and the [inert frontend parser](../scripts/mock-learner-page-api.js) must agree.
Unknown fields, tags/classes/attributes, new names, mismatched progress, unsafe URLs and
unsupported facts are errors, not silently ignored additions. API media URLs must be
supplied root-relative paths; navigation may also use a nonempty fragment. Authoring's
broader same-origin support does not authorize external runtime images or guessed routes.

[Shared CSS](../styles/learning-blocks.css) supplies Roboto-family typography, 12px cards,
16/20/24px grid gaps, visible focus, native progress, forced-color and reduced-motion
treatment. [Page CSS](../styles/mock-learner-page.css) keeps returned sections in one
source-ordered column, at a 1200px usable cap with 16/24/32px gutters and 32/48px section
gaps. It does not add carousels, a sidebar or a guaranteed Hero. No layout redesign is
included in selector removal.

## 5. All eleven implementation and authoring references

Backend groups below refer to the current source, not historical pending descriptor text:

- **A:** original [handlers](../../exl-academy-backend/actions/eds-block-orchestrator/handlers.js),
  [populators](../../exl-academy-backend/actions/eds-block-populator/populators.js) and
  [renderers](../../exl-academy-backend/actions/eds-html-renderer/renderers.js).
- **B:** personalized [handlers](../../exl-academy-backend/actions/eds-block-orchestrator/learning-handlers.js),
  [populators](../../exl-academy-backend/actions/eds-block-populator/learning-populators.js) and
  [renderers](../../exl-academy-backend/actions/eds-html-renderer/learning-renderers.js).
  Each has a separate exact-name mapping for all eight personalized blocks.

| Block | Frontend implementation | Authoring model | Backend |
| --- | --- | --- | --- |
| Hero | [JS](../blocks/hero/hero.js), [CSS](../blocks/hero/hero.css) | [hero](../blocks/hero/_hero.json): image, imageAlt, rich text | A |
| Cards | [JS](../blocks/cards/cards.js), [CSS](../blocks/cards/cards.css) | [card](../blocks/cards/_cards.json): image, rich text | A |
| Columns | [JS](../blocks/columns/columns.js), [CSS](../blocks/columns/columns.css) | [columns](../blocks/columns/_columns.json): row/column counts and child components | A |
| Learning Spotlight | [JS](../blocks/learning-spotlight/learning-spotlight.js), [CSS](../blocks/learning-spotlight/learning-spotlight.css) | [learning-spotlight-item](../blocks/learning-spotlight/_learning-spotlight.json): content, facts, media, two actions | B |
| Learning Stats | [JS](../blocks/learning-stats/learning-stats.js), [CSS](../blocks/learning-stats/learning-stats.css) | [learning-stats-item](../blocks/learning-stats/_learning-stats.json): four scalar cells | B |
| Continue Learning | [JS](../blocks/continue-learning/continue-learning.js), [CSS](../blocks/continue-learning/continue-learning.css) | [continue-learning-item](../blocks/continue-learning/_continue-learning.json): content, facts, media, action | B |
| Recommended Learning | [JS](../blocks/recommended-learning/recommended-learning.js), [CSS](../blocks/recommended-learning/recommended-learning.css) | [recommended-learning-item](../blocks/recommended-learning/_recommended-learning.json): content, facts, media, action | B |
| Learning Path | [JS](../blocks/learning-path/learning-path.js), [CSS](../blocks/learning-path/learning-path.css) | [learning-path-item](../blocks/learning-path/_learning-path.json): content, facts, prerequisites, action | B |
| Skills Development | [JS](../blocks/skills-development/skills-development.js), [CSS](../blocks/skills-development/skills-development.css) | [skills-development-item](../blocks/skills-development/_skills-development.json): content, facts, related learning, action | B |
| Explore Categories | [JS](../blocks/explore-categories/explore-categories.js), [CSS](../blocks/explore-categories/explore-categories.css) | [explore-categories-item](../blocks/explore-categories/_explore-categories.json): content, facts, media, action | B |
| Achievements | [JS](../blocks/achievements/achievements.js), [CSS](../blocks/achievements/achievements.css) | [achievements-item](../blocks/achievements/_achievements.json): content, facts, media, action | B |

The original three registry descriptors intentionally retain historical `pending`
readiness text. The actual implementations above and the
[renderable accessor](../../exl-academy-backend/actions/eds-block-registry/registry.js)
establish that their runtime stages exist. Do not copy that old text as a new missing
implementation finding. It is not corrected as an unrelated Phase 22 registry change.

## 6. Per-block capability and reuse decisions

### Hero

**Retain for backward compatibility but do not place in the new layout.**
Current semantic data is persona ID, job role, interests and optional simulated skills.
The API renders a text-only H2/facts cell. The JS module is empty: there is no Hero
decorator or carousel controller. Generic authored CSS supports a background picture,
white H1 and desktop padding; scoped synthetic CSS deliberately makes the text Hero
compact. Although its authoring model supports an image and rich text, the runtime
grammar rejects images/actions here. No name-based welcome, slides, progress or
navigation source exists in this contract. Invalid profile data blocks it; otherwise
it is planner-available, optional and orderable anywhere.

### Cards

**Retain for backward compatibility but do not place in the new layout.**
Current data is every explicit joined enrollment: exact LO ID/title/type/state/progress
and optional description, not a filtered Continue or recommendation list. The runtime
uses one text body cell per card. The decorator makes UL/LI, optimizes authored pictures
and retains rich content. Generic CSS uses auto-fill 257px tracks; synthetic overrides
use shrinkable one/two/three-column grids. Authored images/links are possible, but the
current original-block API grammar supplies neither. No activity is empty; bad joins
block; malformed data fails. It remains statically eligible and dynamically available
when activity exists. Do not duplicate its all-enrollment summary beside new semantic
course sections merely to fill space.

### Columns

**Retain for backward compatibility but do not place in the new layout.**
Current data is course, program and overall summary groups, each with catalog/activity
totals and exact state counts. The API produces one three-cell row. The decorator
derives its column class from the first row and handles authored image columns; base
CSS stacks below 900px, while the synthetic page scopes its own card-grid presentation.
Its row/column authoring model is not a new KPI schema. Runtime images/actions are not
supplied. Missing summaries block; invalid summaries fail; valid summaries are ready
and planner-eligible. Prefer Learning Stats for the future dashboard's learning metrics.

### Learning Spotlight

**Retain for backward compatibility but do not place in the new layout.**
Exactly one explicitly selected course/program is required. Fields are kind, LO ID,
title and optional description/category/difficulty/duration/image/primary/secondary
actions. The decorator enforces one item and makes a pale feature surface; optional
media splits into a 3:2 desktop grid from 900px. No progress, rating, multiple slides
or learner welcome exists. Missing feature provider is blocked; explicit null is empty;
bad references/fields are errors. Static eligibility is true, but ordinary planner
availability is blocked. A preview selection does not activate it.

### Learning Stats

**Reuse without changes.**
The four-cell metric contract and DL tiles already support exact numbers, null values
and supporting text. Metrics are ENROLLED-only courses, STARTED courses, completed
courses, active programs, completed programs, recorded learning hours and assessed
skills. Active programs is intentionally null; unavailable HR session coverage does
not become zero hours. Grid density is one below 360px, two from 360px, four at desktop,
with count-aware collapse. There is no image/action contract. Valid zero/null metrics
remain visible; malformed/duplicate metrics fail. It is ready and planner-eligible.
Do not silently relabel ENROLLED-only as all enrollments or invent a new KPI.

### Continue Learning

**Extend its frontend presentation.**
Reuse the current contract and source rule: only actual course/STARTED records with
exact progress strictly between 0 and 100. Available fields are LO ID/title/description,
category/difficulty/duration/delivery format, state/progress and optional image/action.
The decorator already renders course type, metadata, state, native progress and a
supplied resume action. CSS is currently a one/two/three-column grid, not a carousel.
Original courses lack enriched metadata; no runtime resume/thumbnail resolver exists.
No started courses is empty, not an error or fabricated ENROLLED course. Malformed
progress is rejected. Static eligibility is true and readiness is learner-specific.
Preserve current source order unless a separate ordering change is approved.

### Recommended Learning

**Extend its frontend presentation, while keeping its source gate blocked.**
Kind/LO ID/title are required; optional description, category, difficulty, duration,
delivery format, skills, reason, image and action already exist. The decorator renders
course/program chips, metadata, supplied reasons/actions and a one/two/three-column
grid. There is no rating or progress field. An absent provider blocks it; an explicitly
approved empty list is empty; duplicate/invalid selections fail. It is statically
eligible but never an ordinary planner candidate today. A carousel layout cannot
establish recommendations, and catalog membership is not recommendation evidence.

### Learning Path

**Reuse with visual enhancements as a detailed single-program view, not a gallery.**
Data is one enrolled program summary followed by its explicit ordered course members,
their states/progress and supplied prerequisites. The frontend authoring contract can
also express module/milestone rows and access states; the current backend emits only
summary/course rows and does not invent module, milestone, lock or access decisions.
The decorator permits at most one leading summary and builds a vertical OL journey.
CSS supplies a natural-height program summary and connected steps. There is no image
field; one optional supplied action exists but has no current navigation provider.
No enrollment is empty. Ambiguous program choice, null legacy membership or missing
member activity blocks the view. Malformed evidence fails. Static eligibility is true;
current Developer needs an explicit trusted program choice, not a first-program default.

### Skills Development

**Reuse with visual enhancements.**
The contract separates declared skills, interests, goals, completion evidence and
assessment-backed practice. It carries related learning and an all-or-none
score/scale/date/practice-label/provenance bundle. The decorator uses evidence chips,
native meter, exact raw score and a nonofficial practice notice; unassessed remains
Not assessed, not 0. Cards are one column then two at desktop. No image field exists;
an optional action is supported but no production destination is supplied. Missing
rich evidence blocks; known empty skills is empty; inconsistent assessments fail.
It is statically eligible and available for current nonempty evidence. Do not turn
interests/completion alone into assessed proficiency.

### Explore Categories

**Reuse with visual enhancements, only for course-category exploration.**
Data is the seven approved category names with actual course counts and subcategories;
optional description/image/action are supported. The decorator makes count/category
cards with optional 64px artwork; grid density is one/two/four, with count-aware collapse.
Current runtime supplies no artwork or category destinations. The 281 categorized
courses exclude the 19 preserved unclassified originals. Duplicate/unknown categories
fail; incomplete category coverage blocks planner availability. It is currently ready
and statically eligible. These categories are not cohort discovery categories/filters.

### Achievements

**Reuse with visual enhancements.**
Only explicit synthetic course/program completion awards are accepted, with exact LO,
related title, completed state, date, provenance and optional linked internal completion
record. Optional image/action fields exist, but no current artwork/download destination
is supplied. The decorator uses completion notices, date and certificate-availability
text; cards are one/two/three columns with optional 96px media. No explicit awards is
empty; missing rich evidence blocks; contradictory completion/record relationships fail.
It is statically eligible, but only learners with explicit awards are dynamically ready.
Use the fact label **Award type**. Internal synthetic records are not official certificates.

## 7. Actual data availability and ownership

The [expanded catalog](../../exl-academy-backend/mocks/for-you-catalog.v2.mock.json),
[profile fixture](../../exl-academy-backend/mocks/learners.mock.json),
[baseline activity](../../exl-academy-backend/mocks/learner-activity.mock.json) and
[rich supplement](../../exl-academy-backend/mocks/learner-activity.v2.mock.json) remain
unchanged. [Catalog validation](../../exl-academy-backend/actions/mock-catalog/validation.js)
and [activity validation](../../exl-academy-backend/actions/mock-learner-activity/validation.js)
own their schema and preservation invariants.

| Field/source | Actually available | Limit |
| --- | --- | --- |
| Profiles | 10 IDs, persona, job role, interests; optional simulated skills | No personal/display name, avatar, authentication or signed-in identity |
| Catalog identity/text/type | 300 courses, 30 programs; all have exact ID/title/description/type label | Catalog presence is not enrollment/recommendation |
| Enriched course metadata | Category/subcategory/difficulty/duration/skills/format on 281 additions | Original 19 remain without those fields |
| Course artwork | 281 explicit `thumbnail: null`; original 19 omit thumbnail | Zero approved catalog thumbnails or image alternatives |
| Program metadata | Category/objectives/duration/ordered `courseIds` on 21 additions | Original 9 lack those additions; no program images/navigation |
| Program membership | 126 explicit course references across the 21 added programs | Course membership is not cohort/week/module/lesson curriculum |
| Activity | 4 original + 77 supplemental snapshots = 81: 71 courses, 10 programs | No extra enrollment inferred from catalog/skills/goals |
| Course progress | Explicit ENROLLED=0, STARTED in (0,100), COMPLETED=100 | No nested section/lesson progress or rating |
| Program progress | Nine derived program snapshots; one legacy recorded snapshot | Legacy membership/counts remain null |
| Evidence | 23 goals, 39 skill records, 10 fictional assessments, 335 events, 84 sessions | Events/sessions do not define curriculum lessons |
| Awards | 4 explicit awards, 2 internal synthetic completion records | No external certificate/download/badge-art provider |
| Time | Recorded sessions total 2,760 minutes/46 hours; HR coverage unavailable | Course estimates are not learner time |
| Actions/media | Optional typed fields on supported contracts | No approved runtime content-navigation or media lookup |
| Recommendation/feature selection | Explicit trusted test/rendering inputs exist | No approved ordinary planner provider/policy |
| Cohort discovery/curriculum | No source in the synthetic page context or fixtures | Requires an approved schema, provider or separately approved synthetic dataset |

The [rich activity service](../../exl-academy-backend/actions/mock-learner-activity/service.js)
owns session aggregation, latest explicit skill assessments and program evidence.
Program percentage is the existing equally weighted member-course mean, with existing
edge-safe rounding. It is not duration weighting, completed-count percentage or a
cohort-readiness measure. Practice bands remain 0-39 Foundation, 40-69 Developing,
70-84 Applied, 85-100 Advanced; no scoring/mapping changes are proposed here.

Current course/program enrollment counts by learner are respectively:
001 8/2, 002 8/1, 003 8/1, 004 8/1, 005 8/1, 006 8/1, 007 8/1, 008 6/1,
009 7/1, 010 2/0. A gallery must not manufacture multiple personalized paths for learners
who have only one or none. Business's original empty baseline is preserved even though
its approved rich supplement supplies current activity.

## 8. Standard Hero Carousel evaluation

| Option | Current evidence | Decision |
| --- | --- | --- |
| Extend Hero | Empty JS, authored background/rich-text model, but live profile-only text grammar; no slides/progress/actions/welcome payload | Not the cleanest: would widen an established original contract and alter its semantics across validation layers |
| Extend Learning Spotlight | Enforced single selected feature in both backend and frontend; no state/progress; feature provider absent | Retain its single-feature meaning. Multiple selected slides would be a different contract, not just CSS/arrows |
| New `personalized-hero-carousel` | Distinct multi-item welcome/banner role and future mandatory placement | Recommended, subject to approval and source/contract work; reuse existing card, action, progress and media primitives |

Future content must explicitly supply welcome copy based on permitted profile fields,
approved banner artwork, ordered course/program card references and available metadata.
There is no personal name today; do not invent one. Selection/ordering rules for Hero
cards need approval and must not be disguised as an existing feature/recommendation
provider. Copy real progress only where the card is joined to explicit activity.
Missing image/primary/secondary action is not permission to fabricate one.

Manual arrows, position indicators and responsive card widths need new frontend
presentation and accessible state: keyboard-operable controls, meaningful labels,
announced positions, visible focus, no trap, reduced-motion support and correct zero/one
item behavior. No automatic rotation is recommended or approved.

Guaranteed top placement cannot be achieved by hoping Gemini chooses Hero or by
silently reordering its returned sections. A future backend-owned mandatory section,
separate from optional Gemini selection, requires explicit page/planner/parser contract
approval. Recommend reserving one of the six total content instances for this section
and permitting at most five optional selected instances. This is a future policy change,
not current behavior or permission to return seven blocks.

## 9. Cohort Course Outline source audit

**Candidate: new `cohort-course-outline`; backend dependency, not implementation-ready.**

| Required field/behavior | Current source and schema owner | Finding |
| --- | --- | --- |
| Course/program ID and title | Catalog and selected enrollment; mock catalog/context services | Available for those entities, not a separate cohort |
| Course/program state and exact overall progress | Validated activity; rich activity service | Available for explicit enrollment; do not relabel as cohort/section progress |
| Cohort identity/name/enrollment relationship | No field in synthetic profile/catalog/activity/context | Missing; obtain approved ALM/provider mapping or approved synthetic schema |
| Curriculum sections, ordered weeks/modules | Added program `courseIds` is a flat course sequence only | Missing; no week boundaries, section IDs or hierarchy |
| Nested lessons/activities and their ordering | No nested curriculum source | Missing; generator variables named `lessons` become whole catalog courses |
| Section/lesson completion and exact progress | No section/lesson-level activity | Missing; do not infer from duration, course completion or program mean |
| Approved See courses / lesson destination | No current runtime navigation source | Missing; provider must supply validated destinations |
| Cohort start/schedule | No synthetic cohort schedule | Missing; learner `dateStarted` is not cohort starting date |
| Expand/collapse and Show more/less | No existing meaningful curriculum accordion in these eleven blocks | New accessible frontend state over supplied hierarchy; not a learner-switching control |

There is relevant **legacy code**, but it is not an approved source for this page:
[ALM client](../../exl-academy-backend/actions/shared/alm.js) fetches
`/enrollments?include=learningObject,loInstance&filter.loTypes=learningProgram,course&includeHierarchicalEnrollments=true&sort=-dateEnrolled`.
The [legacy normalizer](../../exl-academy-backend/actions/learner-context/normalize.js)
calls enrolled learning programs `cohorts`, uses the learning-object ID as cohort ID,
reads enrolled-instance `startDate`, and flattens mandatory section `loIds` into
`requiredAssets`. It does not expose a nested lesson/section-progress schema.
The [internal provider](../../exl-academy-backend/actions/learner-context/api.js)
is configured-token-owner scoped, not the ten synthetic URL learners.

Likewise [legacy cohort readiness](../blocks/pl-cohort-readiness/pl-cohort-readiness.js)
expects frontend instance `dateStart` and sub-LO completion for a readiness checklist.
Its [content access helper](../scripts/pl-alm.js) is disabled; the
[public composition action](../../exl-academy-backend/actions/compose-plan/index.js)
remains closed. These differently shaped assumptions are not proof of a working cohort
curriculum/discovery provider. No ALM call was made or endpoint enabled for this audit.

The ALM/backend integration owner must establish the actual authorized cohort/instance,
curriculum and progress schemas and access boundary before implementation. This audit
does not invent an ALM curriculum endpoint. An explicitly approved synthetic dataset is
an alternative future decision, not an addition authorized by this phase.

Learning Path cannot simply substitute: one ordered program-course list is not a
cohort/section/lesson tree. The illustrative TCPL title, Kick Off and Week names must
remain reference content, never code constants or authoring-model defaults.

## 10. Continue and Recommended carousel fit

| Card requirement | Continue | Recommended |
| --- | --- | --- |
| Title/description/type | Existing course projection | Existing supplied course/program selection |
| Delivery/difficulty/duration | Existing optional catalog fields; enriched additions only | Existing optional catalog fields |
| Image and alt | Existing optional contract, no current source | Existing optional contract, no current source |
| Rating | Not in source or contract | Not in source or contract |
| Progress | Existing exact STARTED-course value | Not in current contract; do not infer enrollment/progress |
| Destination | Optional action supported, no approved resume resolver | Optional action supported, provider/destination absent |
| Horizontal cards/arrows | Not implemented; extend existing frontend presentation | Not implemented; same presentation opportunity, source still blocked |

Reuse these block names and shared card primitives rather than add duplicate carousel
blocks. Add horizontal scrolling/manual controls only in an approved later phase, with
keyboard/focus and item-count tests. Optional existing image/action fields need approved
backend source wiring, not a new parallel field vocabulary. Ratings would require
separately approved schema/source/validator changes; omit them until actually supplied.
Do not use source-less preview data to populate the live Recommended carousel.

## 11. Learning Paths Gallery evaluation

**Recommend new `learning-paths-gallery` after contract/source approval.**

The existing Learning Path is one program's detailed summary and ordered course journey.
A gallery is a list of multiple program summaries. Its contract should identify each
program and supply title, description, optional approved image/action, known estimated
duration, known course count and explicitly supplied learner progress.

The catalog already contains 30 programs, but only the 21 additions have membership
and estimated duration. Current selected enrollments support a truthful enrolled-path
gallery: Developer has two, learners 002-009 one each, New Joiner none. The legacy
Developer program retains unknown membership/count/duration rather than guessed values.
Do not label all 30 catalog programs as personalized paths or recommendations.
Discovery/catalog browsing would require an explicitly different approved selection rule.

Generic Cards has reusable visual ideas, but its runtime contract is all-enrollment
text facts, without gallery filtering/metadata/media. Multiple summary rows would
violate Learning Path's one-leading-summary contract. A distinct gallery is justified;
reuse shared card/media/action helpers rather than clone their implementation.
No new gallery, selector, navigation target or membership is created in Phase 22.

## 12. Cohort Discovery evaluation

**Candidate: new `cohort-discovery`; visual/design candidate with backend dependency.**

No approved synthetic cohort-discovery fixture/API exists. The legacy
[retrieval action](../../exl-academy-backend/actions/retrieval/index.js) ranks selected
learner continuation/cohort-prep and course-related candidates. It is not a public
cohort catalog, cohort-category/filter API or approved source for this synthetic page.
The ALM client's course catalog/related/recommendation methods do not establish that
cohort name/image/duration/delivery/start date/rating/destination fields are available.

The future owner must supply real cohort identity and discoverability, category/filter
semantics, approved artwork, duration/type/start date, optional rating provenance and
detail destinations, plus empty/unavailable/error rules. These fields are missing
from the current mock context. A learner start date is not a cohort starting date.
Never substitute Explore Categories' seven course categories or derive a schedule
from a program's course estimates. No cohort cards or fake recommendations are added.

## 13. Persistent left sidebar evaluation

There is no reusable persistent six-item dashboard sidebar in local My Hub markup,
controllers or block inventory. The remote header's global navigation is not that
component, and its internal layout is not locally owned.

Recommend a future **synthetic-dashboard shell component**, not a Gemini content block
or a remote-header replacement. Scope layout/CSS to the opted-in synthetic main; keep
header/footer, ordinary section styles and normal My Hub untouched. Do not reuse the
legacy global dense hub grid as the new dashboard layout.

Required items: My Hub, My Learning, My Achievements, Premium Search, Instructor View,
Help Center. Only My Hub should be a functional navigation link, preserving the valid
demo flag and learner URL. Other entries should be clearly static/non-navigating, not
fake `#` links implying implemented destinations. Keep current-page semantics,
keyboard/focus and responsive overflow/navigation access in the later design.
There is no learner-selection menu, card, modal or button in this proposal.

## 14. Consolidated block-gap decision matrix

| Requirement | Existing block/component | Reuse / Extend / New | Data source available? | Decision |
| --- | --- | --- | --- | --- |
| Standard hero carousel | Hero; single-item Spotlight; shared card primitives | New `personalized-hero-carousel` | Profile and enrolled item facts partly; welcome/artwork/card-selection/navigation not approved | Dedicated multi-item contract and mandatory placement; preserve both old blocks |
| Course Outline | Single-program Learning Path; disabled legacy readiness | New `cohort-course-outline` | Overall enrollment facts only; cohort/nested curriculum/progress/navigation missing | Backend-dependent; do not implement against flat membership |
| Learning Stats | Learning Stats | Reuse without changes | Yes, with existing null metrics | Reposition only in approved future composition; no invented metrics |
| Continue Learning carousel | Continue Learning | Extend frontend presentation | STARTED course facts yes; artwork/resume source absent | Reuse contract/name and exact progress; source wiring before actionable image-led cards |
| Recommended Learning carousel | Recommended Learning | Extend frontend presentation | No approved recommendation provider | Keep ordinary planning blocked; no visual filler data |
| Learning Paths Gallery | Learning Path detail; shared cards | New `learning-paths-gallery` | Enrolled program metadata partly; images/URLs absent | Distinct multiple-program summary; preserve unknowns and 0/1-item cases |
| Cohort Discovery | Explore Categories is a different entity | New `cohort-discovery` | No approved cohort discovery source | Design candidate only until backend source/schema exists |
| Skills Development | Skills Development | Reuse with visual enhancements | Yes, with explicit evidence and nullable assessment | Preserve practice provenance and unassessed state |
| Achievements | Achievements | Reuse with visual enhancements | Explicit awards for four records only | Preserve empty states, internal records and nonofficial notices |
| Explore Categories | Explore Categories | Reuse with visual enhancements | Seven course categories/counts; no navigation/media | Keep course exploration separate from cohorts |
| Persistent sidebar | No local equivalent; remote global shell retained | New gated shell component, not EDS content | Static labels/current URL available | Only My Hub navigates; no selector or global shell changes |

No existing block is deleted or replaced in the current implementation.
The original Hero/Cards/Columns and single-feature Spotlight remain compatible.

## 15. Recommended future hierarchy, not a fixed eleven-section page

1. Existing Adobe header/navigation, unchanged.
2. Opted-in dashboard shell: persistent left navigation beside content.
3. Synthetic disclosure and necessary live feedback, with no learner-switching UI.
4. Guaranteed standard Hero Carousel as the first dashboard content section.
5. At most five source-ready optional content instances, preserving the approved
   future planner's order. Candidates include Stats, meaningful Course Outline,
   Continue, Recommendations, Paths Gallery, Skills, Achievements, course categories
   and cohort discovery, **only after each required source/contract is approved**.
6. Existing Adobe footer, unchanged.

This is a hierarchy of roles and candidate slots, not permission to render every
candidate or exceed six instances. Course Outline/Discovery and Recommendations
must remain absent/unavailable when their sources do not exist. Current detailed
Learning Path can remain a compatible detail view, not masquerade as either new block.

For a future dashboard-specific candidate inventory, prefer semantic new/existing
learning blocks over overlapping original profile/activity summary blocks, while
retaining old contracts for compatibility. Any mode-specific inventory, compulsory
section budget or page-version change requires explicit approval; current eleven-name
eligibility, returned order and six-instance validation remain unchanged in Phase 22.

## 16. Implemented selector cleanup and preserved shared logic

Only two application files change:

- [Controller](../scripts/mock-learner-page.js): remove the learner label, SELECT,
  OPTION builder, change listener and selector-driven history rewrite/disabled state.
  Initial load and Retry read the first `learner` URL parameter. The prior implicit
  Developer fallback on missing parameter is removed to meet the explicit requirement.
  The safe message now directs the user to the URL instead of a removed profile control.
- [Scoped CSS](../styles/mock-learner-page.css): remove selector/label styles,
  selector-only border token and two-column control layout; retain Retry focus,
  forced-color treatment, heading, disclaimer, feedback and results layout.

[Controller tests](../test/mock-learner-page.test.mjs) retain mount-once, cancellation,
stale-response/late-decoration, shell isolation, empty/error/Retry and local asset tests.
Old selector interactions are retargeted to explicit URL-selected controller loads;
the controlled fake DOM is not presented as native browser history evidence.
The existing all-ten URL/API test now rejects any selection control, and missing-ID
coverage is added to the existing invalid-input matrix. One new case checks that Retry
reads the current URL rather than restoring an earlier learner.

The immutable ten-learner roster remains an ID-validation allowlist, not UI generation.
AbortController, generation checks, active-request deduplication, detached staging,
strict response parsing, atomic insertion, local-before-remote assets, the synthetic
heading/disclaimer and accessible feedback/Retry are retained. The public controller's
shared load/ready behavior is not removed merely because selector interaction is gone.

There is no replacement menu, sidebar, modal, switching card/button, hardcoded default,
new learner-selection API, redirect or URL normalization. Ordinary document navigation,
reload and browser history own manual URL changes; no new SPA router is introduced.
The independent `mockForYou=1` persona demo remains unchanged and takes precedence.
No future Course Outline expand/collapse code is removed or disabled.

## 17. Ten URL-only manual test cases

Use the documented existing servers: frontend `http://localhost:3000`, backend
`http://127.0.0.1:9081`. Do not start duplicate listeners or modify credentials/ports.

| Profile | URL |
| --- | --- |
| Developer | [DEMO_USER_001](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_001) |
| Business | [DEMO_USER_002](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_002) |
| Manager | [DEMO_USER_003](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_003) |
| Data Scientist | [DEMO_USER_004](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_004) |
| UX Designer | [DEMO_USER_005](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_005) |
| Marketing Specialist | [DEMO_USER_006](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_006) |
| Project Manager | [DEMO_USER_007](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_007) |
| HR Professional | [DEMO_USER_008](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_008) |
| Cloud Engineer | [DEMO_USER_009](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_009) |
| New Joiner | [DEMO_USER_010](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_010) |

For each URL, enter it manually, navigate, wait for ready feedback and inspect
learner-specific source values. There must be no synthetic learner SELECT, label,
menu, input or switching button. Keep heading/disclaimer and status/Retry.
Reload; verify the same URL/learner remains. Navigate to another learner and use
Back/Forward; verify restored document/URL/content agree. Plans can legitimately vary.
Use browser Network tools when raw request/status/response proof is required; do not
intercept/substitute API responses or claim provider calls from DOM text alone.

Additional cases:

- `?mockLearnerPage=1` without learner: error, no fallback/profile request.
- Empty, malformed, unknown or case-changed learner: safe error, empty results.
- `?mockLearnerPage=1&learner=DEMO_USER_004&learner=DEMO_USER_010`: first ID wins.
- An invalid/empty first learner followed by a valid one: rejected, not rescued by
  the later value. Other query parameters, duplicate values and fragments are not rewritten.
- [Normal My Hub](http://localhost:3000/my-hub): no synthetic controller, feedback,
  selector or data. Also test a learner parameter without the enable flag.
- Recoverable service error: restore the authorized backend and use Retry; do not
  substitute another profile. Delayed old requests/decorations must not replace newer data.
- Source-blocked Spotlight/Recommended remain absent; no plan exceeds six instances.

## 18. Regression evidence and limits

Phase 21 total: **1,214 tests = 180 frontend + 1,034 backend**.
Phase 22 discovers **1,215 = 181 frontend + 1,034 backend**. No test file/case is removed.
Existing selector-specific cases protect equivalent shared behavior after UI removal;
the additional case protects URL-based Retry.

| Check | Result |
| --- | --- |
| Pre-change frontend `npm test` | 180 passed, 0 failed/skipped |
| Focused controller tests | 18 passed, 0 failed/skipped |
| Post-change frontend `npm test` | 181 passed, 0 failed/skipped |
| Unchanged full backend `npm test -- --runInBand` | 1,034 discovered: 1,027 passed, 7 runner failures due to sandbox loopback listening |
| Frontend lint | Passed after correcting one new test-only destructuring lint error |
| Backend lint | Passed |
| Frontend `npm run build:json` | Passed; no authoring models changed |
| Backend `check:mock-catalog`, `check:mock-activity` | Passed; 300/30 catalog and approved supplemental evidence preserved |
| Existing context adapter, in process | All ten return 200 and exact requested ID; malformed/missing return 400, unknown formatted ID 404 |
| Existing page error adapter, in process | Missing/malformed 400 and unknown 404 before planner invocation |
| Deterministic handler -> population -> rendering smoke | 79 ready source-bound sections over all ten learners, plans in groups of at most six; no Gemini or HTTP |

The seven failures are in the unchanged legacy loopback server suite:
`listen EPERM 127.0.0.1`, followed by cleanup's server-not-running errors.
They were present before this phase's edits in this sandbox. Phase 21's native
1,034-pass run is historical, not a current Phase 22 rerun. The user instructed
continuing the independent work while keeping these seven checks explicitly blocked.
They were not skipped, deleted, weakened, rebound or retried through another mechanism.
Current aggregate is **1,208 passed plus seven sandbox-blocked runner failures**, not
1,215 passed. Permit loopback listening or run the unchanged full suite in an authorized
Terminal to complete that validation.

A direct agent curl to the existing loopback context endpoint could not connect despite
listener ownership being visible. Native browser observations and in-process API checks
must be reported separately from successful raw HTTP capture. Browser tools used for
this phase do not expose raw API response/status/provider traces; no fresh real-Gemini
call count or raw-plan/DOM equality is certified.

Native integrated-browser navigation reached ready state for all ten explicit learner
URLs, with matching selected-profile evidence, no visible learner selector, no unavailable
Spotlight/Recommended block and at most six rendered instances. Reload preserved learner
010; Back restored 009 and Forward restored 010 with the correct content. Missing/unknown
IDs showed the safe alert, Retry and no learner results; keyboard Retry on the unknown ID
did not choose another learner. Normal My Hub and a learner parameter without the demo
flag retained the closed ordinary content and actual Adobe header/footer. A native crop
captured the retained heading/disclaimer/status without a selector. No API interception
or substituted Gemini client was introduced. Detailed per-profile rendered orders are
recorded in the Phase 22 handoff; controlled stale-response tests remain distinct from
these native document-navigation checks.

Existing Adobe IMS CORS/CSP/resource warnings are outside this cleanup. No dependency
update is made for the nonblocking baseline-browser-mapping age notice. Screenshot
comparison remains pending as agreed; existing source inspection does not certify
pixel fidelity or full remote-shell visual acceptance.

## 19. Approval dependencies before implementation

No additional decision is needed to remove the selector or finish this written-source
audit. Future work needs explicit approval for:

1. The four candidate block identities and their distinction from retained contracts.
2. Reference screenshots and approved banner/card artwork, alternatives and responsive
   treatment. Missing artwork is not permission to copy a reference asset.
3. Hero welcome wording using actual available profile fields, its card-selection rule,
   deterministic top placement, page-contract compatibility and the reserved six-instance
   budget. Any dashboard-specific planner inventory/schema change must be reviewed.
4. Approved media/navigation mapping and allowed destination policy. Existing placeholders,
   catalog IDs, title-derived paths and preview fragments are not production URLs.
5. Enrolled-only versus explicitly sourced discovery selection for Paths Gallery.
6. A genuine cohort/instance/curriculum/progress/discovery schema, provider ownership and
   access control, or separately approved synthetic fixtures. No such data is authorized
   by this audit.
7. An approved recommendation/feature-selection provider before changing ordinary source
   availability; current gates remain in force.

## 20. Exact proposed Phase 23 scope - not started

Recommend a separately approved **source-ready My Hub shell and standard Hero increment**:

1. Resolve the Hero artwork/navigation/card-source decisions and approve the versioned
   composition/validation budget before writing the new mandatory-section pipeline.
2. Implement only a synthetic-main-scoped responsive shell/sidebar: My Hub functional,
   five static entries, existing Adobe header/footer and normal My Hub unchanged.
3. Implement the approved `personalized-hero-carousel` contract end to end with manual,
   accessible controls and guaranteed first placement; no automatic rotation, fabricated
   name/content or seventh block.
4. Reuse unchanged Stats and extend existing Continue Learning presentation rather than
   add duplicate blocks. Use only approved available metadata/media/actions, preserving
   exact STARTED eligibility, progress, URL selection, feedback and stale-request safety.
5. Add focused contract/decorator/keyboard/responsive tests plus the full existing
   regression suite and fresh unintercepted browser acceptance.

Defer Course Outline and Cohort Discovery until their actual data contracts exist.
Treat Paths Gallery as a separate approved follow-on contract, not a rushed conversion
of Learning Path. Keep Recommendations blocked without its provider. Do not activate
the closed ALM chain, change learner/catalog fixtures, bypass the Adobe shell or implement
any of these next-phase recommendations as part of Phase 22.
