# EXL Academy My Hub - Block Implementation Roadmap

**Phase 23 | Proposal only | No task below has been started**

Design authority: [specification](exl-academy-my-hub-redesign-spec.md).
Geometry/states: [wireframes](exl-academy-my-hub-wireframes.md).
Current source authority: [Phase 22 audit](exl-academy-existing-block-audit.md).

## 1. Baseline and boundaries

Frontend starts at `cd381ad6d3c998e312aff18dfa191b96a5cf6c78`, backend at
`19cd377267af021093f082e89845f89fcab5a140`, both on
`demo/clean-baseline-2026-12-04`. Recovery branches remain unchanged.

Phase 23 adds only three requested design Markdown files. The earlier Phase 22
suggestion to implement during Phase 23 is superseded: Phase 24 is now the next
possible implementation increment, requiring explicit user approval.

No branch push, deployment, code/model/CSS/JS edit, endpoint, fixture, provider call,
carousel/sidebar/accordion prototype or dependency installation is part of this phase.
One reference image was inspected; R2-R4 remain NOT VERIFIED by user instruction.

## 2. Approval and source gates

| Gate | Required decision/deliverable | Owner | Blocks |
| --- | --- | --- | --- |
| G1 | Approve role-based welcome, deterministic Hero projection/award fallback, mandatory first placement, one-plus-five budget and canonical optional order/inventory | Product + backend/frontend owners | M1, M2, M3, M6 |
| G2 | Approve tokens and 1440/768/390/320 wireframes with R2-R4 explicitly unverified | Product/design reviewer | M2, M4, M6 |
| G3 | Approved banner/card media, alt/focal-point mapping and real navigation labels/destinations; approve text-first/neutral behavior until supplied | Brand/content/navigation owner | Image-led/action acceptance, not permission to invent assets |
| G4 | Review new named EDS source/DOM/authoring contracts and coordinated compatibility | Backend + frontend contract owners | Each new block |
| G5 | Authorized cohort/curriculum/discovery/recommendation provider and exact schema, or separately approved synthetic data | Source/integration owner + product | M5 and any source-gate activation |

Receiving a design screenshot is not source approval. No credentials or real learner
records are requested. Existing local Search SVG is not a course/category/nav icon set.

## 3. Workstream separation

| Workstream | Included design | Not implied |
| --- | --- | --- |
| Page shell | Scoped224px navigation, compact band/drawer, disclosure/status/H1 lifecycle | No remote shell replacement, normal-page styling or learner selector |
| Existing presentation | Stats reuse; Continue adaptive cards; later Skills/Awards/Category placement | No new progress/assessment/award calculations |
| New EDS contracts | Hero; separately Gallery, Outline, Discovery | No generic arbitrary-HTML renderer or silent Spotlight/Path conversion |
| Backend/source | One mandatory Hero + at most five approved optional names; actual projections; media/navigation adapters | No additional learner-context service or Gemini-created content/IDs |
| Provider dependencies | Genuine curriculum/cohort/discovery/recommendation schemas and approvals | No guessed weeks, catalog-as-recommendations or legacy-token-owner data promotion |
| Integration/validation | Coordinated parser/renderer/models/assets, regressions, native acceptance | No tests/provider claims from static Markdown or screenshots |

## 4. Dependency sequence

```text
M0 approve G1/G2 and identify G3/G5 source owners
 |
 +--> M1 approve Hero/composition contracts (G1/G4)
 |      |
 |      +--> M2 scoped shell + mandatory Hero frontend
 |      +--> M3 existing backend projection/budget/render integration
 |                 |
 |                 +---------+
 |                           v
 +--> M4 source-ready existing presentation ----> M6 integrated acceptance
 |
 +--> M5 separately approved later contracts/providers
        | Gallery: G4 + verified enrollment metadata
        | Outline: G4 + G5 curriculum/progress
        | Discovery: G4 + G5 real cohort catalog/filter schema
        | Recommended/Spotlight activation: G5 provider, not visual approval
        +---------------------------------------> fresh M6 acceptance
```

M2/M3 are one coordinated release objective, not separate incompatible deploys.
M5 is not included in the proposed Phase 24 implementation scope below.

## 5. Milestone scope and exit criteria

### M0 - Confirm design and source ownership

Prerequisites: user review of the three Phase 23 documents.
Resolve G1/G2; record media/navigation/cohort provider ownership for G3/G5.
Approve keeping missing imagery neutral and missing destinations noninteractive rather
than hiding their absence. Additional reference screenshots require a design amendment,
not invented findings added retroactively.

