# Phase 34 - Final mock POC sign-off and technical handover

Evidence date: 2026-12-08 UTC. Internal, synthetic-data Audience of One POC only.

**CONDITIONALLY READY - EXTERNAL OR ENVIRONMENT SIGN-OFF REMAINS.**

Basic working core verification is complete: ten fresh learner pages, four isolated
Outline examples, frontend regressions and the entire backend suite passed. The
seven formerly blocked listener cases passed in the user's authorized terminal.
No application correction was necessary.

The user explicitly selected finalization with gaps and requested basic working core
verification only. Exact responsive and advanced accessibility checks are therefore
deferred/NOT VERIFIED, not silently passed or prerequisites imposed on this handover.
Their manual procedures remain available if broader sign-off is later required.

## A. Repository state

Both repositories were clean at the expected baseline, including after the session
pause, on `demo/clean-baseline-2026-12-04`.

| Repository | Starting commit | Final state |
| --- | --- | --- |
| Frontend | `a27cf375eb9307d4ff9e56ef8d4560f508e4da8e` | One local documentation-only closeout commit |
| Backend | `335f99bcb2344505fc81cb73187ab6f1ef79102c` | Same commit; no backend changes or commit |

Changed-file inventory: exactly two frontend documents:

- [This sign-off report](exl-academy-phase34-final-signoff.md): evidence, individual
  listener results, external issue brief, technical ownership boundaries and decision.
- [Existing demo runbook](exl-academy-mock-poc-demo-runbook.md): current evidence,
  operator test commands, precise optional browser procedures and stakeholder handover.

The local commit subject is `docs: finalize mock POC sign-off and handover`. The
delivery receipt records its full SHA and post-commit working-tree status. Identify
the commit containing this document with:

```sh
git log -1 --format='%H %s' -- docs/exl-academy-phase34-final-signoff.md
```

Recovery branch `backup/pre-cleanup-2026-12-04` remains preserved:
frontend `96bc0cd3798ff500500448cfed97223e41ec85f3`;
backend `cc546c9cd265bb886e2a3ca5ccb3589d0cbd04da`.
No reset, stash, discarded user changes, dependency installation, push or deployment.
No environment files, private values, credentials or raw captures are included.

## B. Responsive sign-off

The approved native tools provide navigation, snapshots, keyboard interaction and
screenshots, but no direct CSS viewport resize/measurement facility. Browser scripting
is restricted; no workaround or new automation package was used. No actual browser
measurements were supplied by the operator. Backend Node version/test output is not
browser evidence. The user directed core-only closeout instead of further verification.

| Requested CSS size | Actual measured CSS size | Browser/version | Required target | Exact-size screenshot path | Outcome |
| --- | --- | --- | --- | --- | --- |
| 320x740 | Unknown | Not supplied | My Hub + four Outline states | Not captured | NOT VERIFIED / deferred |
| 360x800 | Unknown | Not supplied | My Hub + four Outline states | Not captured | NOT VERIFIED / deferred |
| 390x844 | Unknown | Not supplied | My Hub + four Outline states | Not captured | NOT VERIFIED / deferred |
| 430x932 | Unknown | Not supplied | My Hub + four Outline states | Not captured | NOT VERIFIED / deferred |
| 768x1024 | Unknown | Not supplied | My Hub + four Outline states | Not captured | NOT VERIFIED / deferred |
| 1024x768 | Unknown | Not supplied | My Hub + four Outline states | Not captured | NOT VERIFIED / deferred |
| 1280x800 | Unknown | Not supplied | My Hub + four Outline states | Not captured | NOT VERIFIED / deferred |
| 1440x900 | Unknown | Not supplied | My Hub + four Outline states | Not captured | NOT VERIFIED / deferred |

Current-viewport native screenshots were returned in chat, without exported filesystem
paths. They support content/focus observations only, not a measured desktop baseline,
breakpoint transitions or overflow-free acceptance at any requested size.
No screenshot dimensions, cropping or device-pixel ratio were substituted for CSS metrics.

Runbook section9 gives the operator procedure: open approved DevTools, enable Responsive
mode, enter exact dimensions, confirm actual top-page CSS metrics, reload, inspect the
entire page, capture actual evidence and repeat. It covers all ten learners at desktop,
heavy/distinct compositions and all four Outline examples at all eight sizes.

