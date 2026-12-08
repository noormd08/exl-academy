# Course Outline - Phase 30 live-integration readiness

**Decision: BLOCKED - REQUIRED SOURCE OR AUTHORIZATION NOT CONFIRMED.**

This is a source/authorization/contract investigation, not an ALM adapter, live page
integration, API test or approval. Historical native acceptance evidence is retained
in the baseline branch described in the [demo handover](exl-academy-demo-handover.md).

## 1. Review baseline and evidence boundaries

- Frontend: `6cd9bfd34a5be06930753acf148b1fb6f4141686`.
- Backend, reference only: `335f99bcb2344505fc81cb73187ab6f1ef79102c`.
- Both: demo/clean-baseline-2026-12-04, clean at review start.
- Backend is unchanged. No ALM/API/provider request, credential/environment-value read,
  signed URL, raw ALM capture or real learner data was used.

Authorities read and compared with their actual implementation:

| Phase | Exact evidence |
| --- | --- |
| 26 | [Source analysis](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-source-analysis.md#L9), especially source inventory L95, identity loss L189, public V2 documentation/access classification L221, required approvals L721 |
| 27 | [Dataset](../../exl-academy-backend/docs/exl-academy-synthetic-curriculum-dataset.md), [projection](../../exl-academy-backend/docs/exl-academy-synthetic-curriculum-projection.md), [validators](../../exl-academy-backend/actions/mock-curriculum/validation.js#L10), [pure projector](../../exl-academy-backend/actions/mock-curriculum/service.js#L93) |
| 28 | [Authoritative backend contract](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-backend-contract.md), [integration report](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-backend-integration.md), [source handler](../../exl-academy-backend/actions/eds-block-orchestrator/course-outline.js#L18), [logical validator](../../exl-academy-backend/actions/shared/course-outline.js#L107) |
| 29 | [Frontend implementation](exl-academy-cohort-course-outline-frontend-integration.md), [current DOM reader](../scripts/course-outline-contract.js#L306), [preview-only parser](../scripts/mock-learner-page-api.js#L387), [decorator](../blocks/cohort-course-outline/cohort-course-outline.js#L36) |

The [Phase 26 frontend proposal](exl-academy-cohort-course-outline-frontend-contract-proposal.md)
is historical. Its proposed approved-alm mode, broader context kinds and enrollment
identities are not implemented Phase 28/29 capabilities.

Phase 26 records public documentation of Prime API V2 resources and OAuth2, but no
operational authorization. Its detailed-reference HTTP 502 is a **historical public
documentation retrieval failure**, not a current tenant/API outage or access denial.
Phase 30 did not retry that URL or query ALM. Current tenant/schema/credential validity
is therefore unknown, not newly declared failed.

## 2. Architecture being evaluated

Current, verified synthetic path:

```text
explicit synthetic dataset + selected DEMO context + reference contexts/selection
 -> Phase 27 validation/projection
 -> Phase 28 trusted blockSources.curriculum handler and source equality
 -> closed logical schema
 -> four-cell typed rows and independent reconstruction
 -> escaped raw EDS HTML and independent raw validation
 -> Phase 29 isolated inert-template parser
 -> local EDS decorator
```

The projector and handler perform no acquisition. They are **not live adapters**.
The dataset's 9 instances, 9 curricula, 36 sections and 45 items are fictional.
Its 18 catalog associations and copied overall synthetic program snapshots do not
authenticate its newly authored hierarchy, titles or per-level activity as ALM facts.

A future approved boundary would obtain source data **server-side**, resolve the
authorized learner/account/program/instance, validate a separately approved source
mapping, then use a reviewed backend page/orchestration output. No browser-to-ALM call,
credential, new client-side source selector or frontend progress algorithm is proposed.
The exact acquisition endpoint, real-user mode and transport/composition activation
remain decisions requiring approval, not endpoints created by this document.

## 3. Gate A - field-by-field source evidence

Candidate: an authorized ALM Prime API V2 source, or a separately approved curriculum
provider if ALM cannot supply the required hierarchy. No provider is selected/authorized.

Documented resource concepts below are authoritative **documentation evidence** recorded
in Phase 26, not approved tenant responses or field-level mapping confirmation.

| Required field | Exact candidate evidence | Classification for live use | Missing confirmation |
| --- | --- | --- | --- |
| Program/LO identity and title | JSON:API learningObject id/type, attributes.loType; legacy localizedMetadata name selection | Documented but not operationally verified | Tenant identity scope, localization, requiredness and stable exact LO representation |
| Program instance | learningObjectInstance and relationships.instances; legacy enrollment.relationships.loInstance | Documented but not operationally verified | Actual selected enrollment-to-instance binding and instance identity lifetime |
| Enrollment identity/binding | Documented enrollment is user-to-LO-instance assignment; legacy reads LO/instance refs | Documented concept; exact live binding unavailable | Preserve actual enrollment identity and account/principal; legacy output drops enrollment ID and instance |
| Curriculum ID/title/ownership | Phase 27 curriculum.id/title and one-instance ownership | Synthetic-only; live source unknown | Distinct authoritative curriculum definition/title; program title is not a substitute |
| Section ID/title/description | Legacy assumes attributes.sections[].mandatory/loIds, then flattens | Unknown live schema; saved section values synthetic-only | Redacted authoritative section schema, identities and semantics |
| Item identity/type/title | Documented learningObjectResource/module, resource and grade concepts | Documented but not operationally verified | Mapping course/module/lesson/activity; alternative resources are not automatically separate lessons |
| Parent relationships | Documented instances.loResources.resources and subLOs include paths | Documented relationships; required curriculum hierarchy unknown | Exact curriculum/section/item ownership; no flat courseIds/subLOs-to-section inference |
| Section/item ordering | Synthetic explicit order; legacy drops hierarchy | Synthetic-only; live guarantees unknown | Authoritative positions/ordered relationships, gaps and completeness; included-array order is insufficient |
| Learner status/progress | Documented enrollment and loResourceGrade outcome concepts | Documented but not operationally verified | Exact states, fields, units, null semantics and principal/node binding; no section mean approval |
| Schedule/access/navigation | Differing legacy startDate/dateStart reads; source actions/access null | Unknown/unavailable | Source meanings and any approved route/access policy; not required to fabricate them |
| Source IDs/provenance/freshness | Generic JSON:API IDs; fixed synthetic dataset ID/asOf | Generic IDs documented; live stability/freshness unknown | Trusted ownership, snapshot/freshness policy, source-version and traceability |

See [Phase 26 source tables](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-source-analysis.md#L189)
and [documented concepts](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-source-analysis.md#L221).
The tagged [original catalog](../../exl-academy-backend/scripts/for-you-catalog.json)
has 19 course/9 program records with identity/title/description/type, not enrollment,
instance, section, item or learner-grade evidence. Cohort words in titles prove none
of those relationships.

## 4. Gate A-F decision table

| Gate | Status | Evidence | Missing information | Owner/approval needed | Resolution |
| --- | --- | --- | --- | --- | --- |
| A: authoritative source | BLOCKED | Field matrix above; Phase 26 L221/L279; Phase 27 fictional-source notice | Complete authorized hierarchy, bindings, order, activity and provenance schema | Authorized ALM Integration Administrator and backend/source-contract roles identified in Phase 26; no named owner established | Supply approved redacted schema/field guarantees and select the authoritative provider |
| B: authorization/access | BLOCKED | Phase 26 authorization unconfirmed; server ALM client exists; public compose-plan remains 503-closed | Approved app/service identity, scopes, account/environment, selected-learner access and applicable endpoint | Integration/access administrator and security approver; specific identities unknown | Obtain documented least-privilege/access approval and a separately authorized source-verification exercise |
| C: contract compatibility | BLOCKED | Backend validator L107 enforces synthetic-demo/demoOnly/DEMO/prefixed IDs; frontend mirrors these guards | Live identity, hierarchy, status/null/progress/partial/freshness mappings and approved real-user mode | Backend/frontend/source-contract owners; no named assignment | Review mapping against authoritative source and explicitly approve a compatible mode/contract; do not relabel live data synthetic |
| D: security/privacy | BLOCKED | Configured-token-owner boundary and safe upstream errors exist; no learner-data handling approval found in reviewed evidence | Principal authorization, minimization, browser fields, logging, retention and environment approval | Security/privacy/data-access authority; specific owner not documented | Approve the data-flow/field allowlist and operational controls listed below |
| E: backend integration | CONDITIONALLY READY for validated synthetic rendering; BLOCKED for live acquisition | Pure projector/source handler, independent logical/typed/raw checks; no live curriculum acquisition | Source adapter, authorization, preserved binding, completeness/error/freshness rules | Backend/source owner, after A-D | Implement only in a separately approved phase after source contracts/access are confirmed |
| F: frontend integration | CONDITIONALLY READY for current synthetic raw contract, not live data | Inert parsing, exact grammar/nulls, safe decorator; preview-only entry; live name/mode remains closed | Approved real-user output/metadata and page boundary; coordinated readiness/composition decision | Frontend/backend/product approvers, after A-E and acceptance | Review the server output/consumer boundary; retain no direct ALM/credentials/fallbacks; do not activate here |

CONDITIONALLY READY in E/F is a scoped capability assessment, **not** overall readiness.
Mandatory A/B remain unconfirmed; the overall decision is BLOCKED.

## 5. Authorization and identity details

[almClient](../../exl-academy-backend/actions/shared/alm.js#L61) implements server environment
Bearer-token configuration, HTTPS-only base/redirect/error handling, validated /user
learner/account/roles and same-endpoint pagination. Existing code's default API base
and /enrollments includes are inspected implementation locations, not approved curriculum
endpoints or proof of a token's validity. No credential value was inspected or used.

[fetchLearnerState](../../exl-academy-backend/actions/learner-context/api.js#L18) reads the
configured token owner, not the browser visitor or a DEMO learner. Its
[normalizer](../../exl-academy-backend/actions/learner-context/normalize.js#L41) loses enrollment/
instance identity in final output, aliases learning programs to cohorts and flattens
mandatory section LO references. It cannot serve as the approved nested source adapter.

[Runtime configuration](../../exl-academy-backend/app.config.yaml) keeps learner-context/
retrieval non-web. The public [compose-plan entry](../../exl-academy-backend/actions/compose-plan/index.js)
returns 503 pending approved access control. Those code controls are not an authorization
grant, deployed-environment certification or successful live request.

## 6. Contract decisions still required

1. Stable real source IDs, enrollment identity/account/instance binding and separate
   cohort membership if genuinely supplied. The demo canonical learnerId/loId key is
   not a real persistent enrollment ID.
2. Curriculum definition/title ownership versus per-instance/per-learner activity.
   Current synthetic one-to-one ownership/global reference-context validation is not
   permission to acquire all real learners or share their activity.
3. Exact two-level section/item mapping. Do not collapse deeper/alternative structures,
   copy flat program membership or create missing section IDs/titles/order.
4. Source-defined ordering/completeness/pagination, nullable versus missing values,
   unrecognized status, independently supplied progress and unknown child detail.
5. Per-level evidence, units and any approved derivation. Existing course-progress-mean-v1
   applies only to its approved synthetic program policy, not ALM section/lesson progress.
6. Known no enrollment/empty curriculum, unavailable selection/source and transport/auth/
   malformed/partial failures. No provider failure may become success-shaped empty data.
7. Source freshness/version/provenance, optional date/access/action meanings and any
   separately approved navigation. No signed content URL becomes browser navigation.
8. Explicit real-user/source-mode review: backend logical validator, frontend ID/source
   guards and the current synthetic v2 envelope do not accept live data as-is. Preserve
   existing demo behavior; do not broaden guards to compensate for unknown schemas.

## 7. Security and privacy prerequisites

- Document permitted learner/account/environment and enforce authenticated principal
  authorization server-side; a DEMO URL, source marker, CORS or configured owner is not it.
- Approve minimum curriculum/activity fields and browser-visible identifiers/provenance.
  Do not expose raw API responses or unrelated badges/skills/profile information.
- Keep secrets server-side under approved storage/rotation and least-privilege policy;
  never place credentials, signed URLs or raw bodies in HTML, client storage or logs.
- Approve safe diagnostic codes, redaction, access/retention and source-cache/freshness
  rules. Existing generic upstream errors are useful, not a complete privacy approval.
- Keep source acquisition/authorization outside Gemini. No real learner data, raw ALM
  captures, signed URLs or credentials may be sent to a model provider.
- Separate approved real-user mode from synthetic fixtures and local preview; establish
  environment/retention restrictions before an authorized operational test.

## 8. Preserved boundaries and next recommendation

No backend/dataset/projection/renderer/contract changes, new endpoint/provider/fixture,
browser ALM call, live My Hub block, Gemini eligibility or new planner behavior.
Hero first/unique, at most five optional sections, six total and page schema v2 remain.
Historical backend frontend-readiness metadata still says not-implemented; current
Phase 29 preview code exists. That stale historical descriptor wording is not live
authorization and was not rewritten in this frontend-only review.

Recommend **Phase 31: source/authorization/contract prerequisite verification**, plus
closing the separately documented native acceptance gaps. Obtain approvals/redacted
schemas first; authorize any operational ALM exercise separately. Only after mandatory
gates resolve should live implementation be considered and explicitly approved.

**Phase 31 has not started. Nothing is pushed, deployed or published.**
