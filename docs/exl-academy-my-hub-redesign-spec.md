# EXL Academy My Hub - Redesign Specification

**Phase 23 | December 4, 2026 | Design recommendation awaiting user approval**

Companions: [responsive wireframes](exl-academy-my-hub-wireframes.md) and
[block implementation roadmap](exl-academy-my-hub-block-roadmap.md).

## 1. Executive summary and scope

Design a learning workspace with an owned, persistent desktop sidebar, a mandatory
personalized Hero Carousel, purposeful active-learning and development groups, and
conditional curriculum/discovery sections. Retain the actual EXL shell, typography,
source provenance and URL-only learner selection.

**This phase implements nothing.** Only these three new Markdown documents are added.
There are no JS/CSS/model, decorator, handler, renderer, planner, API, fixture, catalog,
dependency, normal-page or remote-shell changes. The implementation suggested under
"Phase 23" in the earlier audit is superseded by this design-only brief; implementation
is now proposed for Phase 24 after explicit approval.

Reference coverage is **one inspected image out of four requested**. The user explicitly
approved proceeding with that image and marking references 2-4 NOT VERIFIED.
R2-R4 are not reconstructed from the written brief, earlier demo captures or imagination.
Consequently this is a source-grounded proposed design, not four-reference visual acceptance.

Design goals:

- Give orientation and meaningful next steps without an eleven-section wall of cards.
- Reuse existing semantic blocks instead of adding duplicate carousel implementations.
- Make source gaps, unknown progress and synthetic evidence honest rather than decorative.
- Preserve one page H1, source/visual/keyboard order, responsive reflow and reliable Retry.
- Keep the dashboard scoped to the opted-in synthetic experience, never normal My Hub.

## 2. Baseline, evidence labels and authority

| Repository | Verified initial HEAD | Branch |
| --- | --- | --- |
| Frontend | `cd381ad6d3c998e312aff18dfa191b96a5cf6c78` | `demo/clean-baseline-2026-12-04` |
| Backend | `19cd377267af021093f082e89845f89fcab5a140` | `demo/clean-baseline-2026-12-04` |

Both trees were clean. Both `backup/pre-cleanup-2026-12-04` recovery references are
preserved. Neither a backend commit nor a push is required by this phase.

| Label | Meaning in this specification |
| --- | --- |
| VERIFIED | Directly inspected current source/schema or visible R1 pixels; not a new live-provider result |
| SYNTHETIC | Values exist only in the approved fictional demo datasets |
| INFERENCE | A qualified interpretation, not a confirmed behavior/source |
| PROPOSED | A selected future design/contract rule; not implemented or already user-approved |
| UNKNOWN | Evidence does not establish the fact |
| BLOCKED | Requires an approved source, asset, authorization or integration |

Data may be **VERIFIED structurally and SYNTHETIC in value**. A screenshot never upgrades
a missing source to VERIFIED. R1 geometry estimates below are approximate visible
bounds, not measured browser CSS or a responsive trace.

Reviewed in full: the Phase 22 A-G handoff and
[20-section audit](exl-academy-existing-block-audit.md), the
[Phase 12 foundation](exl-academy-design-foundation.md),
[Phase 16 DOM contracts](exl-academy-new-block-frontend-contracts.md),
[Phase 17 backend integration](../../exl-academy-backend/docs/exl-academy-backend-block-integration.md),
[Phase 18 personalization](../../exl-academy-backend/docs/exl-academy-gemini-personalization.md),
[Phase 19 composition](exl-academy-visual-composition.md), the full 24-section Phase 20
handoff, and its [validation/runbook](exl-academy-final-demo-validation.md).
The complete session handoffs remain with their delivered evidence, not copied into Git.
Historical Phase 12/16/17 availability statements are not current source authority.

Current code checks include the [controller](../scripts/mock-learner-page.js),
[API/parser](../scripts/mock-learner-page-api.js),
[registry](../../exl-academy-backend/actions/eds-block-registry/registry.js),
[planner](../../exl-academy-backend/actions/eds-block-planner/service.js),
[source-bound handlers](../../exl-academy-backend/actions/eds-block-orchestrator/learning-handlers.js)
and [logical fields](../../exl-academy-backend/actions/shared/learning-blocks.js).

## 3. Screenshot-by-screenshot analysis

### R1 - Sidebar, illustrated welcome and Course Outline

**VERIFIED:** the accessible PNG is 1377 x 768. It is a desktop-like crop, not a
mobile/tablet reference. Its personal greeting and artwork are reference content,
not new EXL profile fields or licensed application assets.

| Aspect | Directly observed in R1 | Interpretation / selected EXL adaptation |
| --- | --- | --- |
| Shell | Narrow pale left navigation, roughly 176px; white learning area begins around x177 | PROPOSED 224px desktop sidebar for readable labels/44px targets; retain EXL global header/footer outside it |
| Navigation | Six requested items; My Hub emphasized with a left mark/home-like icon; Help center is a blue pill | Keep My Hub active. Intentionally make the other five plain static entries, including Help Center; no false working button |
| Branding | Small symbols and purple crown-like badges near My Hub | Meaning/entitlement UNKNOWN. Do not copy crowns/logos or imply premium entitlement; use text-first local navigation |
| Alignment | Main content roughly x208 to x1327, about 1120px usable; inset inside the main panel | Retain common aligned content edges and single gutters, with the responsive dimensions in section 12 |
| Banner | Large green illustrated surface at top, rounded outer corners, art mainly across/right, fading into the lower white area | Borrow scale/orientation, not illustration, green identity or name. Use approved art only, otherwise a quiet existing EXL neutral/accent surface |
| Greeting | Small My Hub label followed by a large bold name-bearing welcome | Exact font family UNKNOWN. Use actual EXL Roboto families and role-based welcome, not the pictured personal name |
| Hero cards | Two white/shadowed summary cards side by side near the lower banner; approximately 276-306px wide, 130px high, about 20px apart | PROPOSED two larger readable cards on desktop/tablet; card contents remain source-bound |
| Card media | Small square course thumbnail in the first card, text/status and a thin progress track | Optional approved square media; no generated thumbnail, "On track" claim or guessed learning link |
| Summary | A weeks-completed fraction and three circular marks in the second card | Weeks/denominator and marks' behavior UNKNOWN. They are not confirmed carousel pagination. Do not derive weeks from courses or visible rows |
| Section header | Bold course/cohort title, pink In Progress badge, right-aligned See courses action | Use supplied entity title/state and approved destination; adapt badge to existing EXL state palette |
| Outline surface | Wide white rounded card with fine border/shadow, heading, three visible separated rows | Reuse restrained card treatment. Initial three-section window is a PROPOSED interaction, not proof of total section count |
| Curriculum rows | Leading chevrons, title left; thin progress, exact percentage, colored dot/status right; visible 100/0/100 values | Preserve exact supplied values and words. Visible rows do not establish total weeks or their aggregation |
| Expansion | Chevron affordances; no nested lesson content visible; Show more link at bottom | Default expansion, accordion exclusivity, loading and Show more behavior cannot be established. Specify them deliberately in section 6 |
| Lower content | Discussion/resources headings and part of another panel are cut off | Do not recreate clipping, fabricate those features or add discussion/file-sharing blocks to scope |
| Carousel | No unambiguous previous/next arrows visible | Manual carousel controls are required by the brief, not claimed as observed behavior |
| Responsive/accessibility | One static desktop-like image | Mobile, keyboard, screen reader, hover, motion, sticky behavior and focus are UNKNOWN from R1 |