## C. Accessibility sign-off

| Area | Phase34 result | Evidence/limit |
| --- | --- | --- |
| Native keyboard/core controls | PASS, checked sequences only | Current unmeasured viewport; observations below |
| Visible focus | Observed | Disclosure and Retry focus rings captured; contrast not measured |
| Automated accessibility audit | NOT VERIFIED / deferred | No approved existing scanner executed; count/severity unknown, not zero |
| Computed rendered contrast | NOT VERIFIED / deferred | No measured foreground/background pairs or ratios |
| 200% zoom/reflow | NOT VERIFIED / deferred | Zoom was not activated/tested |
| Enabled reduced motion | NOT VERIFIED / deferred | Preference was not enabled/tested |
| Actual screen-reader session | NOT VERIFIED / deferred | No VoiceOver/NVDA session conducted; no certification |

Fresh native sequences:

- Developer Hero: Enter Next moved40% course ->45% React course; Space Next moved
  to57.5% program. Boundary disabled states and status text changed. Tab reached
  pagination; Enter returned to page1/40%. No spoken announcement was verified.
- Local Navigation: Space opened the named dialog with Close focused; Tab moved to
  My Hub, Tab wrapped to Close, Shift+Tab wrapped back, Escape returned to Navigation.
  The checked modal sequence was escapable, not an inescapable keyboard trap.
- Outline: Enter opened orientation; Tab/Space opened guided exercises independently.
  Shift+Tab/Enter closed only orientation. H4 items and a completed/null-progress
  item remained truthful; parent35% was not averaged from child20%/70%.
- Both Show more/fewer controls worked and retained focus. Developer known-empty and
  HR unknown-detail sections stayed static, without fabricated toggles/progress.
- DOM guards verified four loaded examples, valid unique control/panel IDs, five
  native-hidden collapsed panels while another was open, then six hidden collapsed
  panels after reload. Both previews returned to their initial Show more state.
- On the invalid999 URL, Enter Retry at05:37:14.048 and Space at05:37:17.633 retained
  actual button focus, one alert/Retry, zero EDS and not-busy state. This is a genuine
  invalid-input error, not a new simulated backend-outage claim.

Fresh controller/contract tests provide separate coverage for malformed content,
hidden panels, stale/cancelled responses and focus not being stolen from another control.
Runbook section9 includes an optional supported VoiceOver/Safari procedure, an existing-
tool scan procedure, computed contrast thresholds, explicit zoom and preference steps.

## D. Backend listener-test closure

Source inspected: [seven cases](../../exl-academy-backend/test/current-learner-server.test.js)
and [legacy local server](../../exl-academy-backend/scripts/local-demo-server.js).
Each test creates a real ephemeral `127.0.0.1` listener using port0, stubs outbound
fetch with fake responses, and awaits server close in cleanup. It does not start the
ALM demonstration service or require real credentials. Port9081 was not repurposed.

Original Phase33 failure for **each** case: setup `listen EPERM: operation not
permitted 127.0.0.1`, followed by cleanup `Server is not running`, before successful
execution of the intended assertions.

Retry environment: the user's authorized macOS development terminal, backend cwd,
**Node v20.20.2**. The user supplied all seven named passing lines, focused/full
summaries and exit codes. A second message added detail to the same results; runs
are counted once per command, not twice.

| Exact test name | Expected behavior | Actual authorized-terminal result |
| --- | --- | --- |
| serves a responsive loopback endpoint and ignores client identity and credentials |200, fake server-owned identity, private/no-store, no token leak | PASS |
| rejects disallowed hosts, origins or methods before ALM ({"Host":"attacker.example"} GET) | Reject disallowed request before mocked outbound fetch | PASS |
| rejects disallowed hosts, origins or methods before ALM ({"Origin":"https://attacker.example"} GET) | Reject disallowed request before mocked outbound fetch | PASS |
| rejects disallowed hosts, origins or methods before ALM ({} POST) | Reject method before mocked outbound fetch | PASS |
| reports a missing token clearly without calling ALM |503/ALM_NOT_CONFIGURED; no fetch | PASS |
| preserves ALM 401 as an explicit HTTP error | Fake401/ALM_TOKEN_INVALID, private/no-store | PASS |
| preserves ALM 403 as an explicit HTTP error | Fake403/ALM_FORBIDDEN, private/no-store | PASS |

