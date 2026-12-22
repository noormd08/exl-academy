# Your Project's Title...
Your project's description...

## Environments
- Preview: https://main--exl-academy--noormd08.aem.page/
- Live: https://main--exl-academy--noormd08.aem.live/

## Documentation

Before [using the aem-boilerplate, we recommend you to go through the documentation on Www.aem.live](https://www.aem.live/docs/), more specifically:
1. [AEM Authoring](https://www.aem.live/docs/aem-authoring)
2. [Universal Editor Tutorial](https://www.aem.live/developer/ue-tutorial)
3. [Component Model Definitions](https://www.aem.live/developer/component-model-definitions)
4. [Authoring Path Mapping](https://www.aem.live/developer/authoring-path-mapping)

## Prerequisites

- nodejs 20 or newer
- AEM Cloud Service release 2026.4 or newer

## Installation

```sh
npm i
```

## Linting

```sh
npm run lint
```

## My Hub POC (backend access pending)

### Local For You

Start the backend's `npm run start:mock-for-you` with its server-only Gemini API key,
then run the local draft as described below. Open
`http://localhost:3000/my-hub?mockForYou=1`. This local-only opt-in replaces My Hub
with a generated page. Select a persona using the `persona`
URL parameter; omitting it defaults to `developer`:

- `?mockForYou=1&persona=developer`
- `?mockForYou=1&persona=business`
- `?mockForYou=1&persona=manager`

An unrecognized persona produces an error instead of loading another persona. Cards show
learning items from a locally imported ALM catalog JSON, but are not course links and do not show learner
progress. The backend matches the catalog locally; only a fixed generic-copy request is
sent to Gemini, not the catalog or interest selection. Search is not available.
No ALM calls or RAG are used. The backend returns a single
JSON array of section, suggestion, debug and completion events. Each section includes
server-supplied HTML populated with data; the UI validates and decorates it. Suggestions
can be inspected in the network response but are not shown on the page.

Without the flag, or on a non-local hostname, the existing closed My Hub behavior
is unchanged. The API is unauthenticated and is not suitable for public hosting.

### Local EDS page (Phase 10)

#### Opt-in complete-guide streaming

With the same local backend and its server-only Gemini configuration, open
`http://localhost:3000/for-you?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012`.
The four role learners listed below are supported. Sections appear progressively;
loading uses a shimmer skeleton (static with reduced motion). Valid sections remain
visible on generation failure alongside the error and Retry action; a learner change
clears the previous learner's sections. Standard
headings, course facts and progress come from source data.
The model assesses supplied source data, then selects and orders supported blocks
and available source items; the backend validates its selections. Course
facts and progress remain source-backed. Hero remains backend-owned. Spotlight
and detailed learning paths require explicit source evidence before becoming
eligible. The page is available through the local backend.

#### Suggested Cohorts adaptive presentations

The existing Suggested Cohorts decorator accepts node-bound, validated presentation
metadata from complete-guide generation. It supports `featured-stack` (four cohorts,
first featured), `compact-grid` (four), `wide-pair` (two) and `spotlight` (one).
The selected source order and existing category filters and cohort destinations are
preserved. Missing or unavailable presentation metadata falls back to the conventional
carousel using only the selected cohort records; the eligible snapshot is kept separately.
Legacy authored blocks without a snapshot keep their existing carousel behavior.

An early cohort source snapshot enables one neutral loading placeholder without an
additional request. It is removed when the selected block is ready or omitted.
Failed generation still displays the page error and Retry action.

Comparison Table has a semantic, horizontally scrollable renderer and isolated
synthetic comparison tests. It is **not enabled in the normal decorator**: current
source records have no trusted product associations. A future approved metadata
adapter is required; model-provided metadata cannot enable comparison. No source
fields, backend contracts or product associations have been added.

Cards share validated destinations, status labels and stable, accessible no-image
fallbacks. Optional local images are supported separately from the six-field cohort
contract; failed images are removed once without retries. The current source has no
cohort imagery. Ratings, difficulty, bookmark/copy actions and product filters are not
fabricated. The layouts retain the project's bundled Roboto fonts rather than loading
the reference's external font. Layouts stack on narrow screens; comparison overflow
stays within its keyboard-focusable scrolling region.

For isolated local verification without backend, Gemini or ALM requests, open
`http://localhost:3000/test/fixtures/cohort-presentations.html`.
It renders the actual decorator/shared renderers at 1440px, 768px and 390px, reports
geometry/filter/focus/link checks, and includes loading, carousel fallback and image
success/failure cases. Use `?layout=wide-pair` (or another supported fixture key) to
inspect a single presentation. Comparison product proof and illustration examples
are explicitly synthetic UI-test inputs, not production cohort metadata.

#### Trusted supplemental cohort metadata (Phase 5)

The current ten cohort detail records are explicitly synthetic and have no image
or product associations. Expanded course thumbnails are explicitly null. Existing
icons/banners have no approved cohort association, and interest/category strings
are not product IDs. No EXL product catalogue or reusable bookmark/clipboard service
was found. The existing detail loader still serves `/api/mock/cohorts/:id`; it has
no enrichment fields, so no additional detail requests or endpoints were introduced.

`scripts/cohort-metadata.js` defines a composition-time mock adapter. Its inputs are
an authoritative canonical `cohortIds` array, a product registry `[{id,label}]`, an
approved asset registry `[{id,src}]`, and this separate supplemental source:

```json
{
  "schemaVersion": 1,
  "demoOnly": true,
  "source": "synthetic-demo",
  "cohorts": [
    {
      "cohortId": "168935",
      "presentationMetadata": {
        "image": {
          "assetId": "asset:test-learning-icon",
          "alt": "Synthetic UI test learning illustration"
        },
        "productIds": ["product:synthetic-a"]
      }
    }
  ]
}
```

This example is a test-only association, not a claim about that source cohort.
Both image and product associations may be omitted. Empty product arrays mean
explicitly no associations; omitted products remain unknown. Unknown fields,
unknown cohort/product/asset IDs, duplicate registry/cohort/product associations,
invalid types and absent/empty image alternative text are rejected, not repaired.
Assets must be explicitly registered local absolute image paths: no external,
protocol-relative, traversal, query/signed or fragment URLs. The registry is an
approval boundary, not a directory scan or a title-based image lookup.

The adapter resolves asset IDs and product IDs into detached records shaped as
`{cohort: <unchanged six fields>, presentationMetadata: {image?: {src,alt}, products?: [{id,label}]}}`.
It preserves input order and snapshots its configuration; callers cannot mutate
subsequent results. All five renderers consume the same normalized metadata.
Missing metadata remains valid and uses the existing image fallback. Failed assets
are remembered within a block instance so filter changes do not repeatedly retry
them; replacing cards also removes their pending image listeners.

**Normal pages intentionally remain unenriched.** No real associations were
discovered. The default resolver returns absent metadata; synthetic registries and
associations live only in isolated test fixtures. An approved production adapter
can replace this resolver without changing the guide protocol or renderers.
The decorator factory is a code-composition/test seam, not a request API. DOM
attributes, URL parameters, AI output and the existing node-bound handoff cannot
provide supplemental metadata. This is not a claim of browser tamper-proofing or
authenticated production identity.

When explicit products are supplied by an approved adapter, filter options come
only from the complete eligible collection, including multi-product cohorts.
Active product/category filters intersect over that collection in source order.
Exact layout cardinalities retain the selected layout; other counts use the
conventional carousel, including the existing empty state at zero. Clearing both
filters restores the original AI-selected order/layout. No AI rerun occurs.
Without product metadata, existing category filtering remains unchanged.

Comparison remains unavailable in the normal decorator, even with shared product
metadata. The isolated renderer can compare explicit products, title, status,
duration, category and description. The reference additionally shows start
information, difficulty and rating; these are not part of this approved supplemental
contract. Production needs an approved comparison schema/required-row decision and
validated sources before the runtime gate can change. Product enrichment alone is
insufficient; unavailable attributes are never inferred from course records.

The browser fixture also includes `?layout=metadata-compact-grid` and analogous
`metadata-featured-stack`, `metadata-wide-pair`, `metadata-spotlight`,
`metadata-comparison-table` and `metadata-gated-comparison` cases. They exercise
test-only image/product enrichment and filter/cardinality/empty-state transitions
at 1440px, 768px and 390px. The existing learning icon is a UI-test illustration,
not approved cohort artwork. No synthetic source is installed into normal pages.

**Deferred actions:** no bookmark or copy-link controls were added. Bookmarking
needs an approved session-only versus persistent policy, verified learner identity,
storage/service contract, refresh semantics and cross-section synchronization.
Do not persist state against demo learner IDs or assume local storage is approved.
For future copy-link behavior, the existing `/cohort/:id` destination can be made
absolute with the page's origin only if that origin is approved for sharing;
otherwise a canonical share-URL contract is required. Recommend an explicit user
gesture, Clipboard API in a secure context, an accessible success status, and a
visible failure/manual-copy option when denied or unsupported. Do not silently
claim success or use deprecated clipboard workarounds. These decisions require
approval in a separate phase.

#### Isolated synthetic Cohort POC composition

The complete-guide mock page accepts `&cohortPoc=1` only together with
`mockLearnerPage=1` and a loopback hostname. This composition setting enables
the existing `cohort-metadata.js` adapter with the separate frontend
`cohort-poc-metadata.js` synthetic registries. It displays an explicit POC
notice and supplies mock images/product chips only; it does not add metadata
to the AI request or Phase 3 handoff.

Example:

`http://localhost:3000/for-you?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012&cohortPoc=1`

Normal runtime ignores synthetic registries. Arbitrary `cohortPoc` or metadata
parameters on a non-loopback/non-mock page cannot activate them.

#### Opt-in AI-content pilot

With the same local backend, add `aiContent=1` and select one of the separate
role learners:

- `http://localhost:3000/for-you?mockLearnerPage=1&aiContent=1&learner=DEMO_USER_011` — Business User
- `http://localhost:3000/for-you?mockLearnerPage=1&aiContent=1&learner=DEMO_USER_012` — Developer
- `http://localhost:3000/for-you?mockLearnerPage=1&aiContent=1&learner=DEMO_USER_013` — Administrator
- `http://localhost:3000/for-you?mockLearnerPage=1&aiContent=1&learner=DEMO_USER_014` — Business Leader

The backend sends candidates and preferences to Gemini. Recommendations
show labelled AI-generated explanations and supporting evidence. If selected,
continue Learning keeps all started courses and marks the AI-suggested next course.
Other sections use source-backed data. Invalid generation is an explicit error, not
a silent deterministic fallback. The existing v4 mode and ten learners remain available
without `aiContent=1`.

This is a separate opt-in from the custom For You. Start the existing backend
with its server-only Gemini configuration, learner profiles and the versioned
`mocks/for-you-catalog.v2.mock.json` expanded catalog:

```sh
# In exl-academy-backend:
npm run start:mock-for-you
# In this frontend repository, using the existing AEM CLI:
aem up --no-open --no-stop-other --html-folder drafts --html-mount /
```

### Reconstructed Premium My Hub (local only)

Open `http://localhost:3000/for-you` with the existing backend running on port
9081. The reconstructed My Hub is now the default on this local route, using
`DEMO_USER_001` unless a supported `learner` parameter is supplied. The existing
`mockForYou=1` and `mockLearnerPage=1` modes still use their earlier flows.
Non-local pages are unaffected.

Use the `learner` query parameter to compare matched pairs:
`011`/`011_1` Business User, `012`/`012_1` Developer,
`013`/`013_1` Administrator, and `014`/`014_1` Business Leader (all prefixed
with `DEMO_USER_`). Add `&debug=1` to inspect validated selected and omitted
available blocks, presentations, record counts and fallbacks. The mandatory
premium sections are separate from these AI decisions. The data and controls
remain synthetic and local-only.

The standalone `http://localhost:3000/drafts/premium-my-hub.html` page is retained
as the shared markup template and an independent preview. This is reconstruction
from the supplied screenshot/DOM, not original production code.
The five mandatory blocks are `cohort-detail-enrolled`, `learning-program-outline`,
`cohort-discussion-board-simplified`, `cohort-resources` and `sandbox-access`.
They use the real EDS section/block loader and the reference DOM class names.
The other carousel/media sections and the eight earlier custom blocks are unchanged.

The draft is a standalone page, not the responsive iframe harness. Its hero uses
compact paired progress cards on desktop and stacked cards on narrow screens.
Section indicators show source percentages as circles: completed, partial, empty,
or explicitly unavailable. They do not invent weekly enrollment or progress.
The main route reuses that markup with the existing site header/footer, preserving
other authored sections rather than duplicating the five block implementations.

The explicit demo boundary is `scripts/premium-hub-data.js`: bind a validated
synthetic view model to each block before EDS loads it. It deliberately rejects
production identity. A future authenticated production adapter needs a separately
verified contract; do not relabel live responses as synthetic.
`scripts/premium-hub-preview.js` loads the view model and starts one asynchronous,
text-only welcome request after the five sections have rendered. Name, cohort,
progress and curriculum are never generated. AI failure leaves the default
`Welcome <source name>,` heading intact, or `Welcome back,` when the source has
no name. Generated copy is inserted as text.

For the four role learners, the premium route stages validated Complete-guide
sections in response order and decorates them using the existing local EDS assets
after the stream completes. Its five mandatory blocks remain in place; the
backend-owned guide Hero is not rendered a second time. Suggested Cohorts is
shown only when selected, and its carousel fallback uses selected records only.
Recommended Learnings supports mixed course and cohort cards, preserving supplied
formats, cohort schedules and verified destinations. Cohort recommendations are
available only with a complete synthetic cohort-activity inventory; the current
role inventories are explicitly incomplete, so they do not supply cohort
recommendation candidates. Suggested Cohorts remains independent.
Each guide attempt includes a UUID `requestId` in the local request URL and logs
its lifecycle in the browser console to help distinguish concurrent requests.
For each browser-tab session, a random session ID lets the local backend retain
the first completed composition for each learner and replay it on refresh. The
browser stores that ID and validated personalized welcome text, not guide records.
Guide sections are still validated and decorated on every render. Closing the
tab ends its browser session; restarting the backend clears its in-memory cache.
The cache holds at most 100 compositions and evicts the least recently used.
If session storage is unavailable, the page warns that layouts may change.
This is a synthetic local-preview convenience, not authenticated production
session storage; source or eligibility changes require a fresh session or backend
restart.

The nine supported users have separate My Hub mock scenarios:

| Learner query | Fictional name | Program progress |
| --- | --- | --- |
| `DEMO_USER_001` | Alex Morgan | 57.5% |
| `DEMO_USER_011` | Priya Shah | 23.33% |
| `DEMO_USER_012` | Jordan Lee | 48.33% |
| `DEMO_USER_013` | Morgan Chen | 66.67% |
| `DEMO_USER_014` | Taylor Reed | 100% |
| `DEMO_USER_011_1` | Business User B | 4.17% |
| `DEMO_USER_012_1` | Developer B | 49.17% |
| `DEMO_USER_013_1` | Administrator B | 53.33% |
| `DEMO_USER_014_1` | Business Leader B | 51.67% |

Each has four authored weeks, six existing catalog courses, one explicitly
fictional practice module per course, fictional discussions and local TXT
downloads. These come from the backend's isolated
`mocks/premium-hub.mock.json`, not new production records. Existing learner
records and catalog membership are unchanged. Program progress uses the
existing course-mean policy; supplied week progress is checked against its course
activity. Names are stored mock data, never generated by the welcome model.
Unsupported course launch, See courses and View all actions remain disabled.

Sandbox cards demonstrate provisioning, denied and available-local-practice
states. Available examples open only `/drafts/premium-sandbox.html`, an
unprotected fictional exercise page with workbook downloads. They do not provide
a product sandbox, credentials or permissions.
No signed URLs from the reference are stored. The original banner/thumbnail,
production styles and services are unavailable: the existing
`icons/premium-hero-banner.webp` is a temporary learning-themed banner, no cohort
thumbnail is invented, and existing Roboto fonts are used. Section completion is
labelled as weeks for these explicit week-based mock scenarios, and as sections
for generic curricula. This is not pixel-identical
or verified production behavior.

For real-page responsive inspection, open
`http://localhost:3000/test/fixtures/premium-hub-responsive.html`; the frames
use 1038px and 390px viewport widths. Both frames are visually scaled only
to fit the inspection page; their CSS viewport widths remain unchanged.
Run focused tests with
`node --experimental-default-type=module --test test/premium-hub.test.mjs`.

Open `http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_001`.
Phase 22 removes the visible learner selector. Manually enter the learner parameter
and navigate or reload, the page generates automatically; no profile is selected automatically.
Page loading alone never starts a Gemini generation request. The ten profiles
and the original three profiles' data are unchanged. The available roster is:

| Learner ID | Role | Learning interests |
|---|---|---|
| `DEMO_USER_001` | Developer | AEM, content fragments, AEP, experience platform |
| `DEMO_USER_002` | Business | Marketo, journeys, campaigns |
| `DEMO_USER_003` | Manager | Workfront, proof |
| `DEMO_USER_004` | Data Scientist | Python, SQL, Machine Learning |
| `DEMO_USER_005` | UX Designer | UX, Figma, Accessibility |
| `DEMO_USER_006` | Marketing Specialist | Marketing, Adobe Experience Cloud |
| `DEMO_USER_007` | Project Manager | Agile, Scrum, Project Delivery |
| `DEMO_USER_008` | HR Professional | Talent Development, People Analytics |
| `DEMO_USER_009` | Cloud Engineer | AWS, Azure, DevOps |
| `DEMO_USER_010` | New Joiner | Onboarding, Foundational Learning |

The original role/interest values above are preserved by explicit approval rather than
replaced with the illustrative Phase 13 table. Their skills remain AEM,
marketo and Workfront respectively. New profiles omit optional skills: interests are
not skill assessments. The original baseline still contains Developer's three activity
records and Manager's one completed Workfront course. The Phase 13 roster expansion
itself added no activity; Business and the seven new learners were empty at that phase.
Phase 14 separately adds
catalog-only content: the learner experience now has 300 courses and 30
programs, while profiles and all four baseline activity records remain unchanged. See the
[Catalog schema, preservation and regeneration guide](../exl-academy-backend/README.md#expanded-catalog-phase-14).

Phase 15 now combines a separate `mocks/learner-activity.v2.mock.json` supplement:
All ten default learners have explicit activity, with different histories.
Developer has eight course/two program snapshots; New Joiner has two courses, no
program enrollment and 15 recorded session minutes. The original four records are
not duplicated or rewritten. Goals, skill evidence/assessments, session time and explicit
awards are available in backend context. Phases 17-18 connected all eleven supported
block names to this pipeline, subject to the backend's source-availability gates.
[See the Activity schema and evidence guide](../exl-academy-backend/README.md#rich-learner-activity-phase-15).

Ready-to-use URLs:

- `http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_001`
- `http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_004`
- `http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_007`
- `http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_010`

Changing the learner parameter and navigating or reloading selects that exact profile;
select **Retry** if shown, or reload.
A missing, empty, malformed or unknown ID shows a safe error upon that action without requesting another
learner. If `learner` occurs more than once, the first occurrence wins (the existing
`URLSearchParams.get` behavior), including an invalid/empty first value. The controller
does not rewrite the URL, remove duplicate parameters or redirect. Retry reads the
current learner parameter rather than restoring an earlier selection.

[See the Runbook](docs/exl-academy-demo-handover.md#source-exl-academy-mock-poc-demo-runbook)
for all ten learner URLs. The earlier block audit is listed under
[Historical sources](docs/exl-academy-demo-handover.md#historical-sources).

Do not combine flags: the existing `mockForYou=1` flow retains precedence. Without
the new flag, or on a nonlocal hostname, normal My Hub behavior is unchanged.
These IDs and the URL parameter are only profile selectors, **not
authentication, authorization, signed-in identity or real learner records**.

The browser sends the learner ID in the path to
`POST http://127.0.0.1:9081/api/mock/learners/{learnerId}/page` with the JSON body
`{"query":"Recommend relevant learning content and next steps for this learner based on the available learning context.","pageContextHistory":{"schemaVersion":1,"pages":[]}}`,
using no-store and request cancellation. It sends no learner records. The backend builds
context, calls the Gemini block planner, prepares
the backend-owned mandatory Hero plus at most five optional names, populates JSON
and renders raw EDS sections. Phase 25 returns a strict version-2 page envelope with
`optionalPlan` separate from the complete indexed rendering plan. No separate browser context
request, catalog upload, ALM call, frontend progress calculation or fallback layout is used.
The query expresses the learning request; the independently resolved context describes
the learner. The optional page history describes recent browser-observed
visits, not enrollment or completion. There is no speculative prefetch or generation on hover.

#### Tab-scoped page context

The local stores `exl-academy:page-context:v1` in sessionStorage.
Selecting a valid learner on the My Hub URL activates that learner in this tab;
visits before selection are not recorded. Each of the ten IDs has an isolated history
of at most five visits. Switching IDs changes the active partition; switching back restores
that partition. Reload or duplicate lifecycle events update the current visit rather than
adding another; revisiting after another supported page adds a new entry. The 90-day age
limit is a safety bound, not persistent history. Browser storage failures fall back to
memory for the current page lifecycle. `pageContext.clear()` in
`scripts/page-context.js`(scripts/page-context.js) clears all histories; there is
currently no privacy/settings UI control.

Your Learning (`/for-you`) activates learner scope but is never tracked, including
return navigation. Previously stored `/for-you` entries are removed from every learner
partition when session data is read, preserving other visits and their metadata.
Tracked local pages include `/learning-blocks`, `/course-outline-preview`, and the
`/course/{id}` and `/cohort/{id}` detail routes. Their context contains the exact path, page type, timestamp,
`browser-observed` provenance and, for the two previews, the matching known visible H1
when present. No preview content or learner activity is captured. Unknown routes are
not tracked. Query strings, fragments, raw HTML, form values, credentials, names,
participant lists and other page data are excluded. History is sent only to the
page endpoint after an explicit Generate or Retry action.

The example `/en/premium/cohort/:id`, course and program routes have no verified
implementation in this checkout and are **not** active adapters. A future adapter
requires the owning same-origin runtime and an approved, reusable page model or
intentional public selectors for its ID, title, description, objectives, topics and
program/course relationships. It must define bounds and provenance in both client and
server validators before activation; it must never infer membership from a visit or
make a duplicate ALM request. The current backend has no verified entity mapping for
these three page types, so it performs no catalog or cohort enrichment.
The backend needs its existing `GEMINI_API_KEY` and optional `GEMINI_MODEL`; no key is
put in browser code. Provider/model availability is not established by tests.

The new consumer is separate from the restricted custom- `renderPage`/`copySafeNode`.
It validates metadata, exactly one first mandatory Hero, the five-or-fewer
optional plan, complete final indexes, omissions and exact supported block names,
then inertly parses the response and reconstructs only approved
raw EDS structures. Phase 17 adds the eight learning-block names through deliberate
four-cell/named-fact/media/action validation, not unrestricted HTML. Original three-block
grammar remains unchanged. Extra classes/attributes/scripts and unsafe destinations
are rejected; optional approved internal images/actions follow the documented contract.
Repeated occurrences remain separate sections.

Before the remote header/footer starts, the opt-in integration now preloads all twelve
renderable local block JS/CSS assets, its control CSS and the shared learning stylesheet.
It retains actual module references. Phase 18 lets Gemini select any statically approved
name that the backend verifies as available for that learner; Spotlight and Recommendations
remain unavailable without approved providers. The existing eleven raw block grammars
remain compatible; the new Hero has its own strict H1/four-cell contract. See the
[Backend planner history](../exl-academy-backend/README.md#dynamic-gemini-block-personalization-phase-18-history).
`decorateMain` performs normal EDS registration; each real preloaded decorator runs
once, then `loadSection` finishes section readiness without reloading/redecorating a
block. This adapter avoids the path-based `loadBlock` on later selections because the
remote shell can mutate `window.hlx.codeBasePath`. Neither the framework nor global
code-base state nor any block/header/footer decorator is modified.

Old learner sections are cleared while loading. Obsolete browser requests are aborted
and stale results ignored. Error messages are safe and offer Retry; no partial decorated
page is displayed. Optional omissions are respected; the mandatory Hero is never
manufactured or omitted. A valid zero-card Hero retains its supplied greeting/message.
Discarded stages/results retain the adapter's optional module-cleanup behavior.
The static Hero needs no resize observer. The header/footer remain outside main content.

The valid optional Gemini plan controls which subset appears and in what order after
the mandatory Hero. When selected, the Cards block contains the learner's explicit
merged course/program enrollments,
including the unchanged baseline records. Columns preserves the existing state/count
meanings, separate from catalog totals of 300 courses and 30 programs.
New catalog presence, goals or program membership do not automatically enroll or recommend
items; Phase 15 enrollments are explicitly seeded. Empty-history/all-omitted behavior
remains supported by the standalone legacy renderer. Legacy `hero` keeps its original
profile-text grammar for compatible consumers but is excluded from this route's optional
plan. The mandatory Hero uses verified role/activity/explicit-award sources only.

`npm test` includes controller/API/cancellation and preloaded-asset sequencing checks.
Native-browser checks can use intercepted API responses and locally served EDS source
and CSS, without a running listener. These are not live-Gemini or
remote-shell visual acceptance. Shared EXL header/footer still require network access
in normal local use. A browser abort does not stop provider work already running on
the backend; existing bounded provider timeout/retry behavior remains unchanged.

### My Hub shell and responsive layout (Phase 24, scoped)

The following records Phase 24 history; Phase 25 below implements its deferred Hero.

The current opt-in shell has a desktop sidebar (200px, or 224px on wide displays).
Only Your Learning navigates, preserving the complete current URL; the other five
entries are readable static labels. Below 900px this sidebar is hidden; the
global authored navigation is unchanged. There is no custom Navigation band or drawer.
Normal My Hub does not load or mount this opt-in shell.

The new mandatory Hero Carousel remains deferred: its backend-owned payload and
one-plus-five composition require separate approval. The existing text-only `hero`
Is not that carousel. Every valid returned block occurrence and its source order
remain intact, within the unchanged six-instance limit.

The historical Phase 24 implementation and validation report, retained in the baseline
[Branch described in the Handover](docs/exl-academy-demo-handover.md#source-exl-academy-demo-handover),
records 190 passing frontend tests, all ten learners at nine native Chrome widths,
the passing drawer follow-up and actual outage/Retry evidence. It also retains the
failed capture results for six footer icons resolving to missing local paths; those
captures are not complete branded-shell acceptance. No Adobe shell replacement,
backend change or Phase 25 implementation is included.

### Backend-owned Hero and one-plus-five integration (Phase 25)

The page now renders one mandatory `personalized-hero-carousel` first, followed by
up to five Gemini-selected eligible block names in exactly their returned order.
Gemini never receives Hero cards/content or selects either Hero name on this route.
Version-1 combined pages fail closed; the standalone legacy block/planner contracts
and normal My Hub remain compatible.

The backend deterministically projects all qualifying STARTED courses, then validated
open-program summaries in source order; explicit awards are fallback only without
usable ongoing cards. Current learner counts are 3/3/1/1/3/3/1/1/3/1. There is no
arbitrary three-card truncation or fabricated action. All supplied cards now render
in a wrapping row of compact 280px cards (320px from 1600px), without stretching
to fill the dashboard. Cards shrink to fit narrow screens and grow naturally for
wrapped titles or expanded details; thumbnails match the reference's 50px size.
There are no Hero arrows, pagination, hidden pages or carousel event handlers.
Cards appear directly below the greeting without a "Your learning" subheading.
Zero/one-card states, exact progress and existing sidebar/URL behavior are preserved.
The block identifier remains `personalized-hero-carousel` for API compatibility;
only its presentation changed.

[See the Exact frontend contract](docs/exl-academy-demo-handover.md#source-exl-academy-personalized-hero-frontend-contract),
[Backend Hero implementation](../exl-academy-backend/actions/eds-block-orchestrator/learning-handlers.js)
[Handover](docs/exl-academy-demo-handover.md#source-exl-academy-demo-handover).
Current application native checks pass; official shell HTTP 403 and the historical
footer icon issue are separately retained. Captures are learning-surface evidence,
not complete branded-shell acceptance.

### Screenshot-inspired dashboard presentation

The local opt-in `/for-you?mockLearnerPage=1&learner=DEMO_USER_001` dashboard uses a
scoped automatic light/dark theme, a 224px sidebar at wide desktop sizes (200px on smaller
desktops), 32px desktop gutters and 48px section gaps. Utility panels can share a row;
primary learning sections span the dashboard. Shorter plans expand without filler
sections. DOM, reading and visual order remain the backend's order: the mandatory
hero and Suggested Cohorts followed by at most five optional occurrences. Normal My Hub, detail
pages and the authored laboratory do not receive the dashboard theme.

The following is the verified reference-to-contract mapping, not a fixed Gemini plan:

| Reference area | Existing block reused | Data boundary |
| --- | --- | --- |
| Learning Goal Hero | `personalized-hero-carousel` | Shows its supplied welcome and compact activity cards, not goal text. Native bars mirror exact course/program progress, not goal proficiency; award cards have no progress bar. |
| Your Plan Today | `continue-learning` | Source-backed STARTED course cards, not generated daily tasks or a time budget. |
| Your Priorities | `cards`, `columns`, or `recommended-learning`, when selected | Cards remain enrollment facts; Columns remain summary counts; recommendations remain trusted backend selections. None is relabeled as scheduled priorities. |
| Skills for Your Goal | `skills-development` | Only supplied assessment scores have meters. Declarations/interests stay unassessed. Native disclosures retain evidence, assessment dates and nonofficial-provenance notices. |
| Your Learning Path | `learning-path`, when available and selected | Explicit ordered program membership only. The step list is keyboard-focusable and scrolls internally on wider screens. |
| Your Target Cohort | No supported current dashboard source | Detail APIs do not supply a cohort-readiness dashboard contract; legacy ALM readiness blocks remain excluded. |
| Practice Next | No supported current dashboard source | No sandbox or practice-action URL is fabricated. |
| Achievement Unlocked | `achievements`, when available and selected | Only explicit awards; no newly inferred unlocks or official credentials. |

Registry inspection confirms eleven statically eligible names (including the legacy
`hero`), twelve renderable implementations including the mandatory Hero, and
per-request availability filtering. My Hub excludes both Hero names from optional
planning. For Developer without history, the available optional blocks are Cards,
columns, Learning Stats, Continue Learning, Skills Development, Explore Categories
and Achievements. Validated detail history can additionally enable Recommended
learning. Developer's Learning Path requires an explicit program selection; the
frontend does not invent one. Other learners can have a valid Learning Path.

The screenshots show seven optional areas, exceeding the five-optional-block budget
if represented independently. The implementation therefore matches the visual
language and adaptive panel arrangement, not unsupported content or a fixed layout
inventory. It never requests extra blocks or reorders the planner output. Navigation
retains the chosen **Your Learning** label and current URL. Unsupported sibling
destinations remain clearly identified static labels rather than decorative links.
sidebar greetings use the rendered backend Hero heading and reset during loading or
failed learner changes; no premium membership or learner name is displayed.
The Hero uses approved, locally downloaded reference artwork and native progress bars.
A shared image banner frames the greeting and compact cards, with small decorative
thumbnails, source titles and explicit states. Descriptions/metadata remain available
in native Learning details disclosures. A companion snapshot tile counts the displayed
STARTED, ENROLLED and award highlights only, not the learner's entire history. It does
not invent cohort-week completion, schedule-based "On track" claims or averaged progress.
Two additional compact cards now use the separately approved, explicitly
backend `mocks/learner-cohort-progress.mock.json`: cohort status/progress and weekly
completion. Each learner has an authored snapshot joined to an existing cohort and
its exact duration. Only weeks explicitly at 100% count as complete: Developer shows
1/7, not the reference site's unrelated 1/3. Status is never calendar-derived,
and overall progress is authored rather than averaged. These cards do not change
course/program activity, source-card counts or AI-selected sections.
The Hero's small **Your learning** eyebrow precedes the backend welcome H1;
profiles have job roles, not personal names. Layered artwork fades horizontally and
vertically into the automatic theme surface. Dashboard containers and generic Cards
columns shrink within available width without hiding page-level overflow. Consecutive
eligible medium/compact AI-selected sections share fluid wrapping rows, growing to
fill the final row rather than leaving an empty panel slot; isolated sections fill
the available width.
Default and wide sections retain their exact AI-selected positions and
separate these runs. Card and curriculum-step grids reflow using their own available
width rather than viewport-based column counts. Heights follow content, with no
fixed dashboard spans, stretched card heights, or fixed-width curriculum scroller.
DOM and keyboard order remain the backend's section order, including repeated blocks.

Section width tiers control which adjacent sections may share a row:

| Tier | Blocks | Layout |
| --- | --- | --- |
| Full | Hero, Suggested Cohorts, Recommended Learnings, Personalized Learning Paths | Always use the available section width; carousels are never squeezed into panel rows. |
| Wide | Continue Learning, Learning Path, Learning Spotlight, legacy Recommended Learning/hero | Own row; bounded cards or steps use the space within it. |
| Medium | Skills Development, Cards, Columns | Prefer 34rem of space before sharing a row. |
| Compact | Learning Stats, Achievements, Explore Categories | Prefer 22rem; can share with other panels when space permits. |

These are frontend sizing requirements, not AI priority or a new section order.
The map is maintained in `scripts/mock-learner-page.js`; wrappers expose
`data-layout-width`. Medium/compact panels wrap and grow, while full/wide sections
separate their runs. Collection cards use container-bounded preferred widths rather
than viewport-driven column counts, so the sidebar cannot force four tiny cards.
Course cards use generic learning photography and program/award cards use abstract
artwork. These are decorative, not catalog thumbnails,
learner portraits, recommendation evidence or awards. Supplied card media still takes
precedence. Card content remains specific to the selected learner's backend payload;
artwork does not change learner data or generate cards for an empty history.

Artwork was reused with the user's authorization from the reference site's public
[Unenrolled home fragment](https://experienceleague-dev.adobe.com/en/premium/page-fragments/home/home-unenrolled.plain.html)
[And Enrolled home fragment](https://experienceleague-dev.adobe.com/en/premium/page-fragments/home/home-enrolled.plain.html):

| Local asset | Reference source / media ID | Use |
| --- | --- | --- |
| `icons/premium-hero-banner.webp` | `140dda4bc92fac069955b2aa754dac9cd95467063` | Earlier public-fragment Hero artwork, optimized to 1440px. |
| `icons/premium-cohort-banner.png` | User-supplied Adobe cohort banner, downloaded from its original `cpcontents.adobe.com` asset URL with authorization. | Current decorative Hero background; original 330×258 palette PNG, approximately 27KB. |
| `icons/premium-learning-options.jpg` | `14f8661feae3c2385babb780aad6413bd82b7211d` | Generic course-card thumbnail, optimized to 640px JPEG. |
| `icons/premium-learning-path.webp` | `184023f820684b74f53dcffe57cde45abcf29d785` | Abstract program/award-card decoration. |

These are local assets, with no signed image URLs, session tokens or runtime reference-site
dependency. Suggested Cohorts keeps its independent carousel; only the Hero carousel was removed.
The cohort banner is the supplied original image, not a screenshot or a recreation.
Its small native resolution can look soft when enlarged; it is not artificially upscaled.

Sidebar icons are the original public SVGs downloaded directly from the reference
site's `/premium/icons/` URLs: `nav-home.svg`, `nav-my-learning.svg`,
`nav-my-acheivements.svg` (original filename), `nav-search.svg`, `instructor-view.svg`
And `premium-icon.svg`. They are stored locally under `icons/`, not redrawn or loaded
from the reference site at runtime. Monochrome assets use CSS masks to follow the
system theme; the decorative premium symbol retains its original gradient and does
not assert learner membership. Help Center has no icon, matching the supplied
reference markup. Existing navigation destinations remain unchanged.

The remote Adobe header/footer and authentication are unchanged and still depend
on their own network access and browser policies.

### Data-driven three-learner dashboard

#### Light and dark themes

The entire local Your Learning dashboard follows the system/browser's
`prefers-color-scheme` preference automatically, including changes while the page is
open. Light is the fallback when no dark preference is reported. The sidebar, Hero,
suggested Cohorts and learning sections all inherit the same CSS palette.

There is no custom Navigation/theme bar, manual toggle, theme storage access or
saved override. Previously saved choices are ignored. Theme changes never alter
learner IDs, history, activity or Gemini requests. Global authored header/footer and
other pages retain their existing styles.

#### Default blocks versus AI-selected blocks

The current page response is **schemaVersion 4**. `defaultPlan.blocks` is the
backend-owned mandatory inventory `["personalized-hero-carousel", "suggested-cohorts",
"recommended-learnings", "personalized-learning-paths"]`.
`optionalPlan.blocks` records up to five eligible AI-selected occurrences.
`layoutPlan.blocks` is the actual personalized display order: welcome Hero first,
then Gemini's interleaving of all three remaining defaults with optional sections.
Default content is mandatory, not a fixed sequence or prefix. The model may order
but never omit/duplicate defaults or select their individual items; the general
planner still cannot select defaults. Layout validation rejects missing defaults,
unknown/unavailable names, mismatched inventories, shifted indexes and over-budget
output rather than repairing it. The combined page remains at most nine sections.
Even with zero optional sections, AI orders the remaining mandatory sections.
The frontend renders that validated order directly, preserving DOM/focus order and
classifying default versus AI-selected sections by name rather than position.

AI-selected sections share the reference page's open section headings, 8px card
corners, restrained borders, pill actions and system-theme tokens. Continue Learning
and Spotlight use the approved local decorative learning photograph when no source
image exists; progress, titles, durations and links remain source-owned. Metrics use
compact tiles; skills use evidence rows; achievements reuse the original navigation
award icon; categories use the original search icon; curriculum paths retain their
ordered steps with the existing abstract artwork. No new ratings, actions or data
are introduced. These presentation styles are scoped to the learner page.
Continue Learning follows the reference's bounded, image-first cards with rounded
landscape artwork and open text below, rather than a bordered horizontal tile.
A lone card keeps the same compact width as a card in a collection, not a full-row
billboard; multiple cards wrap and cards shrink within narrower containers. Category
filters use supplied categories only; missing categories remain visible under All.
Delivery-format badges use supplied values, without fake ratings or bookmark actions.
Titles wrap without truncation; full source descriptions use native **Course details**
Disclosures rather than making the initial card taller. Progress and any supplied
resume actions stay outside the disclosure. Authored Continue Learning blocks share
the source-category filters and description disclosures; editing instrumentation is
preserved. Source images take precedence over decorative fallback photography.

Recommended Learnings uses the existing history ranking when available; otherwise
it ranks positive declared-interest matches from the existing catalog. Both approaches
exclude every enrolled/started/completed learning object and retain the existing
three-item recommendation limit without unrelated padding. Suggestions are never
enrollments. Personalized Learning Paths displays existing `learningProgram`
Enrollments in `ENROLLED` or `STARTED`, with exact recorded status/progress and source
duration. Completed programs are excluded; these are not newly authored custom paths.
Both carousels remain visible with explicit empty messages when no items qualify.
Only verified course-detail links are shown; programs have source-description
disclosures, not fabricated detail routes. Decorative images reuse the locally stored
reference assets. No ratings or bookmark controls are added, and progress and
membership are not invented.
The older `recommended-learning` alias remains supported by the general planner
but is excluded from My Hub's optional inventory to avoid duplicate recommendations.

Suggested Cohorts is a native horizontal carousel populated from upcoming and
in-progress records in the existing validated cohort catalog, in
order. The current ten-record catalog yields eight suggestions; its two completed
cohorts are excluded before rendering and filtering. Every learner gets
the same catalog suggestions; they are not personalized recommendations or evidence
of enrollment. Cards retain source title, summary, category, duration and cohort
status and link to `/cohort/{id}`. In-progress cohorts keep their source status;
no blanket "Starting soon", ratings, bookmark controls, signed images or
unsupported actions are copied from production HTML. No eligible cohorts renders an
explicit empty state; unavailable/invalid source data fails the page request explicitly.

Both backend and frontend maintain a named `DEFAULT_BLOCKS` list. Rendered section
wrappers expose `data-composition="default"` or `"ai-selected"` for layout and
inspection without changing EDS block data. The cohort section spans the dashboard;
its keyboard-focusable native scroller and circular arrow controls retain source order,
respect reduced motion and clean up their observers/listeners on disposal. The themed
reference-style layout uses pill category filters derived only from source records,
compact bordered tiles, the original learning navigation icon, source status badges,
linked titles and duration/category metadata. Icons are decorative rather than
fabricated cohort thumbnails. Cards shrink to their container and retain readable
widths when only one suggestion remains. Filters preserve source order and reset
scrolling; **All** restores all eligible cohorts, never completed ones. Source summaries
are visible and remain accessible link descriptions. No artwork,
ratings, newness, product taxonomy or bookmark behavior is inferred from the reference.
Restart the local backend after updating this versioned contract; an old version-2
response is intentionally rejected by the current frontend.

The original Developer, Business and Manager profiles remain part of the ten-profile
set. Select a learner using the `learner` URL parameter; the dashboard
does not display a learner-switch menu. Existing request cancellation,
staging disposal, greeting reset and tab-scoped learner history remain in effect.
The dashboard explicitly labels its data as bounded snapshots, not live ALM records.

| Current merged context | Developer (`DEMO_USER_001`) | Business (`DEMO_USER_002`) | Manager (`DEMO_USER_003`) |
| --- | --- | --- | --- |
| Courses: enrolled / started / completed | 2 / 2 / 4 | 1 / 2 / 5 | 6 / 0 / 2 |
| Programs | Two; path selection remains ambiguous | Marketo lifecycle program, 77.5% | Workfront collaboration program, enrolled at 0% |
| Started course progress | Content Fragments 40%; React 45% | Campaign review 65%; Excel formulas 30% | None |
| Recorded practice score (not official proficiency) | React components 78/100 | Marketing segmentation 84/100 | Management foundations 88/100 |
| Explicit awards / certificates | 1 / 0 | 0 / 0 | 1 / 0 |
| Distinct optional availability | Continue Learning and Achievements; no unselected path | Continue Learning and Learning Path; no Achievements | Learning Path and Achievements; no Continue Learning |

These are the **current merged** baseline profiles and activity records. In particular,
business is no longer an empty-history learner in this merged context. The baseline
alone still represents its original empty-history test case. Recorded past
learning sessions are not upcoming VILT schedules, and internal completion records
are not certifications. No new capability or activity is added here.

All three also offer Cards, Columns, Learning Stats, Skills Development and Explore
categories. Recommended Learning is available only when the existing trusted
history-interest provider produces eligible catalog recommendations; empty history
does not manufacture recommendations. Spotlight still lacks an approved feature source.

The shared pipeline remains context → backend availability → registry descriptors and
bounded signals → one Gemini block-plan call → plan validation → backend population
→ EDS rendering. The two backend-owned defaults precede at most five optional
blocks. The query stays separate from profile/activity and validated history.
Gemini chooses block names/order, never course records or progress. History remains
an interest signal, not enrollment, completion, skills or membership.

Section widths now follow their rendered block type rather than their ordinal position:
Hero, Suggested Cohorts, Learning Path, Continue Learning, Recommended Learning,
cards, Columns and Spotlight span the dashboard. Skills, Stats, Achievements and
categories use two-column space from 760px, with Stats, Achievements and Categories eligible for
three-column space from 1400px. Below 760px every section is stacked. No CSS reordering
or dense grid packing changes the backend plan's reading order. Width rules never use
learner IDs or roles and do not influence planner prompts or source availability.

The signed-in Premium home desktop reference informed the shared dashboard skin:
Neutral light/dark surfaces, blue pill actions, a slim active sidebar indicator with
original outline icons, larger sentence-case section headings, open learning-card rows,
and rounded outlined utility panels. The welcome heading leads the Hero, with learning
content grouped in a source-backed summary card. Shared `.learning-block` rules and
dashboard color/type/spacing tokens apply to newly rendered learning sections too;
the cohort block uses the same tokens rather than defining a separate theme.
The design adaptation does not copy authenticated learner content or protected images,
add unsupported discussion/resources/sandbox widgets, invent weekly schedules, change
planner order, or restyle the global authored header/footer.

The focused transport-double regression composes all three real contexts,
checks their distinct availability, verifies trusted history projection and catalog
recommendations, and preserves each learner's underlying activity. Its deterministic
test response is not evidence of live Gemini preferences; the separate history
experiment is still required for causal claims about model behavior.

### New learning block authoring laboratory (Phase 16)

With the same AEM CLI draft command above, open
`http://localhost:3000/learning-blocks`. This isolated authored page exercises eight
real EDS decorators: Learning Spotlight, Learning Stats, Continue Learning,
recommended Learning, Learning Path, Skills Development, Explore Categories and
achievements. It needs no backend, ALM credentials or Gemini key.

The page visibly identifies its bounded snapshots as contract examples.
They come from different existing learners, not one personalized learner page.
Feature/recommendation choices are test selections only. Preview-fragment actions
are not real course/resume/category URLs. No course, activity, image or credential is
added to the backend. Null metrics stay unavailable, and unassessed skills have no score.
Current completion records have no certificate download button.

[See the Exact authoring rows, field order, null/status rules and Phase 17 handoff](docs/exl-academy-demo-handover.md#source-exl-academy-new-block-frontend-contracts).
Add each block through its container definition and dedicated item model; the shared
intro model supplies an H2 and optional supporting text. Run `npm run build:json`
After model changes and `npm test` / `npm run lint` for validation.

Only pages explicitly containing a new authored block prepare its local inventory.
They reuse the Phase 10 retained-decorator asset factory before the remote shell,
with shared scoped styles and no duplicate path-based load. The framework, existing
block decorators, shell and normal My Hub remain unchanged. The Phase 17 API parser
extension is separate from this authored laboratory and does not change its DOM model.
Phase 17 completed backend rendering before planner eligibility. Phase 18 now adds
backend-filtered dynamic planning without modifying these blocks or their DOM contracts.

### Backend-rendered learning contracts (Phase 17)

[See the Backend integration history](../exl-academy-backend/README.md#backend-integration-for-new-learning-blocks-phase-17-history).
The new blocks use the same detached validation/decoration/atomic insertion lifecycle.
The shared local-asset factory has an API-independent module, preserving retained
references and existing exports without introducing a second loading strategy.

Normal flagged page API requests now use the Phase 18 per-learner available-name policy.
No browser query/body may supply a rendering plan. Feature/recommendation examples require
explicit server-side sources in controlled tests; those inputs do not make these blocks
available to Gemini. Non-ready candidates are filtered before planning; controlled
render-only omissions retain their original indexes/reasons.
No new catalog/activity data, metrics, routes, image URLs or certificate downloads are created.
See the linked personalization guide for static approval, dynamic availability and current
source limitations. Normal My Hub without the flag is unaffected.

### Visual composition (Phase 19)

The historical visual composition guide, listed under
[Historical sources](docs/exl-academy-demo-handover.md#historical-sources), documents the
scoped premium learning presentation: one source-ordered section column, responsive
card grids, 1200px usable width, 16/24/32px gutters, consistent typography/surfaces and
accessible feedback. Text-only Hero has no image-sized blank area; one/two-item grids
do not reserve unused tracks. The eight block styles share the same visual family.

These are CSS-only refinements. Gemini order, selection/data rules, DOM contracts,
the existing parser/controller, retained local assets and normal My Hub are unchanged.
No feature/recommendation source, media, destination or metric was added. Native
chrome acceptance covered all ten learners, nine representative CSS viewport widths,
actual response/DOM order, local assets, feedback and separately identified authored
block captures. Physical-device or manual screen-reader acceptance is not implied.

### Continue Learning presentations

The existing Continue Learning block defaults to `progress-grid`. Its internal
`resume-list`, `featured-progress`, `resume-hero` and `scrolling-row`
presentations can be exercised with the
synthetic fixture at `/test/fixtures/continue-learning-presentations.html`.
The resume list visually leads with the first visible course and updates that
emphasis when filters change; it does not change the selected course order.
The resume list and format shelves use decorative placeholders when no image
is supplied; they do not create image records or destinations.
The fixture's explicit presentation input is not a production learner or URL
selection mechanism.

### Recommended Learning presentations

The singular Recommended Learning block defaults to `discovery-grid`. Its
`featured-discovery`, `format-shelves` and `compact-list` presentations are
available to the synthetic fixture at
`/test/fixtures/recommended-learning-presentations.html`; the fixture input
does not enable production presentation selection. Format shelves preserve
the selected sequence as consecutive runs, including unavailable formats.

### Learning Path presentations

The Learning Path block defaults to `guided-timeline`. The internal
`compact-stepper` presentation is available to the synthetic fixture at
`/test/fixtures/learning-path-presentations.html`. This fixture input does not
enable production presentation selection. A milestone roadmap remains
unavailable because trusted milestone grouping is not supplied.

The local Complete-guide clients negotiate these block-specific
presentations with the backend. Recommended Learnings also supports mixed,
featured, role-framed and single-item shelves; Personalized Learning Paths
supports status groups, a started-path hero, a list, a single enrolled path
and title-led tiles. These collection examples can be inspected at
`/test/fixtures/collection-presentations.html`.
Validated keys are bound to each parsed block
node; invalid or missing keys retain the block's default without changing its
selected records. Suggested Cohorts retains its separate presentation contract.
Comparison tables remain unavailable without the required trusted evidence,
and paths have no invented program URLs or completed activity.

### Normal My Hub remains closed

This enhances the four existing `pl-*` blocks, not the whole My Hub page. The frontend
currently receives no backend content: the public Runtime endpoint is intentionally disabled
with HTTP 503 pending an approved browser-safe access-control method. The frontend no longer
reads learner data, acquires caller tokens, or calls the backend. Until access control and the
frontend/backend content contract are agreed, all four personalized blocks remain hidden; the
rest of My Hub continues to render.

Run the local draft with the existing AEM CLI:

```sh
aem up --no-open --no-stop-other --html-folder drafts --html-mount /
```

Open `http://localhost:3000/my-hub`. It uses the closed safe layout and makes no backend or
requests. The browser never receives an ALM token. The current backend action does not
provide content to the frontend.
The shared EXL header/footer load remotely and need network access independently of the hub.

```sh
npm test
npm run lint
```

The dependency-free Node tests verify the closed layout, no /network requests, and
safe hiding of unavailable personalized blocks. Backend tests exercise deterministic ranking
and normalization with values only. There is no background polling or refresh UI.

When the backend becomes available, personalized responses must use `cache: 'no-store'`.
Content failures hide only the affected block. The separate backend prototype reads a manually
supplied ALM access token from its server environment and exposes a loopback-only
current-learner API. It is not connected to My Hub. Everyone using that prototype acts as the
token's learner; it is not multi-user authentication. Goal changes remain deferred: no
approved goal input/persistence source exists in this project.

## cohort and course detail pages

Ten cohort pages (`/cohort/168935`-`/cohort/168944`) and ten course pages
(`/course/270001`-`/course/270010`) are rendered from two reusable templates, the
`cohort-detail` and `course-detail` blocks (shared styles in `styles/detail-pages.css`).
There are no per-page HTML files. All content comes from the backend
(`GET /api/mock/cohorts/:id` and `GET /api/mock/courses/:id`); the frontend holds no copy.
`drafts/cohort.plain.html` and `drafts/course.plain.html` show the single-block authoring shell.

On localhost, when a `/cohort/<id>` or `/course/<id>` path has no authored page, the local
404 shell is replaced by one template block (`mountDetailRoute` in `scripts/detail-pages.js`).
Known limitation: the HTTP status stays 404 on Edge Delivery Services, so this is a local
mechanism, not a production routing solution. Unknown IDs show a not-found state.

### Backend API origin

All frontend requests (My Hub generation, cohort details, course details) resolve their origin
through `scripts/api-config.js`. On `localhost`/`127.0.0.1` it stays `http://127.0.0.1:9081`.
On any other host the origin must be configured with page metadata
(`exl-api-origin`, rendered as `<meta name="exl-api-origin" content="https://...">`). The value
must be a bare `https` origin: no credentials, path, query, fragment or loopback host.
Anything else, or no value, makes the request fail with a clear message and sends nothing; there
is no default hostname and no credential is held in frontend code. No production backend is
deployed or named in this repository. The backend must additionally allow the site origin in
its CORS allow-list (currently only `http://localhost:3000` and `http://127.0.0.1:3000`).

### Production routing for `/cohort/{id}` and `/course/{id}` (assessment, not implemented)

The localhost 404-shell fallback cannot be a deployed route. Documented options (aem.live
developer docs, checked 2026-12-09):

- **JSON2HTML overlay** (preferred for the public URLs): a path-prefix config entry with a
`regex` ID extractor, an `endpoint` using `{{id}}`, and one Mustache template per entity
renders each ID as a real page. It needs the config service (overlays are not supported with
`fstab.yaml`, which this project uses), a publicly reachable HTTPS endpoint (the worker cannot
reach `127.0.0.1`), an admin token to POST the config, and a preview/publish per ID. Unknown
iDs are not generated and fall through to the normal 404.
- **BYOM overlay**: same configuration-service requirement plus a service that returns EDS markup.
It is more work than JSON2HTML for this data and is not recommended.
- **Authored page with `?id=`**(comparison only): works anywhere with HTTP 200, but changes the
public URL format.
- **Folder mapping** is not used: the docs mark it cautionary and it serves HTTP 200 for an
unbounded URL space. `paths.json` is not a wildcard route-to-template mechanism.

None of these has been configured or validated against a deployed environment.

Visits feed the existing `sessionStorage` page-context tracker (same key, `schemaVersion: 1`,
five visits per learner, only after a learner is selected). A detail visit is stored
as `detailsStatus: 'unavailable'`, upgraded in place to `'available'` with the verified title
once the backend returns it, and discarded when the ID is unknown. A visit is an interest
signal only; it never implies enrollment, completion or progress.
