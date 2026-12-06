# Cohort Course Outline - frontend contract proposal

**Phase 26 | PROPOSED, NOT IMPLEMENTED | Documentation only**

Canonical logical field/source authority:
[backend source analysis and version-1 proposal](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-source-analysis.md).
Implementation/approval sequence:
[Course Outline roadmap](exl-academy-cohort-course-outline-roadmap.md).
Preserved runtime:
[Phase 25 Hero contract](exl-academy-personalized-hero-frontend-contract.md) and
[integration report](exl-academy-phase25-hero-integration.md).

## 1. Scope, evidence and ownership

No Course Outline block, parser, renderer, accordion, CSS, authoring model, fixture or
endpoint exists as a result of Phase 26. Every field/row/state rule below is PROPOSED.
The current [page parser](../scripts/mock-learner-page-api.js#L324) supports twelve
names and does **not** accept `cohort-course-outline` or this H4/nested grammar.
Compatibility requires an explicitly approved coordinated extension, not arbitrary
HTML acceptance. Existing eleven block contracts and Hero remain unchanged.

The inspected reference shows an example title/status, See courses affordance, three
outline rows/percentages, chevrons and Show more. It does not prove children, total
sections, expansion, source identity, cohort membership or completion arithmetic.
Example TCPL/Kick Off/Week labels cannot become UI/data/model defaults. My Course Outline
is a proposed ordinary block heading, not a learner/context identifier.

Backend owns source selection, learner/instance binding, hierarchy, order, status
mapping, exact progress/evidence, labels, approved destinations and escaped HTML.
Frontend owns validated reconstruction and future presentation/disclosure/focus only.
No context/provider fetch, sorting, enrollment inference, progress computation or
source-level selection belongs in the decorator.

## 2. Logical input and exact types

The complete closed schema/field tables and illustrative JSON are in backend section 11.
The tables below restate frontend-relevant constraints; **all rows are PROPOSED**,
including fields whose names reuse existing source conventions.

### Envelope/context/binding

| Field | Type | Required? | Evidence | Constraint / unknown behavior |
| --- | --- | --- | --- | --- |
| `schemaVersion` | Literal integer 1 | Yes | PROPOSED | Reject other/missing |
| `source` | synthetic-demo/approved-alm | Yes | PROPOSED | Trusted source discriminator, not authentication |
| `demoOnly` | Boolean | Yes | PROPOSED | Must agree with source; current demo accepts synthetic only |
| `status` | ready/empty/unavailable/invalid | Yes | PROPOSED | Data availability, not enrollment; loading is frontend-only |
| `reason,message` | Machine-code/Text or null, respectively | Yes | PROPOSED | Safe code/message for non-ready; null ready |
| `heading` | Nonempty plain Text | Yes | PROPOSED | Backend label, sole block H2; no new H1 |
| `provenance` | Object or null | Yes | PROPOSED | Required ready/empty; no fake source record |
| `provenance.sourceVersion` | Positive safe integer | Conditional | PROPOSED | Approved source-schema version |
| `provenance.sourceRecordId` | Stable ID | Conditional | PROPOSED | Traceable snapshot |
| `provenance.asOf` | Valid Date or null | Conditional | PROPOSED | Never current-clock fallback |
| `context,binding,curriculum` | Typed object or null | Yes | PROPOSED | State-dependent; absent is not null |
| `context.id,kind` | ID; course/learningProgram/cohort | Conditional | PROPOSED | Separate true cohort identity, never coerce LP ID |
| `context.loId` | Exact LOID or null | Conditional | PROPOSED | Equals context ID for course/program; explicit related LO for cohort |
| `context.instanceId` | ID or null | Conditional | PROPOSED | Exact selected instance; null only approved instance-independent scope |
| `context.title` | Nonempty Text | Conditional | PROPOSED | Source title, not reference title |
| `context.startDate,endDate` | Valid Date or null each | Conditional | PROPOSED | Supplied schedule only, not enrollment start/duration |
| `context.action` | Action or null | Conditional | PROPOSED | Approved See courses destination or no control |
| `binding.learnerId,enrollmentId,contextId` | Stable ID each | Conditional | PROPOSED | Exact selected principal and explicit matching enrollment |
| `binding.membershipId` | ID or null | Conditional | PROPOSED | True cohort membership only, distinct from LO enrollment |
| `binding.instanceId` | ID or null | Conditional | PROPOSED | Equals context/curriculum scope |
| `curriculum.id,contextId` | ID each | Conditional | PROPOSED | Stable definition and exact context parent |
| `curriculum.instanceId` | ID or null | Conditional | PROPOSED | Same scope as context/binding |
| `curriculum.sections` | Dense ordered Section array | Conditional | PROPOSED | >=1 ready; known empty only as specified |

`Conditional` means required whenever its object is nonnull, not optional inside that
object. ID/LOID/Text/Date definitions and current-source naming limits follow backend
section 11. Dates are valid date-only or canonical UTC strings; no timezone guessing.

### Sections, lessons and common nullable fields

Common fields apply to **context, every section and every lesson**. Required nullable
keys must be present, so a missing normalized field cannot silently become zero.

| Field | Type | Required? | Evidence | Constraint / unknown behavior |
| --- | --- | --- | --- | --- |
| `status` | NOT_STARTED/IN_PROGRESS/COMPLETED or null | Yes | PROPOSED | Backend mapping only; unknown never becomes not-started |
| `sourceStatus,statusLabel` | Text or null each | Yes | PROPOSED | Safe original state and approved label; no inferred mapping |
| `progressPercent` | Finite number 0..100 or null | Yes | PROPOSED | Exact value, no rounding/average; null no bar |
| `progressEvidence` | Closed Evidence object | Yes | PROPOSED | Scoped supplied/approved-derived/unavailable basis |
| `progressEvidence.basis` | supplied/approved-derived/unavailable | Yes | PROPOSED | Numeric versus unknown consistency |
| `progressEvidence.sourceRecordId` | ID or null | Yes | PROPOSED | Required numeric source; same learner/node scope |
| `progressEvidence.ruleId` | ID or null | Yes | PROPOSED | Only approved-derived; approved allowlist |
| `progressEvidence.unknownReason` | not_supplied/source_null/not_supported/no_completion_evidence or null | Yes | PROPOSED | Required unavailable, null otherwise |
| `section.id,curriculumId` | ID each | Yes | PROPOSED | Unique curriculum-scoped ID and exact parent |
| `section.order` | Safe integer >=0 | Yes | PROPOSED | Unique sibling position; gaps permitted |
| `section.title` | Nonempty Text | Yes | PROPOSED | Source title, no Week-number ordering |
| `section.description` | Text or null | Yes | PROPOSED | No generated description |
| `section.lessons` | Dense ordered Lesson array or null | Yes | PROPOSED | `[]` known none; null unavailable child detail |
| `lesson.id,sectionId` | ID each | Yes | PROPOSED | Unique across curriculum lessons; exact section parent |
| `lesson.order` | Safe integer >=0 | Yes | PROPOSED | Unique sibling position, source order |
| `lesson.kind` | course/module/lesson/activity | Yes | PROPOSED | Approved source item meaning |
| `lesson.loId,loRelation` | LOID or null; identity/container/related or null | Yes | PROPOSED | Both null or explicit association; course kind requires course identity |
| `lesson.title` | Nonempty Text | Yes | PROPOSED | Matching LO title for identity, otherwise actual supplied item title |
| `lesson.description` | Text or null | Yes | PROPOSED | Optional source copy only |
| `lesson.durationMinutes` | Positive safe integer or null | Yes | PROPOSED | Supplied item duration only |
| `lesson.access` | AVAILABLE/LOCKED/NOT_AVAILABLE or null | Yes | PROPOSED | Access is separate from completion |
| `lesson.sourceAccess,accessLabel` | Text or null each | Yes | PROPOSED | Supplied/mapped access, not prerequisite inference |
| `lesson.action` | Action or null | Yes | PROPOSED | No action for locked/unavailable access |
| `Action.href,label` | Approved root-relative string; nonempty Text | Conditional | PROPOSED | One descriptive supplied anchor, never `#`/fake button |

The JSON tree has two explicit hierarchy levels: curriculum -> sections -> lessons/
activities. Modules are an item kind, not permission to invent deeper nesting.
A provider requiring additional levels needs a separately reviewed schema version.

## 3. Safe raw EDS proposal

**Not rendered or parsed in Phase 26.** Use one ordinary section wrapper and one exact
block-class root, direct DIV rows and **exactly four direct DIV cells on every row**.
No data attributes, arbitrary HTML/JSON textarea, embedded controls, inline styles/
events, images, SVG, native progress or ARIA/loaded-state attributes in supplied raw data.
The future decorator creates controls/semantics after validation.

| Row | Cell 1: text | Cell 2: exact named facts | Cell 3: explicit child references | Cell 4: action |
| --- | --- | --- | --- | --- |
| Header, once first | H2 heading, optional P message | Metadata/context/title/binding/curriculum facts | One plain UL of section-ID LI text in exact order, or empty | Supplied See courses P/A, or empty |
| Section | H3 source title, optional P description | Row kind, ID/parent/order, common status/progress/evidence, child availability | One plain UL of lesson-ID LI text in exact order, or empty | Must be empty |
| Lesson/activity | H4 source title, optional P description | Row kind, ID/parent/order, item/LO/access/duration and common status/progress/evidence | Must be empty | One supplied P/A, or empty |

Explicit child lists prove expected membership and completeness; rows must resolve
exactly once against these lists and parent facts. They are not prerequisite/related-LO
lists from old contracts. Future typed population should add a **block-specific**
reference-list content rule, not weaken old typed lists. Nested JSON is reconstructed
by IDs/parents/order, never indentation, titles or adjacent-row inference.

### Exact fact-label mapping

All mappings are **PROPOSED**. P contains a first plain STRONG label with trailing colon,
followed only by text. Keys are exact/case-sensitive; unknown, duplicate or unexpected
row-specific keys fail. Nullable facts are required paragraphs with **empty value text**;
literal `null`, omitted paragraph, whitespace-coerced zero or the word Unavailable
are not equivalent wire values. Missing required nonnullable facts fail.

| Logical field | Header label | Section/lesson label | Null allowed? |
| --- | --- | --- | --- |
| Row discriminator | Row kind: header | Row kind: section/lesson | No |
| `schemaVersion` | Outline schema version | Not allowed | No |
| `source,demoOnly,status` | Source; Demo only; Outline status | Not allowed | No |
| `reason` | Outline reason | Not allowed | Yes |
| `provenance` availability | Provenance available | Not allowed | No (boolean) |
| `provenance.sourceVersion,sourceRecordId,asOf` | Source version; Snapshot ID; Snapshot date | Not allowed | Date only |
| `context` availability | Context available | Not allowed | No (boolean) |
| `context.id,kind,loId,instanceId,title` | Context ID; Context kind; Learning object ID; Instance ID; Context title | Not allowed | LO/instance per schema |
| `context.startDate,endDate` | Start date; End date | Not allowed | Yes |
| `binding` availability | Binding available | Not allowed | No (boolean) |
| `binding.learnerId,enrollmentId,membershipId,contextId,instanceId` | Learner ID; Enrollment ID; Membership ID; Binding context ID; Binding instance ID | Not allowed | Membership/instance per schema |
| `curriculum` availability | Curriculum available | Not allowed | No (boolean) |
| `curriculum.id,contextId,instanceId` | Curriculum ID; Curriculum context ID; Curriculum instance ID | Not allowed | Instance per schema |
| `section.id,curriculumId,order` | Not allowed | Section ID; Parent curriculum ID; Order | No |
| `section.lessons` availability | Not allowed | Lessons available (section only) | No (boolean) |
| `lesson.id,sectionId,order,kind` | Not allowed | Item ID; Parent section ID; Order; Item kind | No |
| `lesson.loId,loRelation,durationMinutes` | Not allowed | Learning object ID; Learning object relation; Duration (minutes) | Yes, per schema |
| `lesson.access,sourceAccess,accessLabel` | Not allowed | Access; Source access; Access label | Yes |
| Common `status,sourceStatus,statusLabel` | State; Source state; State label | Same | Yes |
| Common `progressPercent` | Progress (%) | Same | Yes |
| Common `progressEvidence.basis,sourceRecordId,ruleId,unknownReason` | Progress basis; Progress source ID; Progress rule ID; Progress unknown reason | Same | All except basis |

Availability booleans are exact `true`/`false`. If an object-availability flag is false,
its subordinate facts must be absent and its child-reference cell empty. If true,
all required subordinate facts must occur, including nullable blank facts. Common
header progress/state facts exist only when Context available is true.

For a section `Lessons available:false`, the empty reference cell means logical
`lessons:null`. `true` plus empty cell means `lessons:[]`; true with a UL means exactly
those children. Missing child rows, extra IDs, duplicate UL entries, incorrect parents/
positions, non-increasing order or cross-instance facts fail validation.

Header cell 1 maps message only, not context title; title is a named fact so it cannot
be confused with the ordinary block heading. Section/lesson content maps title and
optional description; absent description maps null. Action absence maps null.
Heading/text/reference lists and actions remain independently escaped/validated.

### Illustrative complete ready raw shape

**PROPOSED syntax example only**, corresponding to the backend illustrative JSON;
not a saved draft, current catalog assignment or implementation. Long metadata does
not prescribe its eventual visual placement.

```html
<div>
  <div class="cohort-course-outline">
    <div>
      <div><h2>My Course Outline</h2></div>
      <div>
        <p><strong>Row kind:</strong> header</p>
        <p><strong>Outline schema version:</strong> 1</p>
        <p><strong>Source:</strong> synthetic-demo</p>
        <p><strong>Demo only:</strong> true</p>
        <p><strong>Outline status:</strong> ready</p>
        <p><strong>Outline reason:</strong></p>
        <p><strong>Provenance available:</strong> true</p>
        <p><strong>Source version:</strong> 1</p>
        <p><strong>Snapshot ID:</strong> snapshot:example</p>
        <p><strong>Snapshot date:</strong></p>
        <p><strong>Context available:</strong> true</p>
        <p><strong>Context ID:</strong> learningProgram:example</p>
        <p><strong>Context kind:</strong> learningProgram</p>
        <p><strong>Learning object ID:</strong> learningProgram:example</p>
        <p><strong>Instance ID:</strong> demo-instance:example</p>
        <p><strong>Context title:</strong> Example supplied learning-program title</p>
        <p><strong>Start date:</strong></p>
        <p><strong>End date:</strong></p>
        <p><strong>Binding available:</strong> true</p>
        <p><strong>Learner ID:</strong> DEMO_USER_001</p>
        <p><strong>Enrollment ID:</strong> demo-enrollment:example</p>
        <p><strong>Membership ID:</strong></p>
        <p><strong>Binding context ID:</strong> learningProgram:example</p>
        <p><strong>Binding instance ID:</strong> demo-instance:example</p>
        <p><strong>Curriculum available:</strong> true</p>
        <p><strong>Curriculum ID:</strong> curriculum:example</p>
        <p><strong>Curriculum context ID:</strong> learningProgram:example</p>
        <p><strong>Curriculum instance ID:</strong> demo-instance:example</p>
        <p><strong>State:</strong> IN_PROGRESS</p>
        <p><strong>Source state:</strong> STARTED</p>
        <p><strong>State label:</strong> In progress</p>
        <p><strong>Progress (%):</strong></p>
        <p><strong>Progress basis:</strong> unavailable</p>
        <p><strong>Progress source ID:</strong></p>
        <p><strong>Progress rule ID:</strong></p>
        <p><strong>Progress unknown reason:</strong> not_supplied</p>
      </div>
      <div><ul><li>section:example</li></ul></div>
      <div></div>
    </div>
    <div>
      <div><h3>Example supplied section title</h3></div>
      <div>
        <p><strong>Row kind:</strong> section</p>
        <p><strong>Section ID:</strong> section:example</p>
        <p><strong>Parent curriculum ID:</strong> curriculum:example</p>
        <p><strong>Order:</strong> 1</p>
        <p><strong>Lessons available:</strong> true</p>
        <p><strong>State:</strong></p>
        <p><strong>Source state:</strong></p>
        <p><strong>State label:</strong></p>
        <p><strong>Progress (%):</strong></p>
        <p><strong>Progress basis:</strong> unavailable</p>
        <p><strong>Progress source ID:</strong></p>
        <p><strong>Progress rule ID:</strong></p>
        <p><strong>Progress unknown reason:</strong> not_supported</p>
      </div>
      <div><ul><li>lesson:example</li></ul></div>
      <div></div>
    </div>
    <div>
      <div><h4>Example supplied lesson title</h4></div>
      <div>
        <p><strong>Row kind:</strong> lesson</p>
        <p><strong>Item ID:</strong> lesson:example</p>
        <p><strong>Parent section ID:</strong> section:example</p>
        <p><strong>Order:</strong> 1</p>
        <p><strong>Item kind:</strong> lesson</p>
        <p><strong>Learning object ID:</strong></p>
        <p><strong>Learning object relation:</strong></p>
        <p><strong>Duration (minutes):</strong></p>
        <p><strong>Access:</strong></p>
        <p><strong>Source access:</strong></p>
        <p><strong>Access label:</strong></p>
        <p><strong>State:</strong> IN_PROGRESS</p>
        <p><strong>Source state:</strong> STARTED</p>
        <p><strong>State label:</strong> In progress</p>
        <p><strong>Progress (%):</strong> 40</p>
        <p><strong>Progress basis:</strong> supplied</p>
        <p><strong>Progress source ID:</strong> activity:example</p>
        <p><strong>Progress rule ID:</strong></p>
        <p><strong>Progress unknown reason:</strong></p>
      </div>
      <div></div>
      <div></div>
    </div>
  </div>
</div>
```

## 4. Future parser requirements

1. Recognize only the new registered exact name/version. Preserve the old twelve
   grammars; do not globally allow H4, arbitrary attributes or additional page keys.
2. Parse into an inert template, validate the entire wrapper/tree/rows/facts/URLs
   before active-node/media copying, reconstruct safe nodes with the active document.
   Reuse [safe helpers](../scripts/learning-block-utils.js) only where their existing
   semantics fit; retain the explicit active-document handling learned in Phase 25.
3. Allow only DIV/H2/H3/H4/P/STRONG/UL/LI and approved A in their exact row positions.
   Only block root has its exact class; anchors have href only. Everything else is
   text/whitespace or attribute-free. No JSON blob/script/iframe/button/progress input.
4. Header first/unique; four physical cells per row. Validate exact named keys and
   required nullable facts before reading values. Empty progress text becomes null
   explicitly; never `Number("")`, string coercion, omitted-field fallback or rounding.
5. Resolve child-ID lists, parent refs and numeric positions across the complete block.
   Validate duplicates/orphans/cycles/binding/context/instance/LO kinds. Do not infer
   nesting from adjacency; supplied row order must agree with explicit source order.
6. Reconstruct the logical data and run equivalent closed shape/status/evidence rules.
   Frontend validation is not authorization or an independent source selector.
7. Invalid raw output/failed decorator rejects the detached page before atomic insertion.
   No partially accepted neighbor, hidden invalid row or successful empty fallback.
8. Bound source/HTML size using approved explicit limits; reject oversize, never truncate
   or fetch only three sections to satisfy the future Show more view.

No parser is implemented by these requirements.

## 5. State, navigation and nullable presentation

| State/condition | Proposed representation and error ownership |
| --- | --- |
| Ready | Render actual section order, exact status/progress and known children; no placeholder lessons |
| Empty | Ordinary availability omits Outline; explicit approved preview may render header/message only |
| Unavailable | Ordinary source blocked/omitted; approved preview may explain missing source/binding; never empty success |
| Invalid | No malformed tree rendered; safe whole-page error/Retry and atomic staging preserved |
| Loading | Existing controller presentation, not backend data state or a new fetch |
| `lessons:null` | Static section and truthful child-detail-unavailable text, no fake expander |
| `lessons:[]` | Static known-empty section; no lesson control |
| Null status | Neutral status-unavailable text, no inferred not-started |
| Null percentage | No numeric bar, no 0/100; keep known status separately |
| Explicit 0 / 100 | Show exact value without inventing completion; apply only supplied approved status |
| Missing navigation | No anchor/button; optional plain unavailable message |
| Locked/unavailable access | Preserve access words; no item action; completion remains independent |

Backend owns state labels/mapping; frontend adds only neutral presentation for explicit
null. See courses and item links require supplied descriptive labels and approved
root-relative destinations. The external reference URL is not approved for localhost;
no ID-derived route/tab or `href="#"`. No current/helper-wide URL-policy change.

## 6. Future accordion accessibility, not implemented behavior

Follow [approved design intent](exl-academy-my-hub-redesign-spec.md): all known-child
sections initially collapsed, multiple independently open. Screenshot chevrons do
not prove that behavior; this is a proposal requiring implementation review.

- Ordinary H2 outline heading, emphasized context title without a new H1; H3 section
  toggle heading and meaningful H4 item titles. Hero retains the sole page H1.
- Actual child list only: native named button with `aria-expanded` and `aria-controls`;
  unique **instance-scoped DOM IDs**, not raw source IDs copied into global DOM.
- Enter/Space are native; Tab follows DOM/source order. No global arrow handler,
  positive tabindex, modal focus trap, click-only chevron or automatic expansion.
- Empty/unavailable child detail uses static rows, not disabled/fake buttons.
- Proposed first-three-section view is presentation over the full validated source.
  Show more/less appears only when more exist, retains order/expanded state and focus;
  Show less must not hide focused content without safe focus restoration.
- Exact labeled native progress for known percentages; unknown is text. State/access
  words accompany color/icons. No count/duration/parent-derived completion.
- Source text wraps at 320px/zoom; 44px controls, visible focus, reduced motion and
  forced-color support. No artwork/provider requirement to make a valid outline.
- Same-node decoration is idempotent; scoped listeners/observers have teardown through
  the retained asset lifecycle for old/failed/stale stages. No leaking request handlers.

Manual keyboard/screen-reader/browser/native responsive acceptance belongs to a future
implementation phase; these statements are not executed accessibility results.

## 7. Integration and preservation

Future source acquisition stays server-side, bound to the existing selected context.
No separate browser curriculum/context/provider request, endpoint, URL picker or user
dropdown. New Outline is one reviewed optional instance, not an extra mandatory section:
Hero + up to five optional = six including indexed omissions.

Use the existing orchestrator/populator/escaped renderer/strict parser/decorator pipeline.
Only a dedicated new grammar/field map may be extended later. Keep module-relative
local assets before unchanged remote shell loading, cancellation/generation guards,
atomic insertion, Repeat/Retry cleanup and normal no-flag My Hub.

Genuine-source data requires a separately authorized real-user mode. A source marker
does not authorize mixing configured-owner ALM records into the synthetic page.
Do not retrofit this hierarchy into Hero, Path, `courseIds` or current activity.

## 8. Documentation validation and stop

Check source paths/function anchors, cross-document headings/links, exact field/label
agreement, JSON syntax, raw four-cell/parent/null examples and PROPOSED classifications.
The documentation check verified the illustrative 3-row/four-cell structure and all
68 named facts against the logical JSON, including child IDs and nullable blank values.
This is documentation-example verification, not an implemented-parser or native result.
No application tests/builds, browser/provider acceptance, credentials, fixtures or
application implementation in Phase 26. Any contributor-required frontend lint is
reported separately from documentation and runtime acceptance.

**Stop at this proposal. Phase 27 source implementation requires explicit approval.**