Actual commands, from the backend repository:

```sh
node --version
./node_modules/.bin/jest --runInBand \
  --runTestsByPath test/current-learner-server.test.js --verbose
printf 'LISTENER_EXIT=%s\n' "$?"
npm test -- --runInBand
printf 'FULL_EXIT=%s\n' "$?"
```

- Focused: **1 suite,7/7 tests passed**,0 failed/skipped;9.736s; `LISTENER_EXIT=0`.
- Full: **24 suites,1322/1322 tests passed**,0 failed/skipped;12.583s; `FULL_EXIT=0`.
- No cleanup error/open-handle warning appeared in the supplied results; each source
  fixture awaits close. Specific OS-assigned ephemeral port numbers were not captured.
- Expected negative-path ALM diagnostics and disabled-public-endpoint warnings inside
  passing tests are not evidence of live ALM access or a failed mock POC.

**The seven-test acceptance gap is closed**, without modifying tests, server code or
security policy. This is operator execution evidence, not an agent-sandbox listener
pass or a claim that sandbox permissions changed. No denied listener operation was
retried through another agent execution tool.

## E. Adobe environment issue handover

### Unsubmitted technical brief

Intended reviewer: the actual Adobe development-environment/shell/IMS owner, to be
identified through the team's normal process. No individual owner, accepted issue,
ticket, external submission or permanent resolution is asserted.

Affected routes:

- Synthetic: `http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_001&rum=off`
  and the other nine learner URLs.
- Ordinary: `http://localhost:3000/my-hub?rum=off`.
- Remote shell origin: `https://experienceleague-dev.adobe.com`.

The [historical Phase33 report](exl-academy-phase33-final-acceptance.md) records
HTTP403 for the resources below on2026-12-07, including browser module-import failures
on ordinary and synthetic routes. **Phase34 did not reproduce those403 responses**:

| Resource under the remote shell origin | Phase34 UTC response observation | HTTP / content type |
| --- | --- | --- |
| `/blocks/header/header.js` |05:27:17 |200, text/javascript |
| `/blocks/footer/footer.js` |05:27:27 |200, text/javascript |
| `/blocks/footer/exl-footer.css` |05:27:48 |200, text/css |
| `/en/global-fragments/footer.plain.html` |05:27:42 |200, text/html |

One ordinary safe GET per resource, without identity/origin/authentication overrides,
discarded response bodies and retained only sanitized headers. All four responses
had `Access-Control-Allow-Origin: *`; `Cache-Control` was must-revalidate/max-age
197,189,169,175 respectively. These are observed **remote** headers, not a local CORS
change. Correct native header/footer content was present in the checked Phase34 pages.
Current200 does not identify why earlier requests were denied or establish reliability
across future environments.

Fresh remaining symptoms:

| Finding | Sanitized evidence | Classification / impact |
| --- | --- | --- |
| CSP string-evaluation block | Synthetic001 console05:25:37.629; ordinary route05:37:49.137: unsafe-eval is not allowed by existing script policy | Browser-enforced policy; exact calling script/stack unconfirmed. Core still rendered |
| IMS CORS failure | Synthetic001 console05:25:36.728; ordinary05:37:49.379: localhost:3000 -> POST `https://adobeid-na1-stg1.services.adobe.com/ims/check/v6/token`; no Allow-Origin, net::ERR_FAILED | Remote identity/CORS integration; HTTP status not exposed. No signed-in behavior accepted |
| Earlier resource403 | Phase33 dated403/import-failure evidence, now four200 observations | External access/intermittence remains unexplained; not attributed to an invented local defect |

No query values, cookies or session identifiers are retained here. The browser tool's
epoch-like requestFailed timestamp was not used as a real event clock; console UTC
timestamps above are the recorded observations.

Local work already complete: [shared lifecycle helper](../scripts/utils/exl-shell.js),
[header wrapper](../blocks/header/header.js), [footer wrapper](../blocks/footer/footer.js)
and serial header/footer awaits in [page bootstrap](../scripts/scripts.js). The helper
captures the correct host event before invocation, holds the remote asset base through
completion, bounds waiting to15 seconds and restores/cleans up in finally. All five
unchanged lifecycle regression cases passed. No wrong-origin footer404/appendChild
failure was observed in the Phase34 checks.