Do not treat low-resolution/cropped details as a defect specification. R1 does not
establish backend availability, navigation destinations or curriculum ownership.
Observed example labels include TCPL-Logic-test1, In Progress, On track, 1/3 Weeks
completed, My Course Outline, Kick Off, Week 1, Week 2 and Show more. They are recorded
only as reference observations, never proposed learner content or authoring/schema defaults.

### R2, R3 and R4 - individually unavailable

| Reference | Inspection result | Observed section/layout | EXL mapping |
| --- | --- | --- | --- |
| R2 | NOT VERIFIED: no accessible image supplied | UNKNOWN | No screenshot-specific mapping asserted |
| R3 | NOT VERIFIED: no accessible image supplied | UNKNOWN | No screenshot-specific mapping asserted |
| R4 | NOT VERIFIED: no accessible image supplied | UNKNOWN | No screenshot-specific mapping asserted |

### Comparison and adaptation matrix

| Reference | Observed section | Layout pattern | Existing EXL component | Required change |
| --- | --- | --- | --- | --- |
| R1 | Left navigation | Persistent narrow column | No local equivalent; remote navigation is global | New scoped shell component; no copied brand/premium symbols |
| R1 | Welcome/banner | Large artwork surface plus two cards | CSS-only Hero / single-feature Spotlight are not this contract | New mandatory `personalized-hero-carousel` |
| R1 | Progress summary | Compact factual cards | Stats/progress primitives | Reuse actual metrics; do not invent weeks, schedule adherence or matching dot semantics |
| R1 | Course Outline | Full-width accordion-style rows | Learning Path is a flat single-program journey | New `cohort-course-outline`, blocked on curriculum/progress source |
| R1 | Lower clipped areas | Partial supporting-content columns | No approved discussion/resource contracts | Exclude those features; borrow only the notion of purposeful supporting groups |
| R2 | UNKNOWN | UNKNOWN | UNKNOWN | NOT VERIFIED |
| R3 | UNKNOWN | UNKNOWN | UNKNOWN | NOT VERIFIED |
| R4 | UNKNOWN | UNKNOWN | UNKNOWN | NOT VERIFIED |

Continue/Recommended/Gallery/Discovery image-led details below are written-brief and
EXL-system proposals, not observations attributed to unseen references.

## 4. Dashboard shell and navigation

**Selected design:** a page-shell component inside the synthetic My Hub main, not an
EDS content block and not a substitute remote header/footer.

- Desktop, 900px+: 224px left column, light `#f8f8f8` surface, 1px decorative divider.
  Navigation is sticky within the dashboard, below the actual global header, and ends
  before the global footer. Use the real header's occupied space; do not assume the
  local 64px default proves the remote header's final height.
- Tablet, 600-899px: replace the wide column with a persistent 48px navigation band
  inside main, showing active My Hub and a text-labeled Navigation button.
- Mobile, below 600px: the same compact band and a logical-start drawer. No 72px rail
  requiring nonexistent icon assets or unreadable labels.
- Drawer width `min(280px, viewport - 32px)`; native modal-dialog behavior, explicit
  Close button, Escape support, initial focus, background inertness and focus return.
  It does not edit remote header/footer DOM or install a global navigation override.
- Desktop title: My Hub text, no duplicate logo. EXL branding stays in the existing
  header. Existing local icon inventory has only [search.svg](../icons/search.svg).
  Text-first navigation is the complete initial design. A later approved consistent
  20px/1.5px outline icon set is optional; do not reuse Search for unrelated entities.
- Items use 14px/500 text, 44px minimum row height, 8px row gap, 16px inner padding.
  My Hub has a blue left accent, pale accent background and `aria-current="page"`.
  Static rows have readable secondary text, ordinary cursor, no fake links/hover CTA.

| Item | Behavior |
| --- | --- |
| My Hub | The only navigation link; preserve the current valid learner query, duplicate values, other parameters and fragment |
| My Learning | Visible static text; not a link/button |
| My Achievements | Visible static text; not a link/button |
| Premium Search | Visible static text; not a link/button; no entitlement claim |
| Instructor View | Visible static text; not a link/button; no role switch |
| Help Center | Visible static text, not the reference's apparent working blue CTA |

Use a labeled navigation landmark/list. Static labels remain accessible and are
explained as "Other sections are not available in this demo"; do not add disabled
fake anchors to the tab sequence. Drawer toggling is meaningful navigation disclosure,
not learner selection. No profile menu, learner card, learner dropdown or switching modal.

## 5. Mandatory personalized Hero Carousel

### Architecture decision

Use a **new reusable EDS block `personalized-hero-carousel`**, inserted exactly once
by the backend page-composition owner as the first content instance. It is a page-level
requirement, not an ordinary Gemini candidate. Sidebar/disclosure/feedback remain shell.

The [existing Hero](../blocks/hero/hero.js) has no decorator and a profile-only runtime;
[Spotlight](../blocks/learning-spotlight/learning-spotlight.js) enforces one selected
feature and has no progress field. Extending either silently would merge distinct
semantics and widen tested contracts. Reuse shared media/action/progress primitives,
not their unsupported single-item/empty-block behavior.

