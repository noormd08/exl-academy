# Cohort Course Outline - source and integration roadmap

**Phase 26 | Documentation only | All implementation milestones NOT STARTED**

Authorities:
[source decision/logical proposal](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-source-analysis.md)
and [frontend/raw proposal](exl-academy-cohort-course-outline-frontend-contract-proposal.md).
Existing [Phase 25 integration](exl-academy-phase25-hero-integration.md) and
[Hero contract](exl-academy-personalized-hero-frontend-contract.md) remain unchanged.

## 1. Decision and baseline

Genuine availability is **DOCUMENTED BUT AUTHORIZATION NOT CONFIRMED**. Public Adobe
V2 documentation establishes LO/instance/module/resource/grade/enrollment concepts,
not this application's authorized cohort/week/lesson contract. Existing legacy
normalization is flat and loses identity; browser content/public composition is closed.

Recommend a separately approved **synthetic learning-program-instance curriculum**
for the next demo increment, not a fictional hierarchy appended to existing
`courseIds`, an ALM activation or a program renamed as a real cohort.

Both repositories started clean on `demo/clean-baseline-2026-12-04` at frontend
`03f70a4f6e8f1e1aa0d77595fb80a6114897f881` and backend
`7d56601f32957d5c7d525f33b05d1dfded6155db`. Recovery branches unchanged.
Phase 26 adds only one backend analysis and two frontend proposal/roadmap documents.
Final normal documentation commit hashes/clean-tree checks belong in the handoff.
No push, deployment, reset/amend, recovery-branch edit or empty commit.

## 2. Approval gates

| Gate | Required input/decision | Owner established or required | Blocks |
| --- | --- | --- | --- |
| G1 | Approve synthetic source recommendation, fictional notice, program-instance naming and contract | User/product + backend/frontend contract owners | Phase 27 |
| G2 | Approve explicit existing learner/LO assignments, instance/curriculum IDs, hierarchy/order and per-level fictional activity/nulls | User/data/content owner | Dataset creation |
| G3 | Approve closed logical/raw fields, status/access mapping, unknown/empty/error policy and source validation | Backend/frontend owners | Source validation and integration |
| G4 | Approve navigation source/route rules, allowed origin/tab/LO/instance semantics; otherwise actions remain null | Authorized navigation/integration owner | Actual clickable actions |
| G5 | Approve future UI/accessibility over actual source, with reference labels never defaults | Product/design/frontend | Accordion/Show more |
| G6 | Genuine schema, registered app/scopes, authorized principal/account/instance/grades and provider ownership | ALM Integration Administrator + security/source owners; no named team identified | Genuine integration only |

No tokens, secret values, real personal data or raw signed-URL captures are requested.
Documentation/screenshots/provenance markers are not source authorization.

## 3. Exact recommended Phase 27 - synthetic source only

**Prerequisites:** explicit G1/G2/G3 approval after Phase 26 review.

Include only:

1. One separate versioned synthetic curriculum dataset with `schemaVersion:1`,
   `demoOnly:true`, `source:"synthetic-demo"` and a clear fictional notice. Proposed
   collections: instances, curricula, sections, lessons, bindings and per-level activity.
2. Use exact existing allowed catalog LO IDs and existing demo learner IDs. Keep
   distinct stable IDs for curriculum, sections/items, explicit instance/enrollment
   bindings and parent relationships. No new true cohort/schedule without approval.
3. Reviewed explicit numeric order and parent membership, not automatic course-to-week
   grouping or title-based ordering. Declare one selected curriculum per binding.
4. Explicit per-level completion/progress/evidence, nullable when not supplied. No
   inferred 100/0, duration/parent percentage or new child-average calculation.
5. Pure source validation and projection into the accepted logical version-1 proposal,
   without file/environment/network reads inside the pure layer.
6. A few focused backend tests for the new source/validator behavior, following existing
   test conventions and preserving the complete old cases.

Exclude:

- Course Outline handler, page/context API changes, endpoint, frontend parser/decorator,
  accordion/CSS/models, drafts/prototype, planner/availability activation.
- Hero, existing eleven contracts, one-plus-five/six-total policy, sidebar, URL-only
  selection, normal My Hub, remote shell, catalog/current activity/profile edits.
- ALM/Gemini requests, credential use, new libraries, deployment/push.

Navigation defaults null until G4; no fake links needed for a valid source.
No course/program catalog duplication. No genuine records inside a demo-only source.

**Exit:** reviewed reproducible source and pure validated logical output; exact ID/
membership/order/binding/null/invalid examples; targeted tests and preservation evidence.
User approval is required before any integration milestone.

## 4. Phase 28 - separately approved coordinated implementation

**Prerequisites:** Phase 27 accepted; G3/G5, G4 for actual destinations.

### Backend

1. Acquire the approved outline source at the existing server-owned composition boundary,
   selected against the validated context once. Review an explicit source input extension;
   current `blockSources` does not accept an outline key. No new context service/endpoint.
2. Validate source completeness, selected principal/context/instance, exact graph/order/
   references, per-level state/evidence and navigation. No coercion/repair/fallback.
3. Add a dedicated new renderable, recommended nonrepeatable source-gated descriptor/
   handler; do not overload Path/Hero or change old repeatability/eligibility.
4. Reuse existing typed population/independent source/JSON/escaped HTML validation with
   dedicated header/section/lesson fields and reference-list grammar.
5. Expose only ready availability to optional selection. Preserve Gemini names/order-only,
   no curriculum data/IDs/prompts, Hero first, max five optional/six total and final indexes.
6. Keep the six-key synthetic v2 page envelope, endpoint and learner selection unchanged
   unless a separately approved version review establishes an unavoidable change.

### Frontend

