# Phase 24 - My Hub shell and responsive layout

Status: **partial against the original Phase 24 request; the explicitly approved
shell/layout-only application scope is implemented and verified.**
The mandatory new Hero Carousel is deferred. Full branded-shell screenshot
acceptance remains limited by failed footer icon resources. Neither limitation is
hidden behind replacement content or an all-green validation claim.

## A. Git status

| Item | Result |
|---|---|
| Frontend branch | `demo/clean-baseline-2026-12-04` |
| Initial frontend commit | `986594a7742eda6a6febbf5ed8c58fced200edb9` |
| Frontend feature commit | The commit adding this report; resolve with `git log -1 --format=%H -- docs/exl-academy-my-hub-phase24-implementation.md`. Its immutable hash and final working-tree status are supplied in the handoff. |
| Backend branch | `demo/clean-baseline-2026-12-04` |
| Backend commit, unchanged | `19cd377267af021093f082e89845f89fcab5a140` |
| Recovery branches | Both existing `backup/pre-cleanup-2026-12-04` references preserved |
| Push/deploy | Neither performed |

Only these seven frontend files belong to this implementation:

| File | Change and purpose |
|---|---|
| [Owned shell module](../scripts/mock-my-hub-shell.js) | New semantic navigation, modal lifecycle/focus, exact-URL self-link and shell-local measured header offset. |
| [Existing page controller](../scripts/mock-learner-page.js) | Import the owned shell and place the existing controls/results inside it; request, validation and decoration lifecycle remain intact. |
| [Existing opt-in page stylesheet](../styles/mock-learner-page.css) | Scoped sidebar/drawer, available-width-aware grids, responsive spacing and source-adjacent pairing. |
| [Owned shell tests](../test/mock-my-hub-shell.test.mjs) | Seven new focused navigation/focus/URL/header tests. |
| [Existing page tests](../test/mock-learner-page.test.mjs) | Preserve existing assertions using controls/results helpers; add two isolation/order-budget cases. |
| [README](../README.md) | Explain the approved scope and link this report. |
| This report | Architecture, measured evidence, preservation, failures and next-phase boundary. |

No source or test file was deleted. No package/dependency, EDS model, generated
aggregate, backend file, fixture, catalog, secret, environment file or raw native
capture belongs in the feature commit. Precommit comparison covers all 151
original frontend tracked files and all 95 backend tracked files. The final
handoff checks the committed allowlist and both working trees again.

## B. Sidebar implementation

- At 900px and above, a **224px** owned sidebar occupies its own grid track.
  Its background stretches with the page; its inner navigation sticks below the
  actual header height, measured through a shell-local CSS property and
  `ResizeObserver` (window-resize fallback).
- Below 900px, it becomes a **48px minimum Navigation band**. Its button opens a
  native `dialog.showModal()` drawer, capped at **280px**, with a visible Close
  button and native backdrop. No remote header markup is replaced.
- My Hub is the only destination and has `aria-current="page"`. Its link retains
  the complete current URL, including learner ID, duplicate/unrelated parameters
  and hash; activation refreshes the link from the current location.
- My Learning, My Achievements, Premium Search, Instructor View and Help Center
  are plain, readable, non-focusable text. No false routes or disabled-looking
  interactive controls were invented.
- The opener has `aria-controls`, `aria-haspopup="dialog"` and synchronized
  `aria-expanded`. The dialog has a unique accessible title ID. Opening focuses
  Close; Tab/Shift+Tab wrap at the two meaningful controls. Escape closes only
  this dialog. The native close event restores Navigation focus, or the visible
  desktop My Hub link after a wide resize.
- Controls/links have at least 44px targets and a 3px visible focus outline.
  Forced-color rules retain visible boundaries/focus. No animation was added.
- The existing local-only opt-in gate is unchanged. Normal/flagless My Hub does
  not mount this shell or request its new module/styles/synthetic API.

## C. Hero Carousel

The [Phase 23 specification](exl-academy-my-hub-redesign-spec.md),
[wireframes](exl-academy-my-hub-wireframes.md) and
[roadmap](exl-academy-my-hub-block-roadmap.md) remain the future design authority.
They require a distinct backend-owned `personalized-hero-carousel` EDS instance,
first in the page and consuming one of six content slots.

The current backend cannot supply that block/payload or reserve its mandatory
slot without changes forbidden in Phase 24. This was raised before implementation.
The user explicitly selected **`shell-layout-only`**: defer both Hero presentation
and integration, rather than inventing a frontend banner or a new API contract.