Exit: explicit implementation approval and an exact source/contract scope. No code yet.

### M1 - Specify and approve the Hero/composition contract

Prerequisites: G1/G4.

- New Hero source/authoring/raw-DOM contract, valid greeting with zero cards, one/two
  visible-card modes, exact course/program/award references and optional approved media/actions.
- Deterministic role-based greeting; STARTED courses then open program snapshots;
  explicit award fallback only when no ongoing candidate. No name/feature/recommendation
  or per-learner hardcoded composition.
- Preserve endpoint paths, learner parameters and five-key outer page envelope.
  Document coordinated extension of recognized block names and grammar; an old
  eleven-name client cannot silently accept the new block.
- Backend prepends one non-Gemini mandatory Hero to a bounded optional plan.
  Approve five-slot optional budget, canonical order and behavior for zero optional
  sections without relaxing legacy contracts or increasing the final six-instance cap.
- Preserve original block contracts/eligibility outside approved dashboard policy;
  reject invalid data/plans explicitly rather than sort/truncate/repair them.

Exit: reviewed contracts plus focused expected-valid/invalid/empty cases, not implementation.

### M2 - Implement the scoped frontend shell and Hero

Prerequisites: approved M1/G2; G3 for any actual artwork/action.

- Scope to existing local `mockLearnerPage=1`, exact URL learner selection and current
  precedence rules. No default ID, new selection UI or router.
- Desktop224px sidebar; smaller Navigation band/max280px drawer; only My Hub navigates,
  five static entries; text-first navigation until an approved icon set exists.
- Hero with manual arrows/actual indicators, keyboard/focus/reduced-motion, no autoplay,
  no duplicate slides, no overflow at320 and complete text.
- Maintain one H1 between loading/error/ready, synthetic disclosure, live feedback,
  Retry, cancellation, stale guards and atomic decoration.
- Retain module-relative preloading before the existing remote header/footer and
  exact-once decorator verification; no framework/shell workaround.

Exit: real local decorator/contract tests and responsive owned shell, not mocked-provider
or remote-shell visual acceptance presented as live results.

### M3 - Integrate through existing backend stages

Prerequisites: M1, coordinated with M2.

Use the existing context, page service, registry/renderability split, handlers, population,
rendering and independent validators. Do not build another context/page pipeline.
Implement approved source-bound Hero projections, mandatory/full-plan indexes and
optional budget/availability behavior. Gemini still chooses names/order only, never
item IDs, content, metadata, assets or progress.

If optional planning fails, keep the established explicit error policy; do not disguise
it as an empty successful optional plan. Zero optional selections must be a deliberately
valid contract state, not a broad catch. Maintain normal My Hub and closed ALM boundaries.

Exit: source-aware and independently validated raw EDS output that the coordinated
frontend accepts, with full page occurrences at most six.

### M4 - Reuse existing blocks, no duplicate concepts

Prerequisites: M0/G2; M1/M2 layout compatibility. G3 before real media/actions.

1. Reuse Learning Stats semantics/decorator; integrate its existing null/zero metrics.
2. Extend Continue Learning presentation to the adaptive image-led grid/rail, using
   existing image/action fields only with approved source mapping. Preserve exact
   STARTED course predicate, source order and progress.
3. In later explicitly approved scope, apply compatible placement/width treatment to
   Skills, Achievements and course Categories without changing data/evidence meanings.
4. Recommended presentation can share card utilities later, but ordinary availability
   stays blocked until G5. Do not create a visually populated recommendation fixture.

Exit: retained contract tests plus focused new presentation/keyboard/overflow tests.

### M5 - Separate later block/provider increments

Not Phase 24 default scope. Each row needs its own explicit approval and source gate.

| Candidate | Why separate | Minimum exit evidence |
| --- | --- | --- |
| `learning-paths-gallery` | Multiple program summaries differ from one detailed Path | Exact enrollments, zero/one/multiple cases, legacy unknowns, approved new contract/media/actions |
| `cohort-course-outline` | Typed section/lesson hierarchy differs from flat member courses | Real entity/parent IDs/order/status/progress, null-versus-zero, multi-expand/Show more keyboard and mobile tests |
| `cohort-discovery` | Discoverable cohorts/filters are not course taxonomy | Actual approved provider/filter semantics, dates/destinations and optional rating provenance |
| Recommended activation | Item selection/reasons require a provider | Source ownership, request binding, provenance, true empty/error behavior, availability integration |
| Spotlight activation | Exactly-one feature needs a selection provider | Approved distinct feature source; not repurposed as mandatory multi-item Hero |