Conceptual future data: required synthetic learner binding, role-based greeting,
optional approved banner `{src, alt, focalPoint}`, and ordered typed learning cards.
Each card has a stable source reference, kind, supplied title, optional metadata,
explicit nullable progress/state, optional approved image and action pairs. An award
card has explicit award evidence, not an inferred course-completion badge. This is a
concept, not an implemented schema or a new API response field.

### Greeting and heading ownership

Select **"Welcome, [verified job role]"** for these fictional profiles. This personalizes
using an actual supplied role; no personal/display name exists. Keep the synthetic
disclosure visibly adjacent. A real name-based greeting requires a separately approved
profile source; never copy the name in R1.

Future ready state: Hero owns the sole H1 greeting, with a Your learning H2 above cards.
Loading/error retains the controller's existing synthetic page H1 and feedback until
a fully validated ready Hero atomically replaces that temporary H1. Preserve the
disclosure/status/Retry; never show two H1s or remove the only error heading.
That lifecycle change is future implementation work, not a change made here.

### Verified candidates versus selected future policy

| Candidate | Actual source | Availability | Design decision |
| --- | --- | --- | --- |
| Started courses | Selected course/STARTED enrollments and catalog join | VERIFIED + SYNTHETIC | Primary Hero card source; exact progress in (0,100) |
| Open enrolled programs | Selected ENROLLED/STARTED program snapshots | VERIFIED + SYNTHETIC, metadata partial | Secondary source; include each supplied program summary, not an arbitrary single detailed path |
| Completed awards | Explicit selected awards and supporting completion | VERIFIED + SYNTHETIC for four records | Only when there is no ongoing course/program candidate; newest supplied award first with stable ID tie-break |
| Learning goals | Explicit goal/related-LO records | VERIFIED + SYNTHETIC, no Hero selection policy today | Do not use as default Hero cards or imply enrollment/recommendation |
| Featured selections | Trusted rendering test inputs, no ordinary provider | BLOCKED for ordinary planning | Not a default Hero source; no renamed Spotlight workaround |
| Imagery/actions | Optional contract fields, no approved runtime resolver | BLOCKED | Render neutral/text-first when absent; visual parity/action acceptance needs approval |

The recommended future projection is deterministic: STARTED courses in existing source
order, then open program snapshots in source order; if none, explicit award fallback as
above; otherwise zero cards. Deduplicate identical source references without inventing
items. Keep all qualifying projected items; do not clone, rotate, truncate silently or
choose by title/role-to-template. This is a **PROPOSED new Hero policy requiring approval**,
not a provider already present in the application. Gemini never chooses Hero item IDs.

Current inspected counts illustrate feasibility, not generated Hero responses:
Developer has two started courses/two open programs; Manager and HR each one open program;
Project Manager has neither and one explicit award; New Joiner has one started course.
A two-card design must gracefully show one or zero, not manufacture a second item.

### Layout and controls

- Desktop: min-height 400px, 32px padding; track max-width 760px, two 368px cards/24px gap
  at 1440px. Artwork can occupy the remaining quiet background region.
- Tablet: min-height 384px, 24px padding; at 768px the 670px track fits two 327px
  cards/16px gap. Two-card mode requires at least 600px of actual inner track.
- Mobile: content-driven height, minimum 384px, 20px padding; below 360px use 16px.
  One card: 316px at 390px, 254px at 320px. Long content/controls may increase height.
- One-item case: align one card at the start, max-width 380px; hide arrows/indicators.
  Never stretch/duplicate it just to fill two positions.
- Cards min-height 176px, no fixed maximum; full title wrapping. Optional inline image
  is 1:1, 64px desktop and 56px smaller; contain informative diagrams, crop approved
  photography only with an approved focal point. Optional banner art is cover/focal-point
  controlled and must not reduce text contrast.
- Manual Previous/Next buttons, 44px minimum targets; no wraparound cloning/autoplay.
  Move a visible group, retain focus on the activating control, stop at actual ends.
- Position indicators represent actual pages, not weeks or progress. Visual 8px dots
  have 44px targets, clear current-state text/ARIA and descriptive page names.
  Show dots for at most four pages; larger lists use arrows plus a textual position
  counter rather than overflowing/omitting content.
- On mobile, arrows/count and page dots use separate rows. Four dot targets plus
  8px gaps need 200px and fit the 254px inner width at 320px.
- Enter/Space activate buttons. Arrow keys may navigate within the focused carousel
  controls only, not hijack document/card-link keys. Card links use normal Tab order.
  No focus trap outside the modal navigation drawer; no positive tabindex.
- Announce positions politely on deliberate user navigation, not every image load.
  Reduced motion uses immediate scrolling; no timer, animation requirement or auto-rotation.

Valid empty learning: retain greeting and a factual "No current learning cards are
available" message, no fake slides/controls. Missing optional artwork uses a solid
neutral/accent surface and no broken-image box. Invalid context, malformed data or
request failure remains a safe page error/Retry, not a successful fabricated Hero.

## 6. Cohort Course Outline

**Decision:** a new `cohort-course-outline`, not a Learning Path variation. Design it
now, but keep ordinary rendering/planning BLOCKED until an approved curriculum source
exists. An enrolled program or an ALM-shaped object named cohort is insufficient.

### Conceptual future contract

| Group | Conceptual fields and validation |
| --- | --- |
| Binding | Exact selected learner, source/provenance and source version |
| Primary entity | Explicit kind (`cohort`, `course` or `learningProgram`), provider ID, supplied title; true cohort-to-LO relationship when applicable |
| Header facts | Supplied status; optional exact overall progress; no invented On track or schedule judgment |
| Navigation | Optional See courses `{href,label}` from an approved destination source |
| Sections | Ordered explicit section IDs/titles, nullable supplied status/progress, explicit child lesson relationships |
| Lessons/activities | Stable provider IDs, parent section ID, title/type, nullable explicit completion/progress, optional approved action |
| Availability | Distinguish known empty arrays, missing/unavailable details and provider errors |

For course/program entity references preserve actual catalog prefixes; do not fabricate
a `course:` ID for a separate cohort/lesson. `NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`,
`UNAVAILABLE` are **proposed curriculum display states**, not today's enrollment enum.
An approved adapter must map actual provider states explicitly. If a percentage is
supplied, reject contradictions: 0 for NOT_STARTED, strictly partial for IN_PROGRESS,
100 for COMPLETED, null for UNAVAILABLE. A missing percentage stays unavailable even
when status is supplied; the frontend never fills 0/100 from a label.