| Requested Hero property | Actual Phase 24 outcome |
|---|---|
| Component architecture | Deferred new EDS block; not an owned-shell banner. |
| Data source | No new payload, context fetch, browser derivation or fabricated card source. |
| Supported new card types | Not implemented. No fake thumbnails, goals, greetings, actions, cohort dates or qualifications. |
| Cards per learner, `DEMO_USER_001` through `DEMO_USER_010` | Not applicable: the new contract/component is absent, not an implemented zero-card carousel. |
| Carousel interaction | Not implemented; no controls/autoplay or interaction acceptance claimed. |
| Empty/unavailable state | No substitute Hero is inserted. Existing valid responses/omissions remain authoritative. |
| Accessibility | New-carousel accessibility and interaction tests are deferred, not passed. |

The original `hero` remains the unchanged CSS-only, selected-profile text block.
It is **not** renamed, repurposed or claimed as the new carousel.

## D. Dashboard layout

The owned shell wraps the existing synthetic page heading/disclaimer/status/Retry
and the existing EDS results container. There is still one page H1; block headings,
semantic data, raw EDS structure, strict parser, registry and decorators are not
rewritten.

- A source-ordered twelve-track grid uses `minmax(0, 1fr)` and zero-minimum children.
  The existing 1200px content cap and EXL typography/tokens are reused.
- Main gutters are 16/24/32px at the existing mobile/600/900px steps. Section row
  gaps are 32/48px; grid column gaps are separately 16/20/24px.
- Container queries use the results area's available width, not the whole
  viewport: Stats/Categories can reach two/four columns; current learning/award
  cards two/three; Skills two. Actual child count gates expansion. No filler
  cards or skeleton data are added.
- At 1200px and above, an **already adjacent** Skills Development then
  Achievements pair can share a 6/6 row. Their internal grids remain single
  column in that pair. No section is moved to manufacture the pairing.
- No CSS `order`, dense packing, client sorting, dropping, deduplication or
  horizontal-overflow hiding is used. Current block presentation remains the
  existing decorators' implementation, not a new gallery/outline/carousel.

All eleven existing supported names remain supported: `hero`, `cards`, `columns`,
`learning-spotlight`, `learning-stats`, `continue-learning`,
`recommended-learning`, `learning-path`, `skills-development`,
`explore-categories`, `achievements`. Availability gates still exclude Spotlight
and Recommended Learning from ordinary planning without approved providers.
Native verification covers the actually selected subset, not a claim that all
eleven were selected live.

The current one-to-six plan/rendered-plus-omitted contract is unchanged. Every
returned occurrence, including repetitions, retains its source index and order.
The navigation is not an EDS content instance. No seventh instance or mandatory
Hero is injected. The future one-plus-five budget and canonical optional
inventory/order are **deferred**, not silently imposed on today's Gemini plans.

## E. Responsive results

Native evidence was produced in user-launched isolated Chrome against the actual
frontend/backend, without API interception, fake planner or substituted response.
CSS viewport emulation at DPR1 is not physical-device certification.

### Ten-learner, nine-width matrix

The full run `2026-12-04T11-08-28-709Z` passed **all 90** width checks:

Each ID was opened individually at
`http://localhost:3000/my-hub?mockLearnerPage=1&learner={ID}`, retaining the
test's extra query parameter and hash. The [existing audit provides all ten
clickable URL-only links](exl-academy-existing-block-audit.md).

| Learner | Role | Widths, all PASS |
|---|---|---|
| `DEMO_USER_001` | Developer | 320, 360, 390, 430, 600, 768, 1024, 1200, 1440px |
| `DEMO_USER_002` | Business | Same nine widths |
| `DEMO_USER_003` | Manager | Same nine widths |
| `DEMO_USER_004` | Data Scientist | Same nine widths |
| `DEMO_USER_005` | UX Designer | Same nine widths |
| `DEMO_USER_006` | Marketing Specialist | Same nine widths |
| `DEMO_USER_007` | Project Manager | Same nine widths |
| `DEMO_USER_008` | HR Professional | Same nine widths |
| `DEMO_USER_009` | Cloud Engineer | Same nine widths |
| `DEMO_USER_010` | New Joiner | Same nine widths |

Checks include horizontal overflow, clipped/overlapping owned content, sidebar
and gutter geometry, count-aware grids, URL learner and actual-response order.
The first native run exposed excessive column gaps at 320px. Separating row and
column gaps fixed the root cause; no overflow-hiding workaround was introduced.