External review requested, not remediation authorized by this phase:

1. Correlate historical403 and current200 UTC/resource observations with environment/
   edge/access logs; establish the supported public development-shell availability.
2. Identify the actual script invoking string evaluation and the compatible supported
   integration. Do not prescribe unsafe-eval or weaken local CSP.
3. Determine whether anonymous localhost development is expected to initialize this
   staging IMS endpoint and what supported environment behavior is intended. Do not
   bypass authentication, proxy it or broaden CORS from this POC.
4. Confirm the appropriate owning team and repeat checks there if broader shell
   acceptance is desired. No credentials or real learner data are needed for core POC.

## F. Fresh ten-learner verification

All rows are new Phase34 native runs, not copied from Phase33. All reached ready
through unchanged strict **page API v2** validation, with one first Hero, loaded local
blocks, no learner selector, zero omissions and the existing six-section maximum.
This is frontend envelope acceptance, not independent per-learner raw HTTP-body capture.

Optional-name key: CL=`continue-learning`, LP=`learning-path`,
SD=`skills-development`, LS=`learning-stats`, A=`achievements`,
EC=`explore-categories`. Order is after the mandatory `personalized-hero-carousel`.

| Learner / role | Fresh source context/content | Hero source cards | Actual optional order | Total | Core |
| --- | --- | --- | --- | --- | --- |
| DEMO_USER_001 Developer | AEM declaration/interests; React/AEM/platform goals;40%/45% courses,57.5% program |3:2 courses +1 program | CL,SD,LS,EC |5 | PASS |
| DEMO_USER_002 Business | Marketo declaration/interests; segmentation/Excel goals;65%/30% courses,77.5% program |3:2 courses +1 program | CL,LP,SD,LS,EC |6 | PASS |
| DEMO_USER_003 Manager | Workfront declaration/proof; proofing/management goals; no started course, explicit0% enrolled program |1 program | LP,SD,LS,EC |5 | PASS |
| DEMO_USER_004 Data Scientist | Python/SQL/ML goals;55% SQL course; explicit completed Python award |1 course | CL,SD,A,LS |5 | PASS |
| DEMO_USER_005 UX Designer | Figma/accessibility goals;50%/25% courses,41.67% program |3:2 courses +1 program | CL,LP,SD,LS |5 | PASS |
| DEMO_USER_006 Marketing Specialist | Journey/campaign goals;35%/45% courses,39.17% program |3:2 courses +1 program | CL,LP,SD,LS |5 | PASS |
| DEMO_USER_007 Project Manager | Scrum/stakeholder goals; no started courses; explicit Agile award, no invented Hero percentage |1 explicit achievement | LP,SD,A,EC |5 | PASS |
| DEMO_USER_008 HR Professional | Talent/people analytics goals; no started course;16.67% program; hours unavailable, not zero |1 program | LP,SD,LS,EC |5 | PASS |
| DEMO_USER_009 Cloud Engineer | AWS/IaC/Azure goals;60%/35% courses,60% program |3:2 courses +1 program | CL,LP,SD,LS |5 | PASS |
| DEMO_USER_010 New Joiner | Onboarding/cloud goals;20% course; no enrolled program |1 course | CL,SD,EC |4 | PASS |

Result: **10/10 core passes, seven distinct observed plans, four-six total sections,
20 source Hero cards, zero omissions**. Shared layouts are legitimate; no mapping was
hardcoded. HR was observed planning before becoming ready, not a persistent failure.
Source card counts need not equal simultaneously visible paginated cards.

Separate fresh pure local context/API and Hero projection checks verified ten contexts,
all81 activity joins resolving exactly one catalog item with correct joined ID/type,
selected learnerId scoping and20 source cards. Profiles and displayed role/progress
agreed; declarations were not fabricated for learners004-010.

Provider distinction:

- Native pages used the existing configured default Gemini planner path, not injected
  deterministic test clients.