1. Deliberately add the exact new name/closed H2/H3/H4/four-cell grammar and safe ID-list/
   named-fact/null parsing, without widening old grammars or accepting arbitrary HTML.
2. Reconstruct and validate logical relationships/order/evidence before active copying/
   detached decoration; preserve explicit active-document URL validation.
3. Implement the actual reusable EDS decorator/scoped CSS only over accepted source.
   Independent collapsed sections, real children, safe Show more/less, source order,
   one H1, native buttons/progress, keyboard/focus/reflow/motion/color behavior.
4. Integrate module-relative retained JS/CSS and teardown/idempotence with existing
   local-before-remote loading, cancellation/stale guards, atomic commit and Retry.
5. Ordinary empty/unavailable source is omitted, invalidity fails the strict page;
   no fake child rows/actions or copied reference artwork. Explicit preview states
   require a reviewed contract, not a public arbitrary-block selector.

**Exit:** focused/new and relevant old regressions, raw/logical source equality,
current-source native responsive/keyboard/state evidence, unchanged normal My Hub/
Hero/budget and honest provider/shell limits. No automatic deploy/push.

## 5. Genuine source track - separate from the demo

Do not begin merely because a client/public manual exists.

1. Obtain G6 ownership/approval and redacted official resource schemas with exact
   section/module/item IDs, order, parent refs, instance and enrollment/grade binding.
2. Establish source completeness/pagination, units/dates, canonical status/access
   mapping, nullable coverage and any approved progress derivation.
3. Approve safe learner-navigation routes distinct from API/signed resource URLs.
4. Implement an authorized backend adapter and real-user identity boundary in a
   separately scoped release. Never substitute configured-token-owner data for DEMO IDs.
5. Validate mapped logical/raw parity and approved live acceptance without changing
   fictional provenance or claiming synthetic tests are real-provider evidence.

Migration retains the proposed logical separation; it may need a reviewed schema version
if genuine hierarchy exceeds section -> item depth or introduces new entity semantics.
Current detailed V2 reference retrieval failed502; formal missing fields cannot be
filled from local ALM-shaped fixtures.

## 6. Test and validation plan by milestone

All implementation cases below are **PROPOSED**, not Phase 26 executions.

| Area | Focused cases / expected evidence |
| --- | --- |
| Source identity | Unique curriculum/section/item IDs; stable deterministic output; titles not IDs |
| Relationships | Exact context/instance/enrollment/learner binding; wrong-kind LO, orphan/cycle/duplicate and cross-learner rejection |
| Source order | Multiple sections/items, gaps permitted, duplicate/negative/unsafe positions rejected; no title sort; complete child-ID references |
| Status/progress | Supplied 0/partial/100, null/missing/unknown status; contradictions rejected; no parent/duration inference; access separate |
| Selection | Zero/one/ambiguous assignments, one explicit choice, no first/highest-progress fallback or learner picker |
| Source availability | Known empty vs unapproved/unavailable vs invalid; partial pages not ready; active-provider errors explicit |
| LO associations | Whole-course identity matches catalog/activity; container/related course does not become child identity/completion |
| Navigation | Null valid; unsafe/placeholder/external/unapproved routes rejected; approved LO/instance/tab destinations only |
| Raw/typed contract | Four cells, exact facts/nullable blanks/IDs, H2/H3/H4 only new grammar; escaping, wrong labels/attrs/parent refs rejected |
| Decorator | Real collapsed/multi-expanded child lists, known-empty/unavailable detail, actual Show more/less, stable focus/unique scoped IDs |
| Lifecycle | Loading/error/Retry/stale/abort/atomic staging, repeated decoration/assets and observer teardown |
| Preservation | Current fixtures/catalog/Path/Hero/sidebar/eleven contracts/normal page/URL and one-plus-five/six-total unchanged |
| Native acceptance | Actual approved backend responses, returned plan/order/data/decorators/assets; 320/390/768/1440 and long text/zoom/keyboard, no substitution |
| Genuine evidence | Authorized actual schema/identity/transport validation separately from fake clients/synthetic data |

Phase 27 runs only source-targeted validation/tests plus directly necessary preservation
checks. Escalate relevant/full regression/native work when Phase 28 changes integration.
Do not weaken the historical seven sandbox-blocked listener tests or bypass remote shell.

## 7. Risks and dependencies

- Flat current `courseIds` does not establish new sections/weeks/lessons.
- Legacy `cohorts` aliases LPs; `startDate`/`dateStart` disagree and selected instance/
  enrollment identity is lost. Do not reuse them as a ready provider.
- `loResource` groups equivalent delivery/locale resources; counting every alternative
  as another lesson can fabricate curriculum and denominators.
- Genuine per-level grade schema/status/order/coverage and authorization are unconfirmed.
- Incorrect bindings can leak another learner's progress; provenance is not authentication.
- Current program mean/legacy snapshot is not section/lesson progress.
- Current runtime navigation/artwork sources are absent; text-first/non-clickable is valid.
- Source size/completeness limits must reject, not silently truncate to the initial view.
- Phase 25 remote shell403 and seven listener limitations remain historical; no Phase 26
  live check or workaround. Full branded/native/provider acceptance is separate.

## 8. Phase 26 delivery and stop

Validate documentation links/source symbols/field classifications, sample JSON/raw
consistency, headings and protected source/Git baselines. No application tests/builds
or live provider/browser acceptance in this phase; contributor-required lint, if run,
is explicitly reported and is not new application acceptance.

Commit the one backend document and two frontend documents separately, with no empty
commit or push. Preserve all existing tracked files and recovery references.

**Phase 26 is complete only after those documentation/preservation checks and commits.
Phase 27 is recommended, not authorized or started. Wait for explicit approval.**