### Actual returned/rendered orders in that full run

Each context/page returned HTTP 200; rendered order matched its own actual response:

| Learner suffix | Returned and rendered order |
|---|---|
| 001 | hero, continue-learning, skills-development, achievements, learning-stats |
| 002 | hero, continue-learning, learning-path, skills-development, learning-stats, explore-categories |
| 003 | hero, learning-path, skills-development, achievements, learning-stats, explore-categories |
| 004 | continue-learning, skills-development, learning-stats, explore-categories |
| 005 | hero, continue-learning, learning-path, skills-development, learning-stats |
| 006 | hero, continue-learning, learning-path, skills-development, learning-stats |
| 007 | hero, learning-stats, achievements, explore-categories |
| 008 | hero, learning-stats, learning-path, skills-development, explore-categories |
| 009 | hero, continue-learning, learning-path, skills-development, learning-stats, explore-categories |
| 010 | hero, continue-learning, learning-stats, skills-development, explore-categories |

These are observed snapshots, not fixed compositions. Later real calls can
legitimately return different available subsets/orders.

### Screenshots and evidence provenance

The handoff shares five full-page captures and their first-viewport companions.
PNG dimensions were checked against actual capture extents. They show the
**scoped shell/layout**, not a completed mandatory-Hero redesign:

| Composition | Evidence run | Full PNG dimensions | Limitation |
|---|---|---|---|
| Developer desktop | `11-08-28-709Z` | 1440 x 3446 | Earlier capture; footer media visibly incomplete. |
| Developer mobile | `11-52-58-409Z` | 390 x 5473 | Real footer markup present; six icon images failed. |
| Manager desktop | `11-08-28-709Z` | 1440 x 5529 | Earlier capture; footer media visibly incomplete. |
| Manager tablet | `11-52-58-409Z` | 768 x 6403 | Real footer markup present; six icon images failed. |
| New Joiner desktop | `11-52-58-409Z` | 1440 x 2129 | Real header/footer observed; zero pending/failed footer images at capture. |

All dates are 2026-12-04. Captures/JSON/verifier remain session evidence, not
committed generated output. Narrower follow-up plans differ from the earlier
desktop snapshots; each capture is tied to its own actual response. The
wide follow-up captures were not reached after the explicit media assertions
failed; the earlier desktop captures are not relabeled as fresh ones.

## F. Regression

### Automated commands

| Validation | Result |
|---|---|
| Frontend `npm test` before implementation | 181 passed; no failures/skips. |
| Frontend `npm test` after final application edit | **190 passed**, zero failed/skipped/cancelled; all 181 prior cases retained, nine focused additions. |
| Frontend `npm run lint` | PASS for complete ESLint/Stylelint; only the existing nonblocking browser-mapping age advisory. |
| Frontend `npm run build:json` | PASS; all three generated aggregates byte-identical to baseline and excluded from changes. |
| Backend existing Jest suites `mock-learner-context-api`, `mock-learner-page`, `learning-block-integration` | **189 passed**, three suites, zero failed. |
| Full backend suite | Not rerun. The historical 1,027 passes/seven sandbox listener failures are not relabeled as current passes. |
| Separate production bundle | No such package script exists in this vanilla EDS project. The existing authoring build was used; no framework/tooling installed. |

Seven new shell cases cover semantics/static destinations, open/close state and
focus, wide resize, scoped Escape, Tab/Shift+Tab boundaries, full URL preservation,
and measured header offset/unique IDs. Two new controller cases protect normal
isolation and all six source occurrences/order with no injected Hero. Existing
block/decorator/API/cancellation/error cases remain in the full frontend suite.
Controlled DOM tests are not described as native layout or screen-reader tests.

### Native versus HTTP versus controlled results

- Full-run native matrix: **105 checks passed, one drawer check failed**; its
  original overall FAIL remains recorded. Ten actual contexts/pages were 200;
  response data was compared with the current source-bound backend pipeline,
  selected rendered order and source enrollment/assessment progress.
- The retained eleven local JS/thirteen CSS response bodies matched local source;
  their captured loading sequence preceded the local header loader. Actual
  selected EDS decoration state was checked; the old Hero's CSS-only behavior is
  preserved.
- URL navigation, refresh, Back/Forward including BFCache documents, rapid real
  navigation, missing/invalid/empty-first duplicate rejection and normal/flagless
  isolation passed. Normal cases generated zero synthetic requests/new owned
  assets. Controlled tests additionally cover deliberately delayed stale
  request/decoration completion; native rapid navigation used no artificial delay.