Keep nested data typed and source-bound. For later authoring/raw EDS mapping, recommend
explicit section/lesson row kinds, stable IDs and parent IDs in grouped named facts,
not title/indent/adjacency inference or an opaque JSON/HTML textarea. Flattened rendering
rows must retain verified parent/order relationships and at most four physical cells:
content, facts, optional related detail, supplied actions. A dedicated intro/header
model and closed parser must be approved; this does not widen existing eleven-block grammar.

### Interaction and layout

- Entity title is emphasized plain text with status and optional See courses link;
  the block H2 is My Course Outline. Sections use H3 containing native toggle buttons.
- Default: all sections collapsed. Multiple sections may be open simultaneously.
  These are deliberate design decisions; R1's chevrons do not prove default behavior.
- A section with supplied children has one named toggle, `aria-expanded` and a unique
  `aria-controls` panel. Enter/Space toggle; Tab follows normal DOM order.
  No children means a static row. Unknown child detail is Unavailable, not an empty
  lesson list or a fake expander/lazy API.
- Desktop row: 44px chevron/title control, flexible wrapped title, approximately
  192px progress area, 56px percentage and 128px status region. Fine separators,
  24px card padding and at least 72px collapsed-row height, growing with text.
- Tablet: 20px padding, flexible title; progress/status may form a second line.
- Mobile: 16px padding; title/toggle first, text status/percentage next, full available
  progress width below. Use 16px lesson indentation, not accumulating deep indents.
  Lesson lists retain their explicit source order and full titles.
- Show the first three supplied top-level sections initially. Show more reveals the
  actual remaining sections; Show less restores three without changing source order
  or fetching invented content. No control when there are at most three.
  Preserve the disclosure button and focus; do not hide focused content unexpectedly.
- Lesson completion has words and optional nonexclusive visual mark; progress is
  native/labeled and exact. No inferred completion from duration or parent completion.

Known empty curriculum is omitted in ordinary composition; an explicitly requested
authoring/detail state may say no curriculum was supplied. Missing curriculum is blocked;
provider failure is a safe error, not empty success. No placeholder weeks fill the card.
The reference title/row names are observations only, never model defaults.

### Source audit

| Field | Classification now | Source/owner or dependency |
| --- | --- | --- |
| Course/program identity/title | VERIFIED + SYNTHETIC | Catalog/context services |
| Course/program progress | VERIFIED + SYNTHETIC | Explicit activity, existing program derivation |
| True cohort identity and LO binding | UNKNOWN / BLOCKED | Approved cohort/ALM integration owner |
| Ordered curriculum sections/weeks/modules | Missing / BLOCKED | Approved provider or separately approved synthetic schema |
| Nested lessons and parent relationships | Missing / BLOCKED | Same owner; not flat `courseIds` |
| Lesson/section completion/progress | Missing / BLOCKED | Explicit learner-level curriculum activity source |
| See courses/lesson URLs | Missing / BLOCKED | Approved navigation provider |
| Expansion/Show more behavior | PROPOSED | Future frontend, over actual supplied records |

The [legacy normalizer](../../exl-academy-backend/actions/learner-context/normalize.js)
projects learning programs as cohorts, instance start dates and mandatory LO IDs.
It does not establish this nested contract for synthetic learners. The closed
[ALM helper](../scripts/pl-alm.js) and
[public composition action](../../exl-academy-backend/actions/compose-plan/index.js)
must not be activated to make the wireframe appear populated.

## 7. Final hierarchy, grouping and six-instance budget

Selected target order, after the unchanged global header:

1. Scoped navigation and visible synthetic disclosure/feedback.
2. Mandatory personalized Hero Carousel.
3. Cohort Course Outline, only with valid approved curriculum.
4. Learning Stats, if selected.
5. Active-learning group: Continue Learning, then Learning Paths Gallery if selected.
6. Recommended Learning, only with an approved recommendation source.
7. Cohort Discovery, only with an approved discovery source.
8. Development group: Skills Development, then Achievements if selected.
9. Explore Categories, if selected.
10. Unchanged global footer.

At 1200px+ pair adjacent Continue/Gallery 8/4 columns, and adjacent Skills/Achievements
6/6. Otherwise stack. If a sibling is absent, use the whole row; do not reserve blanks.
Outline, Hero, Stats and discovery rows span the available content. Pairing never
moves a nonadjacent block, uses dense packing or changes keyboard order.

**This order is a PROPOSED future policy, not current Gemini behavior.** The current
planner permits any eligible order and no mandatory Hero. Recommend approving a bounded
dashboard selection policy: backend injects one Hero, Gemini chooses at most five
source-ready optional names in the canonical order above, validation rejects violations,
and the final internal render plan has at most six occurrences with original index rules.
If there are no optional selections, Hero alone is valid. Do not silently sort/truncate
an unconstrained current plan on the client or relabel a provider error as zero selections.
Original modes/contracts must retain their current validation behavior.

The new dashboard inventory should omit overlapping original Hero/Cards/Columns,
single-feature Spotlight and detailed Learning Path, while retaining those implementations
for compatibility. Current registry eligibility/repeatability is unchanged now; any future
dashboard-specific inventory/uniqueness/order/budget rules require explicit approval.

Shell, card count and row count are not block-instance counts:

- Hero plus five optional blocks = six, including any indexed omissions.
- Seven Stats tiles or several Hero slides still form one block.
- A paired Skills/Achievements row consumes **two** block instances.
- Do not display every candidate section merely because the overall design lists it.

## 8. Existing and proposed block decisions

