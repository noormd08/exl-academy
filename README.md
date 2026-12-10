# Your Project's Title...
Your project's description...

## Environments
- Preview: https://main--exl-academy--noormd08.aem.page/
- Live: https://main--exl-academy--noormd08.aem.live/

## Documentation

Before using the aem-boilerplate, we recommend you to go through the documentation on [www.aem.live](https://www.aem.live/docs/), more specifically:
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

### Local For You demo

Start the backend's `npm run start:mock-for-you` with its server-only Gemini API key,
then run the local draft as described below. Open
`http://localhost:3000/my-hub?mockForYou=1`. This local-only opt-in replaces My Hub
with a generated page. Select a fictional persona using the `persona`
URL parameter; omitting it defaults to `developer`:

- `?mockForYou=1&persona=developer`
- `?mockForYou=1&persona=business`
- `?mockForYou=1&persona=manager`

An unrecognized persona produces an error instead of loading another persona. Cards show
learning items from a locally imported ALM catalog JSON, but are not course links and do not show learner
progress. The backend matches the catalog locally; only a fixed generic-copy request is
sent to Gemini, not the catalog or interest selection. The demo has no search field.
No ALM calls or RAG are used.
The backend returns a single
JSON array of section, suggestion, debug and completion events. Each section includes
server-supplied HTML populated with data; the UI validates and decorates it. Suggestions
can be inspected in the network response but are not shown on the page.

Without the flag, or on a non-local hostname, the existing closed My Hub behavior
is unchanged. The mock API is unauthenticated and is not suitable for public hosting.

### Local synthetic EDS page (Phase 10)

This is a separate opt-in from the custom For You demo. Start the existing backend
with its server-only Gemini configuration, synthetic learner fixtures and the versioned
`mocks/for-you-catalog.v2.mock.json` expanded catalog:

```sh
# In exl-academy-backend:
npm run start:mock-for-you
# In this frontend repository, using the existing AEM CLI:
aem up --no-open --no-stop-other --html-folder drafts --html-mount /
```

Open `http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_001`.
Phase 22 removes the visible learner selector. Manually enter the learner parameter
and navigate or reload, the page generates automatically; no profile is selected automatically.
Page loading alone never starts a Gemini generation request. The ten fictional profiles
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
replaced with the illustrative Phase 13 table. Their simulated skills remain AEM,
Marketo and Workfront respectively. New profiles omit optional skills: interests are
not skill assessments. The original baseline still contains Developer's three activity
records and Manager's one completed Workfront course. The Phase 13 roster expansion
itself added no activity; Business and the seven new learners were empty at that phase.
Phase 14 separately adds
catalog-only fictional content: the learner experience now has 300 courses and 30
programs, while profiles and all four baseline activity records remain unchanged. See the
[catalog schema, preservation and regeneration guide](../exl-academy-backend/README.md#expanded-mock-catalog-phase-14).

Phase 15 now combines a separate `mocks/learner-activity.v2.mock.json` supplement:
all ten default learners have explicit fictional activity, with different histories.
Developer has eight course/two program snapshots; New Joiner has two courses, no
program enrollment and 15 recorded session minutes. The original four records are
not duplicated or rewritten. Goals, skill evidence/assessments, session time and explicit
awards are available in backend context. Phases 17-18 connected all eleven supported
block names to this pipeline, subject to the backend's source-availability gates.
See the [activity schema and evidence guide](../exl-academy-backend/README.md#rich-synthetic-learner-activity-phase-15).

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

See the [demo runbook](docs/exl-academy-demo-handover.md#source-exl-academy-mock-poc-demo-runbook)
for all ten learner URLs. The earlier block audit is listed under
[historical sources](docs/exl-academy-demo-handover.md#historical-sources).

Do not combine demo flags: the existing `mockForYou=1` flow retains precedence. Without
the new flag, or on a nonlocal hostname, normal My Hub behavior is unchanged.
These fictional IDs and the URL parameter are only demo profile selectors, **not
authentication, authorization, signed-in identity or real learner records**.

The browser sends the learner ID in the path to
`POST http://127.0.0.1:9081/api/mock/learners/{learnerId}/page` with the JSON body
`{"query":"Recommend relevant learning content and next steps for this learner based on the available learning context.","pageContextHistory":{"schemaVersion":1,"pages":[]}}`,
using no-store and request cancellation. It sends no synthetic learner records. The backend builds
context, calls the Gemini block planner, prepares
the backend-owned mandatory Hero plus at most five optional names, populates JSON
and renders raw EDS sections. Phase 25 returns a strict version-2 page envelope with
`optionalPlan` separate from the complete indexed rendering plan. No separate browser context
request, catalog upload, ALM call, frontend progress calculation or fallback layout is used.
The query expresses the learning request; the independently resolved context describes
the synthetic learner. The optional page history describes recent browser-observed
visits, not enrollment or completion. There is no speculative prefetch or generation on hover.

#### Tab-scoped page context

The local synthetic demo stores `exl-academy:page-context:v1` in sessionStorage.
Selecting a valid learner on the synthetic My Hub URL activates that learner in this tab;
visits before selection are not recorded. Each of the ten demo IDs has an isolated history
of at most five visits. Switching IDs changes the active partition; switching back restores
that partition. Reload or duplicate lifecycle events update the current visit rather than
adding another; revisiting after another supported page adds a new entry. The 90-day age
limit is a safety bound, not persistent history. Browser storage failures fall back to
memory for the current page lifecycle. `pageContext.clear()` in
[`scripts/page-context.js`](scripts/page-context.js) clears all demo histories; there is
currently no privacy/settings UI control.

Only these verified local pages are tracked: `/for-you`, `/learning-blocks`, and
`/course-outline-preview`. Their context contains the exact path, page type, timestamp,
`browser-observed` provenance and, for the two previews, the matching known visible H1
when present. No preview content or learner activity is captured. Unknown routes are
not tracked. Query strings, fragments, raw HTML, form values, credentials, names,
participant lists and other page data are excluded. History is sent only to the
synthetic page endpoint after an explicit Generate or Retry action.

The example `/en/premium/cohort/:id`, course and program routes have no verified
implementation in this checkout and are **not** active adapters. A future adapter
requires the owning same-origin runtime and an approved, reusable page model or
intentional public selectors for its ID, title, description, objectives, topics and
program/course relationships. It must define bounds and provenance in both client and
server validators before activation; it must never infer membership from a visit or
make a duplicate ALM request. The current backend has no verified entity mapping for
these three page types, so it performs no catalog or cohort enrichment.
The backend needs its existing `GEMINI_API_KEY` and optional `GEMINI_MODEL`; no key is
put in browser code. Provider/model availability is not established by mocked tests.

The new consumer is separate from the restricted custom-demo `renderPage`/`copySafeNode`.
It validates synthetic metadata, exactly one first mandatory Hero, the five-or-fewer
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
[personalization guide](../exl-academy-backend/docs/exl-academy-backend-guide.md#source-exl-academy-gemini-personalization).
`decorateMain` performs normal EDS registration; each real preloaded decorator runs
once, then `loadSection` finishes section readiness without reloading/redecorating a
block. This adapter avoids the path-based `loadBlock` on later selections because the
remote shell can mutate `window.hlx.codeBasePath`. Neither the framework nor global
code-base state nor any block/header/footer decorator is modified.

Old learner sections are cleared while loading. Obsolete browser requests are aborted
and stale results ignored. Error messages are safe and offer Retry; no partial decorated
page is displayed. Optional omissions are respected; the mandatory Hero is never
manufactured or omitted. A valid zero-card Hero retains its supplied greeting/message.
Discarded stages/results tear down the Hero resize observer through retained module
references. The header/footer remain outside main content.

The valid optional Gemini plan controls which subset appears and in what order after
the mandatory Hero. When selected,
Cards contains the selected learner's explicit merged course/program enrollments,
including the unchanged baseline records. Columns preserves the existing state/count
meanings, separate from catalog totals of 300 courses and 30 programs.
New catalog presence, goals or program membership do not automatically enroll or recommend
items; Phase 15 enrollments are explicitly seeded. Empty-history/all-omitted behavior
remains supported by the standalone legacy renderer. Legacy `hero` keeps its original
profile-text grammar for compatible consumers but is excluded from this route's optional
plan. The new mandatory carousel uses verified role/activity/explicit-award sources only.

`npm test` includes controller/API/cancellation and preloaded-asset sequencing checks.
Native-browser checks can use intercepted API and remote-shell fixtures with actual
local EDS source and CSS, without a running listener. These are not live-Gemini or
remote-shell visual acceptance. Shared EXL header/footer still require network access
in normal local use. A browser abort does not stop provider work already running on
the backend; existing bounded provider timeout/retry behavior remains unchanged.

### My Hub shell and responsive layout (Phase 24, scoped)

The following records Phase 24 history; Phase 25 below implements its deferred Hero.

The approved `shell-layout-only` implementation adds a 224px desktop sidebar and,
below 900px, a Navigation band with an accessible native modal drawer. Only My Hub
navigates, preserving the complete current URL; the other five entries are readable
static labels. Normal My Hub does not load or mount this opt-in shell.

The new mandatory Hero Carousel remains deferred: its backend-owned payload and
one-plus-five composition require separate approval. The existing text-only `hero`
is not that carousel. Every valid returned block occurrence and its source order
remain intact, within the unchanged six-instance limit.

The historical Phase 24 implementation and validation report, retained in the baseline
branch described in the [demo handover](docs/exl-academy-demo-handover.md#source-exl-academy-demo-handover),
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
arbitrary three-card truncation or fabricated image/action. The carousel has manual
group navigation, actual page indicators, stable focus, zero/one-card states, exact
progress and no autoplay. The existing Phase 24 sidebar/URL behavior is unchanged.

See the [exact frontend contract](docs/exl-academy-demo-handover.md#source-exl-academy-personalized-hero-frontend-contract),
[backend contract](../exl-academy-backend/docs/exl-academy-backend-guide.md#source-exl-academy-personalized-hero-contract)
and [demo handover](docs/exl-academy-demo-handover.md#source-exl-academy-demo-handover).
Current application native checks pass; official shell HTTP403 and the historical
footer icon issue are separately retained. Captures are learning-surface evidence,
not complete branded-shell acceptance.

### New learning block authoring laboratory (Phase 16)

With the same AEM CLI draft command above, open
`http://localhost:3000/learning-blocks`. This isolated authored page exercises eight
real EDS decorators: Learning Spotlight, Learning Stats, Continue Learning,
Recommended Learning, Learning Path, Skills Development, Explore Categories and
Achievements. It needs no backend, ALM credentials or Gemini key.

The page visibly identifies its bounded snapshots as fictional contract fixtures.
They come from different existing demo learners, not one personalized learner page.
Feature/recommendation choices are test selections only. Preview-fragment actions
are not real course/resume/category URLs. No course, activity, image or credential is
added to the backend. Null metrics stay unavailable, and unassessed skills have no score.
Current synthetic completion records have no certificate download button.

See the [exact authoring rows, field order, null/status rules and Phase 17 handoff](docs/exl-academy-demo-handover.md#source-exl-academy-new-block-frontend-contracts).
Add each block through its container definition and dedicated item model; the shared
intro model supplies an H2 and optional supporting text. Run `npm run build:json`
after model changes and `npm test` / `npm run lint` for validation.

Only pages explicitly containing a new authored block prepare its local inventory.
They reuse the Phase 10 retained-decorator asset factory before the remote shell,
with shared scoped styles and no duplicate path-based load. The framework, existing
block decorators, shell and normal My Hub remain unchanged. The Phase 17 API parser
extension is separate from this authored laboratory and does not change its DOM model.
Phase 17 completed backend rendering before planner eligibility. Phase 18 now adds
backend-filtered dynamic planning without modifying these blocks or their DOM contracts.

### Backend-rendered learning contracts (Phase 17)

See the [backend integration and source-availability guide](../exl-academy-backend/docs/exl-academy-backend-guide.md#source-exl-academy-backend-block-integration).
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
[historical sources](docs/exl-academy-demo-handover.md#historical-sources), documents the
scoped premium learning presentation: one source-ordered section column, responsive
card grids, 1200px usable width, 16/24/32px gutters, consistent typography/surfaces and
accessible feedback. Text-only Hero has no image-sized blank area; one/two-item grids
do not reserve unused tracks. The eight block styles share the same visual family.

These are CSS-only refinements. Gemini order, selection/data rules, DOM contracts,
the existing parser/controller, retained local assets and normal My Hub are unchanged.
No feature/recommendation source, media, destination or metric is invented. Native
Chrome acceptance covered all ten learners, nine representative CSS viewport widths,
actual response/DOM order, local assets, feedback and separately identified authored
block captures. Physical-device or manual screen-reader acceptance is not implied.

### Normal My Hub remains closed

This enhances the four existing `pl-*` blocks, not the whole My Hub page. The frontend
currently receives no backend content: the public Runtime endpoint is intentionally disabled
with HTTP 503 pending an approved browser-safe access-control method. The frontend no longer
reads mock fixtures, acquires caller tokens, or calls the backend. Until access control and the
frontend/backend content contract are agreed, all four personalized blocks remain hidden; the
rest of My Hub continues to render.

Run the local draft with the existing AEM CLI:

```sh
aem up --no-open --no-stop-other --html-folder drafts --html-mount /
```

Open `http://localhost:3000/my-hub`. It uses the closed safe layout and makes no backend or
fixture requests. The browser never receives an ALM token. The current backend action does not
provide content to the frontend.
The shared EXL header/footer load remotely and need network access independently of the hub.

```sh
npm test
npm run lint
```

The dependency-free Node tests verify the closed layout, no fixture/network requests, and
safe hiding of unavailable personalized blocks. Backend tests exercise deterministic ranking
and normalization with synthetic values only. There is no background polling or refresh UI.

When the backend becomes available, personalized responses must use `cache: 'no-store'`.
Content failures hide only the affected block. The separate backend prototype reads a manually
supplied ALM access token from its server environment and exposes a loopback-only
current-learner API. It is not connected to My Hub. Everyone using that prototype acts as the
token's learner; it is not multi-user authentication. Goal changes remain deferred: no
approved goal input/persistence source exists in this project.

## Synthetic cohort and course detail pages

Ten cohort pages (`/cohort/168935`-`/cohort/168944`) and ten course pages
(`/course/270001`-`/course/270010`) are rendered from two reusable templates, the
`cohort-detail` and `course-detail` blocks (shared styles in `styles/detail-pages.css`).
There are no per-page HTML files. All content is synthetic and comes from the backend
(`GET /api/mock/cohorts/:id` and `GET /api/mock/courses/:id`); the frontend holds no copy.
`drafts/cohort.plain.html` and `drafts/course.plain.html` show the single-block authoring shell.

On localhost, when a `/cohort/<id>` or `/course/<id>` path has no authored page, the local
404 shell is replaced by one template block (`mountDetailRoute` in `scripts/detail-pages.js`).
Known limitation: the HTTP status stays 404 on Edge Delivery Services, so this is a local
demo mechanism, not a production routing solution. Unknown IDs show a not-found state.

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
  IDs are not generated and fall through to the normal 404.
- **BYOM overlay**: same configuration-service requirement plus a service that returns EDS markup.
  It is more work than JSON2HTML for this data and is not recommended.
- **Authored page with `?id=`** (comparison only): works anywhere with HTTP 200, but changes the
  public URL format.
- **Folder mapping** is not used: the docs mark it cautionary and it serves HTTP 200 for an
  unbounded URL space. `paths.json` is not a wildcard route-to-template mechanism.

None of these has been configured or validated against a deployed environment.

Visits feed the existing `sessionStorage` page-context tracker (same key, `schemaVersion: 1`,
five visits per learner, only after a synthetic learner is selected). A detail visit is stored
as `detailsStatus: 'unavailable'`, upgraded in place to `'available'` with the verified title
once the backend returns it, and discarded when the ID is unknown. A visit is an interest
signal only; it never implies enrollment, completion or progress.