- Actual outage/Retry passed when the user stopped/restored only the backend in
  its owning Terminal: safe empty error state, keyboard Retry, restored Manager
  HTTP 200 and zero repeated registered asset loads. This was not an intercepted
  or mocked network failure.
- The native drawer follow-up on final application code passed: native modal,
  280px width, Close focus, five contained Tabs with document focus, reverse wrap,
  Escape, `aria-expanded=false`, Navigation focus/3px outline, then wide-resize
  closure/focus on the visible desktop link.
- Follow-up `11-35-26-240Z` exposed a verifier race after correct Escape: it sampled
  expanded state before the asynchronous native close event completed. The
  verifier now waits for all required settled states; assertions were retained.
  No application change followed the final 190-test run.
- Final follow-up `11-52-58-409Z`: **three checks passed, two capture checks
  failed** on footer media. Navigation/source preflight and New Joiner capture
  passed. Its overall FAIL is retained, not overridden by the passing drawer.
- The agent's direct loopback curl failed; actual HTTP/native evidence above was
  generated by the user's authorized Terminal workflow. No alternative listener,
  proxy, port, permission bypass or server substitution was introduced.
- No provider client was mocked/substituted by the verifier. These are actual
  backend responses, but provider transport calls were not independently
  instrumented/count-verified. No Google-egress count or universal live-provider
  availability is claimed. An earlier real 503 remains preserved separately.

## G. Outstanding limitations

1. **New Hero is deferred.** The mandatory backend-generated block/payload and
   composition reservation require explicitly authorized backend/planner/parser/
   registry integration. Existing context fields do not authorize a browser-side
   substitute. Unapproved media/actions, cohort/curriculum and recommendation
   providers remain unavailable; no learner/catalog data was modified.
2. **Full branded acceptance is not green.** Latest remote header/footer modules
   and CSS returned 200 and real footer content was observed (52 links in the
   preflight). The older H2-only footer presence probe was a false negative and
   was replaced by a content/link-aware, shadow-aware measurement. However,
   Developer/Manager captures had six actual failed image resources:
   `/icons/home.svg`, `/icons/facebook.svg`, `/icons/twitter.svg`,
   `/icons/linkedin.svg`, `/icons/instagram.svg`, `/icons/adchoices-small.svg`,
   resolving against `http://localhost:3000`. This is not evidence of the old
   remote module 403; image HTTP status was not separately captured. Their cause
   is not newly attributed without baseline comparison. No icon copies,
   replacement footer, URL rewriting, CSS hiding or shell workaround was added.
3. **Evidence is combined transparently.** The 90-width geometry/data run preceded
   the final local keyboard-boundary edit. Its stylesheet/controller/data path
   remained unchanged; the keyboard change was then verified natively on final
   application source. No single latest all-ten/all-width fully branded PASS is
   claimed, and no failed original run was rewritten.
4. **Accessibility/browser limits.** Native keyboard behavior and controlled
   semantic cases passed. Physical phones/tablets, additional browser engines,
   manual screen-reader testing, forced-color visual inspection and full WCAG
   certification were not performed.
5. **Preservation.** All 95 tracked backend files, original catalog/fixtures,
   endpoints/planner, frontend strict parser/asset factory/framework/global
   styles, all existing block implementations, manifests/models and recovery
   references remain unchanged. No ALM calls, new frontend context fetch,
   frontend learner calculations, new route or learner selector were added.

## H. Next phase recommendation

Do **not** start Phase 25 automatically. Recommended exact scope for separate
approval is a coordinated **backend-owned mandatory Hero contract and EDS
integration**:

1. Specify the new Hero payload/card types using only approved explicit data and
   media/action sources, including unavailable/empty behavior.
2. Authorize the page owner to render that distinct block first, reserving one
   of six total instances and at most five optional ones. Explicitly approve any
   necessary planner/availability/schema/order-policy changes instead of client
   sorting or treating the old Hero as the new one.
3. Add the coordinated handler/populator/escaped renderer, strict frontend
   contract/asset registration, real EDS carousel and focused one-/multi-card,
   keyboard/focus/no-autoplay, omission and budget tests.
4. Repeat all-ten actual-response/native responsive acceptance for that changed
   end-to-end contract; obtain authorized resolution of the footer resource
   issue before claiming complete branded-shell screenshots.

Cohort Course Outline, Learning Paths Gallery and Cohort Discovery remain
outside this bounded recommendation until their separate approved sources and
contracts exist. No Phase 25 implementation, deployment or push is included here.