- Actual outgoing Google request/model transport was **not independently traced**.
- Unit tests use fake clients; the pure source probe invokes no provider/network.
  Neither is substituted for native generation evidence.

Fresh basic flow checks: invalid999 failed closed with one alert/Retry and zero EDS;
Enter/Space retained focus; Back restored010/20%; Forward restored the correct error;
ordinary no-flag My Hub retained empty main/no synthetic UI; final001 returned correct
40/45/57.5% cards with no stale learner/error state. Missing-input/malformed-response/
cancellation cases also retain fresh unit coverage. New service-stop cycles were not
needed: the runbook preserves the two genuine Phase33 user-operated recovery cycles
as dated historical evidence, not newly executed Phase34 tests.

Every valid native run retained CSP/IMS console symptoms, but no unexpected local
parser/decorator validation failure was observed. Core PASS is not IMS/shell sign-off.

## G. Cohort Course Outline verification

Preview: `http://localhost:3000/course-outline-preview?rum=off`.
The four unchanged inert examples contain backend-produced Phase28 output from
`335f99bcb2344505fc81cb73187ab6f1ef79102c`; no curriculum records were added.

| Existing example | Raw rows | Fresh result |
| --- | --- | --- |
| Developer, explicit web instance |10 | Populated57.5% program; source sections100/35/0/null; known-empty fourth section; completed/null item preserved |
| New Joiner, no enrolled program |1 | Valid header-only empty explanation, no invented structure |
| Developer, selection required |1 | Valid header-only selection-unavailable explanation, no inferred instance |
| HR, unknown child details |10 |16.67% program; unknown fourth-section detail stays static/null, without a fake toggle or progress bar |

Fresh tests revalidated the four direct DIV cells per raw row (content, facts, child
references, action), H2/H3/H4, separate `Curriculum title`, exact IDs/parents/order/
provenance, nullable values, escaping and malformed/unsafe content rejection.
Native keyboard/panel/disclosure/reload checks are listed in sectionC.

The [parser](../scripts/course-outline-contract.js),
[decorator](../blocks/cohort-course-outline/cohort-course-outline.js) and
[approved preview](../drafts/course-outline-preview.html) remain unchanged.
The block stays backend-owned, non-repeatable, planner-ineligible and absent from live
My Hub. Static preview population uses no learner API/model and proves no ALM access.

## H. Regression results

Operator listener/full-backend commands and individual outcomes are in sectionD.
The agent also ran the following existing commands; no packages were installed.

Frontend:

```sh
node --experimental-default-type=module --test \
  test/exl-shell.test.mjs test/mock-learner-page.test.mjs \
  test/mock-my-hub-shell.test.mjs test/personalized-hero.test.mjs \
  test/course-outline.test.mjs
npm test
npm run build:json
npm run lint
```

| Frontend check | Passed | Failed | Skipped/cancelled | Notes |
| --- | --- | --- | --- | --- |
| Focused five files |95 |0 |0 | Agent Node v20.20.2 |
| Full suite |258 |0 |0 | Focused tests are a subset, not additional unique tests |
| Lint | PASS |0 | Not applicable | Existing baseline-browser-mapping age advisory only |
| JSON authoring build | PASS |0 | Not applicable | All three aggregates unchanged |

Backend agent commands:

```sh
./node_modules/.bin/jest --runInBand --runTestsByPath \
  test/eds-block-planner.test.js test/eds-block-orchestrator.test.js \
  test/eds-html-renderer.test.js test/course-outline-integration.test.js \
  test/personalized-hero.test.js test/mock-learner-page.test.js \
  test/mock-curriculum.test.js \
  --json --outputFile "$TMPDIR/phase34-backend-focused.json"
npm run lint
npm run check:mock-catalog
npm run check:mock-activity
```

| Backend check | Result / execution environment |
| --- | --- |
| Focused planner/handler/renderer/Hero/Outline |546 passed,0 failed/skipped; agent |
| Seven listener cases |7 passed,0 failed/skipped; authorized operator |
| Full backend suite |1322 passed,0 failed/skipped;24 suites; authorized operator |
| Lint | PASS; agent |
| Catalog | PASS:300 courses,30 programs,126 membership references |
| Supplemental activity | PASS:77 enrollments,23 goals,39 skill records,10 assessments,335 history events,84 sessions,4 awards,2 certificates |

