# New learning blocks: frontend DOM contracts

Phase 16 implements this **frontend-only** contract. These names are not added to the
backend registry, Gemini, JSON populators, HTML renderers or the existing three-block
response parser. Phase 17 must explicitly implement and validate their backend mapping.
The six-instance live plan limit is unchanged.

## 1. Authoring and raw EDS structure

All eight blocks use the existing container/item convention demonstrated by Cards:
one block definition, an item definition/model and a filter permitting that item.
The shared `learning-intro` model groups `intro_heading`, `intro_headingType` (H2 only)
and optional `intro_description` into **one introductory row/cell**. Children produce
one row each. The actual `xwalk/max-cells` rule permits at most **four physical cells**;
the models below comply without changing or disabling that rule.

This follows the actual project's Universal Editor setup and Adobe's documented
[container blocks, field collapse and element grouping](https://www.aem.live/developer/component-model-definitions).
Item title/description use the `content_` group, with `content_titleType=h3`.
`imageAlt` collapses into `image`; `actions_actionText` into `actions_action`;
`actions_secondaryActionText` into `actions_secondaryAction`, in the `actions` group.
These are not separate physical cells.
No new multi-field feature flag, custom AEM resource type or global editor behavior is enabled.

| Block | Cell 1 | Cell 2 | Cell 3 | Cell 4 |
|---|---|---|---|---|
| Learning Spotlight | Content | Named facts | Optional image | Primary then optional secondary action |
| Learning Stats | Metric identity | Label | Nullable value | Optional supporting text |
| Continue / Recommended Learning | Content | Named facts | Optional image | Optional action |
| Learning Path | Content | Named facts | Optional prerequisite rich text | Optional action |
| Skills Development | Content | Named facts | Optional related-learning rich text | Optional action |
| Explore Categories / Achievements | Content | Named facts | Optional image | Optional action |

```html
<div><!-- raw section; EDS owns its lifecycle/wrappers -->
  <div class="continue-learning">
    <div><div>
      <h2>Continue learning</h2>
      <p>Explicitly supplied supporting text.</p>
    </div></div>
    <div><!-- one item: four stable semantic cells -->
      <div><h3>VILT A1 - Build Content Fragments</h3></div>
      <div>
        <p><strong>Learning object ID:</strong> course:17048545</p>
        <p><strong>State:</strong> STARTED</p>
        <p><strong>Progress (%):</strong> 40</p>
      </div>
      <div></div><div></div>
    </div>
  </div>
</div>
```

The introductory H2 is required when items exist. Supporting rich text may contain
paragraphs, lists, emphasis and supplied internal links. Other headings are not accepted.
Item content requires exactly one H3 and optional plain description paragraphs.
Stats scalar cells contain text, optionally in paragraphs/emphasis.
Item rows/cells must be direct DIV children. Keep an empty cell for a missing interior
field; omitted trailing optional cells are accepted. Extra cells are rejected.
The physical cell order is executable in `LEARNING_CELLS`, tested against the actual
collapsed/grouped authoring model order. `LEARNING_FIELDS` defines logical item fields,
not extra columns.

Named facts use the existing renderer's P/STRONG factual pattern, not paragraph positions:
`<p><strong>State:</strong> STARTED</p>`. Order within the facts cell is irrelevant.
Unknown/duplicate keys, unkeyed nonempty paragraphs and unsafe markup are invalid.
Omitted keys and empty values remain unavailable. Authors edit this explicit structured
rich-text field in the properties rail; computed-looking decorated values are not
reclassified as directly editable source metrics.

Exact fact labels for the logical fields listed in sections 3-10:

| Field | Label | Field | Label |
|---|---|---|---|
| kind | Kind | loId | Learning object ID |
| category | Category | difficulty | Difficulty |
| durationMinutes | Duration (minutes) | deliveryFormat | Learning format |
| state | State | progressPercent | Progress (%) |
| skills | Skills covered | reason | Recommendation context |
| access | Access | evidence | Evidence |
| score | Assessment score | scoreScale | Assessment scale |
| assessedAt | Assessed at | practiceLabel | Practice label |
| provenance | Source | courseCount | Course count |
| subcategories | Subcategories | type | Award type |
| relatedLearning | Related learning | awardedAt | Awarded at |
| certificateStatus | Certificate status | certificateId | Certificate ID |

`title`/`skill`/category-tile name and description come from the content cell, not facts.
Images/actions and the Path/Skills rich-text third cells also remain separate.

### Common field rules

- **Required** means nonempty supplied content, not a default the decorator manufactures.
  Models label required fields; conditional requirements are enforced by the decorator.
- Empty numeric cells represent **null/unavailable**, never zero. An explicit `0` is zero.
  Numbers must be finite and in their documented range. No clamping, rounding, metric
  aggregation, program averaging or score-to-proficiency mapping takes place.
- `loId` preserves `course:` or `learningProgram:` and must match the supplied item kind.
  The decorator does not look up the catalog; Phase 17 must validate actual references.
- Optional category uses exactly Technology, Business, Leadership, Data & AI,
  Design & UX, Marketing or Project Management. Original unclassified catalog records
  may omit it. No taxonomy is inferred from titles or roles.
- Optional difficulty is Beginner, Intermediate or Advanced. Optional format is
  On-Demand, VILT, Instructor-Led or Blended. Duration is supplied positive integer minutes.
- Fact lists accept comma-separated supplied labels.
  Evidence uses the explicit codes in section 8. Duplicate/empty list entries are invalid.
  Prerequisites and related-learning third cells support semantic UL/LI and supplied links.
- Dates are canonical UTC timestamps (`2026-10-17T18:00:00.000Z`) or real ISO calendar
  dates (`2026-10-17`). Visible dates use consistent English month/day/year in UTC;
  TIME retains the original `datetime`. No current or inferred date is inserted.

### Navigation, media and text

An actions cell is empty or contains one anchor, or primary then secondary for Spotlight,
with meaningful supplied text. Use the model's grouped action/actionText fields.
A missing label, bare URL caption,
placeholder `#`, script/data URL, protocol-relative URL, credentials or off-origin
destination is invalid. Relative, root-relative, same-origin HTTP(S) and nonempty
fragment destinations are supported; the supplied href is retained, not replaced by a
course-ID URL resolver. A root-relative preview fragment is only a test destination.

An image cell is empty or contains one supplied IMG/PICTURE with an approved same-origin
source and an explicit alt attribute. Empty alt is an explicit decorative choice;
informative media needs meaningful author-supplied alt. No placeholder asset or alt
description is generated. The decorator reconstructs a lazy image from the validated
source/alt, without inventing image transformations or external srcsets. Failed optional
media is removed and a scoped warning is logged; the supplied text remains usable.

Rich text is reconstructed with safe DOM APIs, not HTML-string insertion. Supported
elements are P, UL, OL, LI, STRONG, EM, BR, A and neutral DIV/SPAN wrappers; H2 is
permitted only as the intro heading. Unsafe elements, styles and event handlers are
invalid. Arbitrary classes/IDs/ARIA are not copied from content. Existing `data-aue-*`
and `data-richtext-*` row/heading/title instrumentation is moved to the corresponding output.
This defensive decorator is **not** a substitute for Phase 17's server validation or
the current inert API parser, whose allowlist is not extended here.

## 2. Shared output, states and accessibility

Each decorated root keeps its exact block class and gains `learning-block`,
`data-learning-state="ready"`, `role="region"` and a unique `aria-labelledby`.
Its H2 is in `.learning-header`; the block-specific body has `.learning-content`.
Items use `.learning-card`, H3 `.learning-card-title`, available `.learning-meta`,
text `.learning-description` and optional `.learning-actions`.
No entire decorative card becomes a control. Link accessible names combine the
supplied action label and item title without adding another tab stop.

- No rows, or an intro with no items: clear/hide the block, state `empty`; no sample
  item, welcome, empty learning claim or zero-progress placeholder is inserted.
- Malformed supplied content: contain failure to that block, state `invalid`, log
  a scoped validation warning and show a safe `role="alert"` message.
  Do not silently drop bad rows or repair values. Unexpected programming errors propagate.
  Authored-page startup completes that error decoration and continues valid neighbors;
  strict detached staging still rejects invalid content, including previously decorated errors.
- Re-decorating the same node is a no-op, including no duplicate listeners/content.
  AEM editor updates replace block nodes, as the existing editor-support code does.
- Images are the only optional per-item listener (one error handler). Native links
  provide keyboard navigation; there are no unnecessary click handlers or custom keys.
- Native PROGRESS has max 100, the exact supplied value, a contextual accessible name
  and visible percentage. No value means no bar. Assessed skills use METER, not course progress.
- States have words, not only colors. Focus uses a 3px dark-blue outline/white separation,
  actions have 44px minimum height, long text wraps and nothing relies on animation.

The existing page owns its gutters. Blocks add no second horizontal page padding.
The isolated draft's `learning-block-demo` section style exercises the approved
16/24/32px gutters once; normal My Hub/global section styles are unchanged.
Shared scoped tokens retain Roboto/Roboto Condensed, existing ink/blue, 12px cards
and restrained borders/shadows. Breakpoints are 600/900/1200px, plus 360px for compact grids.

## 3. `learning-spotlight`

**Logical item fields:** `kind`, `loId`, `title`, `description`, `category`,
`difficulty`, `durationMinutes`, `image`, `action`, `secondaryAction`.

Exactly one explicitly supplied feature; required kind is `course` or `learningProgram`,
with matching loId and title. Description/category/metadata are displayed only when supplied.
Actions are optional pairs because the current catalog provides no approved destinations;
the first supplied primary action gets the existing accent treatment, secondary an outline.
No CTA is manufactured to fill the design.

```text
Learning Spotlight
intro: H2 [+ supporting paragraphs]
[H3 Demo: React Component Composition + description] |
[Kind: course; Learning object ID: course:demo-v2-web-react-components;
 Category: Technology; Difficulty: Intermediate; Duration (minutes): 90] |
[optional picture] | [supplied primary anchor; optional secondary anchor]
```

**Output:** header + ARTICLE feature with visible course/program type, H3, available
metadata, text/actions and optional figure. At 900px, supplied media and text form a
shrinkable split; otherwise stack. Text-only features do not reserve an empty hero image.
Multiple features are invalid, not silently truncated. No feature uses the shared empty state.

## 4. `learning-stats`

**Item cells (4):** `metric`, `label`, `value`, `supporting`.

Required metric/label; value is a nonnegative finite number or null. Supported identities:
`enrolled-courses`, `started-courses`, `completed-courses`, `active-programs`,
`completed-programs`, `recorded-learning-hours`, `assessed-skills`.
All except recorded hours require integers. No duplicate metric identities.
ENROLLED retains its exact not-started meaning; "active programs" is an explicitly
supplied backend metric, not a frontend sum of states.

```text
recorded-learning-hours | Recorded learning hours | 5.83 | Seeded recorded sessions
recorded-learning-hours | Recorded learning hours |      | Unavailable session coverage
completed-courses      | Completed courses       | 0    |
```

The second and third lines demonstrate distinct separate test cases, not duplicate rows
in one block. **Output:** DL grid; each tile has DT label and DD value/supporting text.
Null displays `Unavailable`, never a numeric zero or sample icon. One column below
360px, two on mobile/tablet, four from 900px. Only supplied tiles render.

## 5. `continue-learning`

**Logical item fields:** `loId`, `title`, `description`, `category`, `difficulty`,
`durationMinutes`, `deliveryFormat`, `state`, `progressPercent`, `image`, `action`.

Required course-prefixed ID, title, explicit `STARTED`, and finite progress strictly
between 0 and 100. ENROLLED, COMPLETED, missing progress or contradictory percentages
are invalid here, not converted into active courses.
Other fields, including a real Resume action, are optional.

**Output:** UL of LI/ARTICLE course cards, visible "Course"/"In progress", exact percentage
and accessible PROGRESS, then any supplied action. No records are selected, filtered,
sorted, limited or inferred by the decorator. Grid 1/2/3 columns at base/600/900px.

## 6. `recommended-learning`

**Logical item fields:** `kind`, `loId`, `title`, `description`, `category`,
`difficulty`, `durationMinutes`, `skills`, `deliveryFormat`, `reason`, `image`, `action`.

Required kind (`course`/`learningProgram`), matching ID and title. All recommendation
selection/order is supplied. Optional reason is shown verbatim with a context label;
absence does not generate an explanation. Optional skills are labels, not learner outcomes.

**Output:** UL/LI/ARTICLE cards, explicit type and supplied metadata/reason/skills/actions.
Grid 1/2/3 columns. No enrollment/progress widget, ranking, replacement recommendation,
new URL or page-size truncation is inferred. Preview selection is an explicit
**contract-test selection**, not a new recommendation source for any learner.

## 7. `learning-path`

**Logical item fields:** `kind`, `loId`, `title`, `description`, `state`,
`progressPercent`, `access`, `prerequisites`, `action`.

- Optional first item `kind=summary`: associated program ID/name, optional supplied
  overall progress/state/description. Program ID must have `learningProgram:` prefix.
  At most one summary, before steps; it cannot substitute for an actual path.
- Remaining kinds: `course`, `module`, `milestone`. Title is required. A course requires
  its actual course ID. A module may reference a course or omit loId; it does not
  establish a new catalog learning-object type. Milestones have no invented catalog ID.
- Optional states: ENROLLED, STARTED, COMPLETED, UNAVAILABLE. Supplied progress is 0..100;
  ENROLLED/STARTED/COMPLETED must agree with 0/(0,100)/100 when a percentage is supplied.
  UNAVAILABLE cannot supply progress. A missing value is never inferred from state.
- Optional access: AVAILABLE, LOCKED, UNAVAILABLE. Missing access makes no access claim.
  Only explicit LOCKED renders "Locked"; nonavailable steps cannot supply an enabled action.
  Prerequisites are explicit supplied text/list/links, never resolved from positions/titles.

**Output:** optional program summary, followed by vertical OL/LI steps with H3, textual
state/access, supplied prerequisites and individually named progress/actions. Milestones
are explicitly labeled. Original row order is preserved; no alphabetical sort, average,
membership inference, generated milestone or automatic lock. Remains vertical at all widths.

## 8. `skills-development`

**Logical item fields:** `skill`, `category`, `description`, `evidence`, `related`,
`score`, `scoreScale`, `assessedAt`, `practiceLabel`, `provenance`, `action`.

Required name and one or more exact evidence codes:
PROFILE_DECLARATION (declared), INTEREST, GOAL (learning target),
COURSE_COMPLETION, ASSESSMENT. Distinct chips show all supplied designations.
Category/description/related-learning rich text/action are optional and explicit.

An assessment result requires **all** of score, positive scale, date, supplied practice
label and `provenance=synthetic-demo`, with ASSESSMENT evidence. Score is finite 0..scale;
zero is evidence, not absence. All assessment fields blank means unavailable; no METER
or assessed label is shown. Partial/contradictory assessment fields are invalid.
Assessment fields without ASSESSMENT evidence are invalid.

**Output:** UL/LI skill cards, H3, evidence chips, related content, then either
"Not assessed"/"Assessment unavailable", or the exact practice label, score/scale,
TIME, METER and explicit fictional-practice/non-qualification notice. No grading,
threshold mapping, completion-based proficiency or official-exam claim.
One column below 900px, two above; no hidden skill truncation.

## 9. `explore-categories`

**Logical item fields:** `category`, `description`, `courseCount`, `subcategories`, `image`, `action`.

Required exact approved category. No duplicates. Optional nonnegative integer course count;
null omits the count, whereas supplied zero displays `0 courses`.
Subcategories/media/description/navigation are supplied only.
Original nineteen uncategorized records do not create an eighth category.

**Output:** UL/LI/ARTICLE tiles with H3 and optional square contained media.
Only a supplied valid action creates a link; no href/cursor/click handler is put on an
otherwise decorative tile. Grid 1 below 360px, 2 mobile/tablet, 4 from 900px.
No title-derived taxonomy, frontend count or random category artwork.

## 10. `achievements`

**Logical item fields:** `title`, `description`, `type`, `loId`, `relatedLearning`,
`state`, `awardedAt`, `certificateStatus`, `certificateId`, `provenance`, `image`, `action`.

Required explicit award title, type COURSE_COMPLETION/PROGRAM_COMPLETION, matching
learning-object ID, related learning name, COMPLETED state and `provenance=synthetic-demo`.
These rows are **award records**, not a request to create awards from completed courses.
Optional supplied award date, badge media and related-learning action.

Optional certificate status:
- Blank: no certificate availability claim.
- UNAVAILABLE: `Certificate unavailable`; certificateId must be blank.
- SYNTHETIC_COMPLETION_RECORD: explicit certificateId required; label it an internal
  synthetic record, not an official credential.

There is deliberately **no download field/button**: current Phase 15 records have no
downloadable asset or approved URL. A related-learning action is never a certificate
download. Actual downloadable/official credentials require a separately approved source
and contract; inventing a PDF route is not Phase 16 work.

**Output:** UL/LI/ARTICLE cards, type/state/provenance words, related learning, optional
TIME/certificate evidence and supplied action. Optional badge media is square/contained.
Grid 1/2/3 columns. Empty awards remain empty; no inferred trophy, badge or unearned tile.

## 11. Local assets, testing and Phase 17 handoff

The frontend-only inventory prepares all eight module-relative JS/CSS assets and one
shared scoped stylesheet **before** the existing remote shell. It reuses the Phase 10
asset factory and retained references; already decorated blocks get loaded markers before
normal section loading, avoiding a second path-based CSS/JS request after codeBasePath changes.
Mixed authored sections keep normal EDS section lifecycle. Default My Hub and the existing
three-block consumer do not preload or accept the new blocks.

The isolated draft is `/learning-blocks`. It uses bounded snapshots of already approved
synthetic catalog/activity data, a visible test-only notice and preview-fragment actions.
No catalog record, learner record, image, recommendation algorithm or credential is created.
The optional-media tests use the existing local search asset only as a **media contract test**,
not as course/category/badge artwork. Remote shell fixtures, if used, must be labeled.

Validation includes source-model order/registration, safe field boundaries, all block
decorators, true empty/null/zero, malformed/status/ID/value/link cases, repetition,
instrumentation and loading. Native browser checks cover actual local modules/CSS, EDS
lifecycle, responsiveness, keyboard/focus, accessible names/status/progress and fallback.
Dependency-free Node DOM trees do not establish native accessibility or layout by themselves.

Phase 17 must supply eligible names only after approval; validate/prepare each field on
the backend; generate this raw section/block/row/cell grammar; extend its strict parsers
deliberately; and preserve original plan order, repetitions, omissions, provenance and cap.
No new backend DTO, selection rule, context calculation or API endpoint is introduced here.