No ALM source is enabled merely because legacy code uses the word cohort.
No separate curriculum/discovery API URL is guessed by this roadmap.

### M6 - Integration and acceptance

Prerequisites: coordinated M2/M3 and scoped M4, or any independently approved M5 increment.

- Existing fixtures/catalog/context/API/registry/planner/orchestrator/populator/renderer,
  frontend parsing/decorators/authoring/assets/Retry/stale/normal tests, plus a few
  focused cases for the new behavior. Do not delete coverage to meet counts.
- Latest known Phase22 count is1,215 cases:181 frontend and1,034 backend; 1,027 backend
  passed here and seven listener tests were sandbox-blocked. These are historical,
  not Phase23 executions. Resolve the authorized runtime environment before claiming
  a future full-suite pass; never weaken/rebind/skip the tests as an access workaround.
- Native all-ten URL pages, reload/Back/Forward, invalid/missing/duplicate-first cases,
  no learner controls, normal no-flag behavior and actual returned-plan/source/DOM match.
- 1440/768/390/320, long text, actual zero/one/many items, every control reachable,
  source/visual order, repeated decoration/assets, real loading/error/Retry.
- Actual approved image loading/alt/focus/contrast, screen-reader/keyboard/zoom/reflow,
  reduced-motion/forced-color and remote-shell access separately.
- Clearly distinguish controlled plans, native DOM checks, actual HTTP and actual provider
  evidence. No fresh ALM/Gemini certification from static designs or substituted clients.

Exit: explicit user-reviewed acceptance with remaining limits, no automatic deployment/push.

## 6. Per-component implementation disposition

| Current/proposed component | Roadmap disposition |
| --- | --- |
| Original Hero, Cards, Columns | Preserve; not redesigned for the new composition |
| Learning Spotlight | Preserve single-feature semantics; provider-blocked |
| Learning Stats | M4 unchanged reuse |
| Continue Learning | M4 existing presentation extension |
| Recommended Learning | M5 provider gate; later presentation reuse, not fake population |
| Learning Path | Preserve detailed single-program contract/selection rules |
| Skills Development | Later scoped M4 visual placement; evidence unchanged |
| Explore Categories | Later scoped M4 course-taxonomy treatment; not cohort filters |
| Achievements | Later scoped M4 placement; explicit records/nonofficial notices |
| Personalized Hero Carousel | M1-M3 new mandatory EDS contract and page-owned placement |
| Cohort Course Outline | M5 new contract, G5 blocked |
| Learning Paths Gallery | M5 new multiple-program summary contract |
| Cohort Discovery | M5 new cohort/provider contract, G5 blocked |
| Sidebar/navigation | M2 page-shell component, not a Gemini block |

## 7. Exact recommended Phase 24 scope

Subject to explicit G1/G2/G4 approval:

1. Implement only the scoped responsive shell/navigation and mandatory
   `personalized-hero-carousel` through the existing pipeline.
2. Use approved current synthetic role/activity/award facts and the reviewed Hero
   projection; retain truthful neutral/text-first behavior without artwork/destinations.
3. Integrate the six-total/one-plus-five composition budget and approved optional
   canonical-order policy deliberately, retaining safe error/empty and legacy contracts.
4. Reuse Stats unchanged and extend the existing Continue Learning adaptive presentation;
   wire real optional media/actions only if G3 actually supplies them.
5. Run focused/full regressions and unintercepted native acceptance with evidence-layer
   separation, old coverage retained and normal My Hub unaffected.

Acceptance targets wireframe state C, not the blocked curriculum-ready state A or
new-Gallery state B. Other selected existing blocks retain their data/decorator behavior
and use the owned shell's source-ordered layout; further visual refinements are separate.

**Excluded:** Gallery/Outline/Discovery implementation, recommendation/feature-provider
activation, fabricated cohort/lesson/image/URL/rating data, new learner/catalog records,
new learner-selection endpoints, real ALM activation, remote shell replacement,
unapproved dependencies, deployment and push.

This is a recommendation, not authorization or work already in progress.

## 8. Phase 23 documentation validation and handoff

Check source/link existence, current registry names versus proposed candidates, consistent
dimensions and budgets across all three documents, evidence labels and absence of
selection UI. Compare existing file hashes before/after. Only three new Markdown files
may enter the frontend commit; no existing file or backend path should change.

No application regression/build/API/provider run is required to validate these Markdown
documents. Existing repository-required precommit lint is separate from application
acceptance. Preserve previous blocked/unknown results rather than relabel them.

**Stop after design-document review. No Phase 24 work has begun.**