Paths in the current-implementation column are actual current sources, not proposed files.
The [Phase 22 implementation table](exl-academy-existing-block-audit.md#5-all-eleven-implementation-and-authoring-references)
links every decorator, CSS/model and original/personalized backend mapping.

| Block/component | Current implementation | Target role | Decision | Contract impact | Data dependency |
| --- | --- | --- | --- | --- | --- |
| Hero | [Empty JS/CSS contract](../blocks/hero/hero.js) | Legacy profile overview | Retain for backwards compatibility; omit new composition | None to old grammar | Existing profile |
| Cards | [Decorator](../blocks/cards/cards.js) | Legacy all-enrollment summary | Retain for backwards compatibility; omit new composition | None to old grammar | Joined activity |
| Columns | [Decorator](../blocks/columns/columns.js) | Legacy three summary domains | Retain for backwards compatibility; omit new composition | None | Existing summary |
| Learning Spotlight | [Decorator](../blocks/learning-spotlight/learning-spotlight.js) | One explicitly featured item | Retain for backwards compatibility; omit new composition | Do not change one-item rule | Feature provider absent |
| Learning Stats | [Decorator](../blocks/learning-stats/learning-stats.js) | Compact factual overview | Reuse unchanged | Preserve fields/metric meanings/nulls | Current synthetic summaries/statistics |
| Continue Learning | [Decorator](../blocks/continue-learning/continue-learning.js) | Ongoing course cards | Extend existing presentation | Reuse existing optional media/action fields; no rating addition | STARTED courses; approved media/resume mapping missing |
| Recommended Learning | [Decorator](../blocks/recommended-learning/recommended-learning.js) | Sourced discovery cards | Extend existing presentation, source blocked | Existing item/reason/media/action contract | Approved recommendation provider |
| Learning Path | [Decorator](../blocks/learning-path/learning-path.js) | Detailed one-program journey | Retain for backwards compatibility; omit default dashboard | Preserve single summary/ordered sequence | Existing membership; trusted choice for ambiguity |
| Skills Development | [Decorator](../blocks/skills-development/skills-development.js) | Evidence-backed development | Reuse with visual changes limited to placement/width | No new grading/fields | Current explicit evidence/assessments |
| Explore Categories | [Decorator](../blocks/explore-categories/explore-categories.js) | Course-taxonomy exploration | Reuse with visual changes | No cohort/filter conversion | Seven current course categories |
| Achievements | [Decorator](../blocks/achievements/achievements.js) | Explicit award reflection | Reuse with visual changes | No official certificate/download addition | Explicit awards/relationships |
| Personalized Hero Carousel | No implementation | Mandatory welcome/multiple typed cards | New block justified, page-owned placement | New named block/intro/card contract; special valid zero-card behavior | Approved projection and optional media/actions |
| Cohort Course Outline | No implementation | Nested curriculum | New block justified | New IDs/parentage/status/progress contract | BLOCKED curriculum source |
| Learning Paths Gallery | No implementation | Several program summaries | New block justified | New multiple-summary contract, not repeated Path summaries | Partial current enrollment metadata; media/URL absent |
| Cohort Discovery | No implementation | Discoverable cohort cards/filters | New block justified, future only | Separate cohort/filter/date/rating semantics | BLOCKED provider |
| Left navigation | No local equivalent | Owned responsive shell | Page-shell component, not EDS block | No learner/block-selection API | Static labels/current URL; optional icons need approval |

## 9. Continue Learning and Recommended Learning cards

Use one shared visual card family and existing block names. Retain semantic UL/LI,
complete H3 titles/descriptions, type labels, individually supplied metadata and one
descriptive approved action. Do not make the entire card plus nested CTA competing links.

**Adaptive rail decision:** static grid when all items fit the visible capacity; a
horizontal, manually controlled rail only on overflow. Capacities at the reference
sizes: three full-row cards at desktop, two at tablet, one at mobile; a paired desktop
Continue column fits two. No controls when nothing overflows. Do not hide records just
to match a screenshot count. A single image-led card is at most 380px and start-aligned.

Image-led course/program cards use an approved 16:9 image, `cover` only for suitable
photography; meaningful diagrams use `contain`. This is a proposed presentation change
from the current shared 4:3 media treatment, not a new source field. Missing media
removes the image region rather than showing a broken image, unrelated icon or invented
art. A card remains useful and source-correct as text.

Continue fields: course title/description, Course type label, optional delivery format,
difficulty/duration/category, exact STARTED progress and optional Resume/Continue action.
Only explicit partial STARTED courses qualify; no inferred enrollment, alternate sort,
zero-progress filler or title-derived format. The existing handler owns selection.

Recommended fields: supplied course/program type/title/description, optional reason,
category/difficulty/duration/skills and approved action/image. The existing contract has
no progress or rating. Do not add a progress bar just because the item also exists in the
catalog; no default reason or recommendation claim without provenance/provider.

Ordinary absent-provider recommendations remain omitted/blocked. An explicit known-empty
provider result is distinct from failure; a requested preview/detail unavailable state
may explain the dependency but must not show test recommendations as personalization.
Large rails use arrows/text counts rather than dozens of dot targets; same keyboard,
focus, reduced-motion and no-autoplay rules as Hero. Native scrolling/swipe is additional,
never the only means of reaching items.

## 10. Learning Paths Gallery and Cohort Discovery

### Learning Paths Gallery

Select a new `learning-paths-gallery` showing **the selected learner's actual enrolled
programs**, not an invented personalized subset of all 30 catalog programs.
Developer has two program enrollments, learners 002-009 one each, New Joiner none.
Preserve zero/one cases and explicitly unknown legacy membership/duration.

Cards: program type/title/description; optional approved 16:9 cover; known estimated
duration, explicit course count and supplied learner progress; approved destination only
when supplied. No duration-as-time or completed-count-as-percentage calculation in UI.
Use one card in the paired 4-column position; a full-width gallery follows the adaptive
card-grid/rail rules. No program detail route is invented. Existing Learning Path remains
the detailed compatible contract where a consumer explicitly requests it.

Separate contract is justified because Learning Path permits one leading summary plus
steps, not multiple program summary cards. Generic Cards' current all-enrollment text
projection is not a gallery contract. Share visual utilities instead of cloning them.

### Cohort Discovery

New `cohort-discovery` is a **future design with BLOCKED backend dependency**.
It needs a real discoverable cohort ID/title, permitted categories/filter options,
approved image, duration, delivery type, start date, optional sourced rating and
approved detail action. The existing course categories and legacy enrolled-cohort
projection establish none of that discovery contract.

Use supplied filter chips/buttons only when a provider defines their scope/results;
no fictitious filter interactions. Cards follow the same image-led family and adaptive
rail. A supplied start date is not a learner activity start date. No stars without an
actual rating value/scale/count definition. Omit the ordinary block until approved.

## 11. Visual design system

Values below are inherited from actual [global styles](../styles/styles.css),
[fonts](../styles/fonts.css), [learning styles](../styles/learning-blocks.css) and
[scoped page styles](../styles/mock-learner-page.css), or explicitly PROPOSED dimensions.
No new font, Tailwind, icon framework or visual dependency.

| Token/concept | Value | Status / rule |
| --- | --- | --- |
| Main/card surface | white / `#ffffff` | Inherited |
| Sidebar/quiet background | `#f8f8f8` | Inherited light color |
| Primary ink | `#131313` | Inherited text and primary-button fill |
| Secondary text | `#505050` | Inherited; readable static navigation/metadata |
| Brand/link | `#3b63fb` | Inherited EXL local accent, not copied ALM identity |
| Strong brand/focus | `#1d3ecf` | Inherited; use on pale accent backgrounds |
| Pale accent | `#eef2ff` | Existing learning surface; Hero fallback/active nav |
| Border / track | `#dadada` / `#e6e6e6` | Existing decorative outline/progress track |
| Completion | `#166534` on `#ecfdf3` | Existing learning success palette plus words |
| Error | `#b91c1c` on `#fef2f2` | Existing safe error treatment |
| Radius | 12px card/banner; 8px inner; 999px badges | Existing family, proposed banner application |
| Buttons | Existing 2.4em radius; 44px minimum target | Inherited semantics, wrapping labels |
| Shadow | `0 1px 2px rgb(0 0 0 / 6%)` | Existing restrained card shadow; no nested heavy elevation |
| Focus | 3px strong-blue outline, 3px offset, white separator | Existing pattern; never clipped |
| Progress | 6px track plus visible exact percent | Existing pattern; unknown is text, not 0 |
| Spacing scale | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px | Reused values, proposed consistent application |
| Desktop sidebar / drawer | 224px / max 280px | PROPOSED |
| Hero track / card maximum | 760px / 380px | PROPOSED |

| Typography | Desktop | Tablet | 390px | 320px |
| --- | ---: | ---: | ---: | ---: |
| H1, Roboto Condensed 700 | 44px | 36px | 32px | 28px |
| H2, same family/weight | 28px | 24px | 22px | 22px |
| H3, same family/weight | 20px | 20px | 18px | 18px |
| Body, Roboto 400 | 18px | 16px | 16px | 16px |
| Metadata, Roboto 400/500 | 14px | 14px | 14px | 14px |
| Actions, Roboto 500 | 16px | 16px | 16px | 16px |
| KPI value, Condensed 700 | 32px | 28px | 28px | 28px |

H1/H2 line-height 1.25, H3 1.3, body 1.6, metadata 1.5. Use available 400/500/700
weights and existing font fallbacks. Small-screen H1 reduction is a proposed scoped
exception, not a global typography change. Never clamp the only title/description.
Badges carry words: enrolled/not started neutral, in-progress pale blue, completed
green, unavailable secondary text; do not copy R1's pink/amber as unsourced urgency.
Hover changes border/shadow only for real actions, without movement or hidden content.

## 12. Responsive geometry

Dimensions are CSS pixels at the reference viewport, excluding the existing global
header/footer. Gutters are applied once; 1200px remains the usable-content maximum.
Panel/card widths are border-box allocations. Hero inner widths subtract both its
1px-per-side border and its padding; card widths below include their own borders.

| Geometry | 1440 desktop | 768 tablet | 390 mobile | 320 narrow |
| --- | ---: | ---: | ---: | ---: |
| Persistent wide sidebar | 224 | 0, collapsed band | 0, band | 0, band |
| Main outer width | 1216 | 768 | 390 | 320 |
| One horizontal gutter | 32 | 24 | 16 | 16 |
| Usable content/Outline width | 1152 | 720 | 358 | 288 |
| Hero border per side | 1 | 1 | 1 | 1 |
| Hero padding per side | 32 | 24 | 20 | 16 |
| Hero inner width | 1086 | 670 | 316 | 254 |
| Hero track width | 760 | 670 | 316 | 254 |
| Hero visible-card capacity | 2 | 2 | 1 | 1 |
| Hero card width when capacity is filled | 368 | 327 | 316 | 254 |
| Hero card gap | 24 | 16 | 16 | 16 |
| Hero minimum height, grows with content | 400 | 384 | 384 | 384 |
| Full-row image-card capacity | 3 | 2 | 1 | 1 |
| Full-row image-card width at capacity | 368 | 350 | 358 | 288 |
| Section gap | 48 | 32 | 32 | 32 |
| Main card gap | 24 | 20 | 16 | 16 |

At 1200px+ allow the selected adjacent pairs. At 1440px, a 24px gap yields Continue
752px/Gallery 376px, or Skills 564px/Achievements 564px. Tablet/mobile stack all blocks
in canonical DOM order. At intermediate widths use actual available card space;
a sidebar must not leave a viewport-based three-card minimum that overflows.
Below a 600px Hero inner track use one-card mode. All single cards remain at most
380px/start-aligned and no last-page item is cloned/stretched to fill missing positions.

Detailed intended layouts, conditional substitutions and count ledgers are in the
[wireframes](exl-academy-my-hub-wireframes.md). These are not new native-device measurements.

## 13. Interaction and accessibility requirements

- Target WCAG 2.1 AA with relevant 2.2 improvements; no certification before implementation.
  Normal text 4.5:1; large text/meaningful controls 3:1. Re-test on actual banner artwork.
- Source, visual and keyboard order agree. No CSS order/dense packing, positive tabindex
  or frontend rearrangement of a returned plan.
- One page H1. Ordinary block H2, card/section H3; nested lesson headings only where
  meaningful and explicitly covered by the new contract, not arbitrary supplied headings.
- Static sidebar entries are text, not disabled fake links. My Hub retains its exact
  valid URL. The drawer has an accessible title, Close/Escape, focus containment and return.
- Carousel buttons and indicators have contextual names, current/end states and 44px
  targets. No autoplay, keyboard hijacking, focus jumps or dependence on swipe/hover.
- Section accordions use native buttons, `aria-expanded`, linked unique panels and
  source-ordered child lists; multiple open, no invented rows or hidden mandatory lessons.
- Show more/less is a native disclosure button with announced state/count, not a dead
  navigation link. Preserve focus and reveal only actual records.
- Links require supplied descriptive label and approved destination; missing action
  creates no control. Static informational cards have no pointer/click affordance.
- Use exact labeled native progress; skill practice remains METER, not course progress.
  Unknown is Unavailable/Not assessed, not zero. State words accompany color/marks.
- Supplied alt is required for informative images; explicit empty alt for decorative
  banner art. Do not invent an alt description for an invented image.
- Retain polite loading/status, `aria-busy`, safe alerts, Retry, stale-result protection
  and atomic insertion. Announce one meaningful change, not every skeleton/tile.
- Reduced motion disables smooth scrolling/transitions; forced-color mode keeps visible
  controls/status/progress. All text reflows at 200% text zoom and 400% page zoom/320px.
  No horizontal page scroll; carousel overflow is contained within its own track.
- Future acceptance requires manual keyboard/screen-reader, actual asset, remote-shell,
  browser and physical-device checks; source diagrams are not accessibility evidence.

## 14. Field availability and dependency matrix

| UI field | Required source | Current availability | Data owner | Dependency |
| --- | --- | --- | --- | --- |
| Role-based greeting | Selected `learner.jobRole` | VERIFIED + SYNTHETIC | Mock context | New approved Hero projection, no personal-name invention |
| Personal name/avatar | Approved identity/profile fields | Missing / BLOCKED | Future identity owner | Separate source approval; never screenshot extraction |
| Hero started-course card | Explicit course STARTED snapshot/catalog join | VERIFIED + SYNTHETIC | Existing activity/context | New named Hero contract/policy |
| Hero program card | Selected program snapshot | VERIFIED + SYNTHETIC, partial metadata | Context/rich activity | Summary projection; no detailed-path disambiguation bypass |
| Hero award fallback | Explicit award plus completion | VERIFIED + SYNTHETIC, four records | Rich activity/evidence | New approved fallback rule |
| Hero goal/feature card | Approved content-selection policy/provider | Goal fields SYNTHETIC; selection PROPOSED/BLOCKED | Future source owner | Not enabled by interests/catalog presence |
| Banner/course artwork and alt | Approved media mapping/assets | Missing / BLOCKED | Content/brand owner | 281 thumbnails null; original 19 omit; no arbitrary image URL |
| Exact course progress | Explicit selected enrollment | VERIFIED + SYNTHETIC | Activity validators | Preserve state/value; no UI calculation |
| Duration/type/format/difficulty | Catalog fields | VERIFIED + SYNTHETIC for additions; partial originals | Catalog | Display only supplied fields; estimates are not time spent |
| Course/resume/program destinations | Approved label/href mapping | Missing / BLOCKED | Navigation/integration owner | No ID-derived route or preview-fragment substitution |
| Cohort identity/LO binding | Approved cohort/instance provider | UNKNOWN / BLOCKED for this page | Cohort/ALM integration owner | No configured-token-owner legacy promotion |
| Curriculum sections | Explicit hierarchy/order/IDs | Missing / BLOCKED | Curriculum provider | Flat course membership is insufficient |
| Nested lessons/activities | Explicit parent/source references | Missing / BLOCKED | Curriculum provider | No generated weeks/modules |
| Lesson completion/progress | Explicit selected-learner lesson activity | Missing / BLOCKED | Curriculum activity provider | No duration/parent-progress inference |
| Section completion/progress | Explicit status/value or approved derivation | Missing / BLOCKED | Curriculum activity provider | No unapproved frontend average |
| See courses action | Supplied approved destination | Missing / BLOCKED | Navigation/provider | Not a new route inferred from screenshot |
| Learning Stats | Summary/statistics/coverage | VERIFIED + SYNTHETIC | Existing context/activity | Active-program metric null; HR time null |
| Recommendations/reason | Approved selected recommendations | BLOCKED | Recommendation provider | Test-only selections are not ordinary personalization |
| Paths Gallery | Actual program enrollments/catalog | VERIFIED + SYNTHETIC, partial | Context/catalog | New multiple-summary contract; images/actions absent |
| Program duration/count/progress | Explicit membership/estimate/snapshot | VERIFIED + SYNTHETIC for new programs; legacy partial | Catalog/rich activity | No completion-fraction/progress equivalence |
| Cohort discovery/filters/start dates | Approved discoverable-cohort provider | UNKNOWN / BLOCKED | Discovery/integration owner | Course taxonomy is not a substitute |
| Ratings | Explicit rating/scale/count source | Missing / BLOCKED | Future provider | Not in current learning-card contracts |
| Skills/assessments | Explicit declarations/goals/completions/practice | VERIFIED + SYNTHETIC | Existing rich activity | Preserve latest-assessment provenance and null values |
| Achievements/internal records | Explicit awards/supporting completion | VERIFIED + SYNTHETIC | Existing rich activity | No official credentials/download source |
| Sidebar items | Static labels/current URL | VERIFIED navigation capability; PROPOSED component | Frontend shell | No extra routes/profile controls; optional icon assets unapproved |

Source datasets:
[learners](../../exl-academy-backend/mocks/learners.mock.json),
[baseline activity](../../exl-academy-backend/mocks/learner-activity.mock.json),
[rich activity](../../exl-academy-backend/mocks/learner-activity.v2.mock.json),
[catalog](../../exl-academy-backend/mocks/for-you-catalog.v2.mock.json).
There remain 300 courses/30 programs and 81 merged snapshots (71 course/10 program).
The [existing rich activity service](../../exl-academy-backend/actions/mock-learner-activity/service.js)
owns source statistics. Legacy membership remains null; enrolled programs are not cohorts.
No live ALM/Gemini behavior is newly certified by any row.

## 15. End-to-end contract and ownership implications

Keep existing learner URLs, route methods and response-envelope fields:
`schemaVersion`, `demoOnly`, `source`, `sections`, `omittedSections`.
The browser still sends only learner ID to the existing page endpoint; no second
context request, new selection endpoint or URL parameter is proposed.

Future new block names/per-block grammar are an intentional coordinated contract
extension, **not compatible with an unmodified eleven-name client**. Preserve all old
block grammars and extend named contracts deliberately across registry, source validation,
handlers, population, HTML validation, inert parser, authoring and actual decorators.
Do not add arbitrary response fields, unsafe HTML, parentage guessed from titles or
unvalidated media/links to fit the design.

Recommended single pipeline: existing page service loads its context once, obtains the
approved optional plan, prepends the mandatory Hero to the full internal rendering plan,
and uses the existing orchestrator/populator/renderer. Final `planIndex` values follow
that complete plan; omissions remain indexed. Do not build a parallel page renderer.
Hero's zero-card greeting needs a dedicated valid output rule: the current shared
eight-block empty helper intentionally hides empty blocks and cannot be reused blindly.

Preserve retained module-relative assets before remote shell loading, exact-once
decoration and atomic staging. Preserve four physical authoring cells; new Hero intro
and Outline row models are dedicated contracts, not mutations of the existing shared
H2 intro. No authoring JSON/build output is created by this phase.

## 16. States and reliability

| Condition | Target behavior |
| --- | --- |
| Loading | Retained synthetic heading/disclosure and one live status; clear previous learner results; no sample percentages/cards |
| Ready, valid source | Atomic insertion, correct role/records, one H1, mandatory Hero and at most five optional instances |
| Valid empty history | Mandatory factual greeting, zero-card message, no invented feature; optional known-empty blocks omitted |
| Optional metric unknown | Explicit Unavailable/Not assessed; numeric zero remains zero |
| Optional media/action missing | Text-first/neutral design, no broken media reservation or fake CTA |
| Optional source unavailable | Exclude from ordinary availability/selection; no placeholder dashboard band |
| Malformed data/provider failure | Explicit safe error/Retry or existing typed failure; not empty success |
| Missing/invalid learner | Existing URL-directed error; no default profile or request for another learner |
| Manual URL reload/history | Same first-parameter and feature-flag rules; no new router/selection UI |
| Delayed previous request | Abort/generation guards, no stale learner content or partial decoration |
| Remote shell denied | Report authorized-access dependency; no fallback header/footer, proxy or origin switch |

Use existing local opt-in behavior exactly:
`?mockLearnerPage=1&learner=DEMO_USER_001` through `DEMO_USER_010`.
Missing IDs do not default; duplicates retain first-occurrence validation, including
invalid/empty first values. `mockForYou=1` retains precedence. Preserve unrelated query
parameters/fragments, no auto redirect, and no demo behavior on ordinary My Hub.

## 17. Intentional differences from the accessible reference

- Keep the actual EXL header/footer and fonts; do not copy ALM logo/crown/green illustration.
- Increase desktop sidebar width and controls for readable labels/accessibility.
- Make Help Center and four other non-My-Hub entries static, despite R1's apparent CTA.
- Use role-based synthetic welcome, not the pictured personal name.
- Replace unsupported On track/weeks claims with exact permitted learning facts.
- Add clearly specified manual carousel controls; R1 does not prove a carousel.
- Use EXL blue/neutral/green state treatment, not screenshot pink/amber as new semantics.
- Do not reproduce lower clipping or invent discussion/file-sharing capabilities.
- R2-R4 differences cannot be assessed. All mobile/tablet/pairing choices are PROPOSED,
  not screenshot-verified behavior.

## 18. Documentation review and limits

Validate local links/source paths, actual eleven registry names versus four proposed
names, evidence labels, all viewport arithmetic, count ledgers, accessibility states,
absence of learner-switching UI and unchanged existing file hashes. Do not run full
application regressions merely to validate Markdown. Repository-required commit lint
may run separately; it is not screenshot or new runtime acceptance.

Phase 22's 181 frontend passes and 1,027 backend passes/seven sandbox-blocked tests are
historical evidence, not rerun here. Phase 20's actual provider/browser measurements
remain historical too. Its shell-recovery addendum and Phase 22 observations do not
certify current remote access without a new authorized check. No fresh API/provider,
manual screen-reader, physical-device, WCAG or four-reference parity claim is made.

## 19. Approval gates and next increment

| Gate | Decision requiring approval before implementation |
| --- | --- |
| G1 | Role-based welcome, deterministic Hero candidate/fallback rule, mandatory one-plus-five budget, canonical optional order and dashboard candidate inventory |
| G2 | Proposed tokens/layout/wireframes and acceptance with R2-R4 NOT VERIFIED; later images may require a reviewed design amendment |
| G3 | Approved artwork/alternatives/focal points and real navigation mappings; neutral/text-first behavior until supplied |
| G4 | New Hero and later Gallery/Outline/Discovery contracts with coordinated parser/renderer/authoring validation |
| G5 | Genuine curriculum/cohort/discovery/recommendation provider ownership and authorization, or separately approved synthetic datasets |

Phase 24 recommendation is limited to the approved scoped shell, mandatory Hero,
source-backed Hero projection/budget integration, unchanged Stats and existing Continue
presentation. Use wireframe state C, retaining other selected existing blocks without
new data/decorator behavior; states A/B require later contracts/sources. Cohort/provider
work and the other new contracts are not implicitly authorized. Exact sequence and acceptance are in the
[roadmap](exl-academy-my-hub-block-roadmap.md).

## 20. Final design decisions

1. **Sidebar:** 224px owned sticky desktop column; tablet/mobile Navigation band and
   max-280px modal drawer; My Hub alone navigates, other five static; no duplicate logo.
2. **Hero approach:** dedicated reusable `personalized-hero-carousel`, using supplied
   role/activity and manual controls; no copied name/artwork or autoplay.
3. **Hero ownership:** backend page-owned mandatory first EDS instance, never optional
   Gemini inclusion; one final H1 and one-plus-five/six-total budget after approval.
4. **Course Outline:** new `cohort-course-outline`, multiple independent collapsed
   sections, source-only lessons/progress and real Show more/less; provider-blocked today.
5. **Continue Learning:** extend the existing block's adaptive image-led grid/rail;
   exact STARTED-course predicate and progress unchanged.
6. **Recommendations:** extend the existing presentation only after its approved source;
   ordinary availability remains blocked; no test-only recommendations.
7. **Paths Gallery:** new enrolled-program summary contract, not multiple detailed Path
   summaries; preserve legacy unknowns and valid zero/one-program cases.
8. **Cohort Discovery:** separate future cohort/filter design, blocked on provider; never
   substitute course taxonomy or learner start dates.
9. **Section order:** Hero, conditional Outline, Stats, Continue/Gallery group, conditional
   Recommendations, conditional Cohort Discovery, Skills/Achievements group, Categories;
   select at most five optional instances, not all candidates.
10. **Tokens:** existing Roboto/Condensed, ink/blue/neutral/state palette, 12px cards,
    restrained shadow, 44px controls and explicit inherited-versus-proposed dimensions.
11. **Responsive:** 1152/720/358/288px usable widths at 1440/768/390/320; Hero capacities
    two/two/one/one; adaptive intrinsic heights, stacked smaller-screen sections.
12. **Backend work:** approve Hero projection/composition; provide approved media/URLs;
    genuine cohort/curriculum/discovery/recommendation work remains separately gated.
13. **New EDS contracts:** Hero, Outline, Paths Gallery and Cohort Discovery are distinct;
    authoring/raw DOM/source validation must be deliberate, not generic HTML acceptance.
14. **Limits/approval:** one reference inspected, R2-R4 NOT VERIFIED, no new live-provider
    or accessibility certification; G1-G5 and Phase 24 scope require explicit user review.