Focused/backend operator runs are subsets of the full1322, not added totals. Frontend
and backend counts are not combined. No currently executed test failed or was hidden/
rewritten/skipped to obtain a pass. Browser checks deferred in B/C were **not executed**,
not zero-finding scans. Production bundling/deployment was not executed: `build:json`
is authoring-model aggregation, not a production bundle; this is native vanilla EDS.

## I. Security and architecture preservation

Only documentation changed. Existing application sources, test implementations,
dependencies/lockfiles, fixtures, catalog, Phase27 curriculum projection/dataset,
Phase28 contract and generated models remain unchanged.

Technical flow for the next developer:

1. URL-only selection gates the local synthetic controller. See
   [frontend controller](../scripts/mock-learner-page.js) and
   [strict page client/parser](../scripts/mock-learner-page-api.js).
2. The backend [context API](../../exl-academy-backend/actions/mock-learner-context/api.js)
   loads validated local learner/activity/catalog data, not ALM records.
3. The [planner](../../exl-academy-backend/actions/eds-block-planner/service.js)
   chooses bounded eligible optional names/order through the configured provider.
4. The [orchestrator](../../exl-academy-backend/actions/eds-block-orchestrator/service.js)
   supplies source-backed semantic content; the
   [renderer](../../exl-academy-backend/actions/eds-html-renderer/service.js) produces
   validated escaped EDS HTML. The
   [page service](../../exl-academy-backend/actions/mock-learner-page/service.js)
   retains the version2 envelope and mandatory first/unique Hero.
5. Local EDS decorators render validated sections. The isolated Outline has its own
   approved raw contract, not another live My Hub composition path.

Preserved invariants: ten fictional learners; existing300/30 local catalog; synthetic
activity/curriculum only; no inferred enrollments or fabricated progress; backend-owned
content/HTML; names/order-only Gemini responsibility; one mandatory Hero plus at most
five optional occurrences; maximum six including indexed omissions; page v2; no learner
selector; Outline backend-owned/non-repeatable/planner-ineligible/outside live My Hub;
ordinary no-flag gating. The canonical learnerId/loId binding remains a source-derived
composite, not a persisted or ALM enrollment ID.

No new API, product feature, RAG, live ALM, real learner data, production authentication,
copied Adobe assets, proxy or deployment was introduced. CSP, strict local CORS and
authentication boundaries were not weakened. Existing private provider configuration
was neither exposed nor committed. No ALM credentials were requested.

## J. Final POC decision

**CONDITIONALLY READY - EXTERNAL OR ENVIRONMENT SIGN-OFF REMAINS.**

The requested basic working core is verified and reproducible: all ten fresh learner
pages, all four Outline states, controls/history/error recovery,258 frontend tests
and1322 backend tests passed. The seven listener failures from Phase33 are closed by
actual authorized-terminal execution. No confirmed critical core POC defect remains.

Broader responsive/accessibility certification and external IMS/CSP sign-off are not
claimed. The user explicitly deferred further browser verification; these gaps remain
visible without blocking the chosen core-only technical handover.

## K. Final handover

Use the [runbook](exl-academy-mock-poc-demo-runbook.md) for two-service startup, safe
availability checks, all ten URLs, the seven-step stakeholder sequence, isolated
Outline, exact listener commands, optional manual acceptance and coordinated recovery.
It does not require knowledge of the earlier phases or real ALM configuration.

| Item | Known ownership / status |
| --- | --- |
| Basic core verification and listener gap | Complete, with execution provenance above; no further core test requested |
| Exact responsive/advanced accessibility | Deferred at user direction; operator/reviewer not assigned; procedures available if broader acceptance is later wanted |
| Historical403/current200, remaining IMS/CSP | External environment/shell/identity owner must be identified by the team; sectionE is an unsubmitted technical brief |
| Independent outgoing Google transport proof | Not performed; no live-network certification inferred from configured-path/native or stub tests |
| Production/ALM/authentication | Explicitly out of scope, not requirements for this mock demonstration |

Keep the existing user-owned services running; never perform a surprise outage for
stakeholders. No additional implementation phase was started. Future changes require
a confirmed in-scope defect and focused regression evidence, not another feature phase.
