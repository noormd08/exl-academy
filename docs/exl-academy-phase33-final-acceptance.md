# Phase 33 - Final mock POC acceptance

Evidence date: 2026-12-07 UTC. Synthetic-data POC only.

**Decision: CONDITIONALLY READY - SPECIFIC ISSUES REMAIN.**

Ten fresh learner pages, two actual user-operated backend recovery cycles and four
isolated Outline examples passed their core checks. Exact responsive measurements,
advanced accessibility evidence and seven sandbox-blocked backend tests remain open.
Fresh external Adobe HTTP403 failures prevent full branded-shell acceptance.
No application defect requiring a Phase33 code change was confirmed.

## A. Git state

Both repositories started clean on `demo/clean-baseline-2026-12-04`, at the expected
commits. Branches, recent history, working trees, Phase32 documentation and shell
lifecycle implementation/tests were inspected before acceptance work.

| Repository | Initial commit | Final state |
| --- | --- | --- |
| Frontend | `34f4ae8aa5d4185ff63f197aefe9553f833258f0` | One local documentation-only commit containing this report and the updated runbook |
| Backend | `335f99bcb2344505fc81cb73187ab6f1ef79102c` | Same commit; no changes or backend commit |

Exact changed-file inventory: **two frontend documentation files**:

1. [This report](exl-academy-phase33-final-acceptance.md): fresh acceptance evidence,
   exceptions and readiness decision.
2. [Demo runbook](exl-academy-mock-poc-demo-runbook.md): current evidence link,
   verified user-operated recovery, stakeholder sequence and manual acceptance procedures.

The frontend commit subject is `docs: record final mock POC acceptance`. Its full
SHA and post-commit clean-tree checks are recorded in the delivery message. The
self-identifying lookup, without embedding a commit's own SHA inside its contents, is:

```sh
git log -1 --format='%H %s' -- docs/exl-academy-phase33-final-acceptance.md
```

Recovery branch `backup/pre-cleanup-2026-12-04` is preserved in each repository:
frontend `96bc0cd3798ff500500448cfed97223e41ec85f3`;
backend `cc546c9cd265bb886e2a3ca5ccb3589d0cbd04da`.
No reset, stash, cleanup of user changes, dependency installation, push or deployment.
No environment files, credentials, raw source captures or generated files are included.

## B. Responsive evidence

Existing project/browser tooling was inspected. There is no configured browser/
accessibility runner, and the permitted native tools cannot set or report exact CSS
viewport metrics. Browser scripting is restricted; no alternative scripting/CDP
route or new package was used. The user chose the documented manual procedure.

| Requested CSS viewport | Actual measured CSS viewport | Browser/version | Required target | Screenshot path | Result |
| --- | --- | --- | --- | --- | --- |
| 320x740 | Unknown | Native tool; version unavailable | Heavy My Hub + Outline | Not captured at this size | NOT VERIFIED |
| 360x800 | Unknown | Native tool; version unavailable | Heavy My Hub + Outline | Not captured at this size | NOT VERIFIED |
| 390x844 | Unknown | Native tool; version unavailable | Heavy My Hub + Outline | Not captured at this size | NOT VERIFIED |
| 430x932 | Unknown | Native tool; version unavailable | Heavy My Hub + Outline | Not captured at this size | NOT VERIFIED |
| 768x1024 | Unknown | Native tool; version unavailable | Heavy My Hub + Outline | Not captured at this size | NOT VERIFIED |
| 1024x768 | Unknown | Native tool; version unavailable | Heavy My Hub + Outline | Not captured at this size | NOT VERIFIED |
| 1280x800 | Unknown | Native tool; version unavailable | Heavy My Hub + Outline | Not captured at this size | NOT VERIFIED |
| 1440x900 | Unknown | Native tool; version unavailable | Heavy My Hub + Outline | Not captured at this size | NOT VERIFIED |

Current-viewport native screenshots were returned as chat attachments, not exported
filesystem paths. They demonstrate observed content/focus only; screenshot pixels,
cropping and CSS breakpoints are not actual viewport measurements. They do not prove
overflow-free layouts, all-ten desktop acceptance or any requested size.

Runbook section9 supplies a reproducible browser-UI procedure: measured dimensions,
all ten learners at desktop, each observed composition, heavy content at every size,
Hero/navigation/card checks and all required Outline states. Missing measurements
remain NOT VERIFIED, not waived or reported as passes.

## C. Accessibility evidence

Environment: macOS, existing native browser tools; exact browser version unavailable.

| Check | Fresh result | Evidence/limit |
| --- | --- | --- |
| Automated accessibility scan | NOT VERIFIED | No permitted existing scanner executed; violation count/severity unknown, not zero |
| Computed rendered contrast | NOT VERIFIED | No actual foreground/background color pairs or ratios measured |
| 200% browser zoom | NOT VERIFIED | No supported zoom operation available/executed |
| Enabled reduced motion | NOT VERIFIED | Preference was not activated; source media queries are not testing |
| Actual screen-reader session | NOT VERIFIED | No VoiceOver/NVDA session operated; snapshots are not screen-reader certification |
| Native keyboard interactions | PASS, limited scope | Enter/Space/Tab/Shift+Tab/Escape behavior below, at unknown current viewport |
| Current-viewport focus visibility | Observed | Outline disclosure focus ring visible in native screenshot; contrast not measured |

Fresh keyboard observations:

- Outline: Enter opened orientation; Tab then Space opened guided exercises while
  orientation stayed open. Shift+Tab then Enter closed only orientation.
- Guided section remained35% while its children showed20% and70%; a completed item
  with null progress stayed completed with "Progress unavailable", not invented100%.
- Developer Show more revealed the static known-empty fourth section. HR Show more
  revealed static unknown child details without a button or fabricated progress bar.
  Show fewer retained focus on its replacement control.
- Six H3 disclosure buttons had valid `aria-controls` panel references and unique
  document IDs. Reload restored six collapsed controls and two Show more controls.
  Collapsed items disappeared from the accessible snapshot; native hidden-panel and
  focus behavior also have focused unit coverage.
- UX Hero: Next Enter moved to page2/accessibility25%; Next Space moved to page3/
  program41.67%. Tab reached pagination; Enter returned to page1/Figma50%. Boundary
  disabled states and status text changed correctly; actual spoken announcements
  were not tested.
- Local Navigation Space opened its named dialog and focused Close. Escape closed
  it and returned focus to Navigation. This is current-mode behavior, not breakpoint
  transition verification.
- Real failed backend Retry retained focus after Enter and Space, across two cycles.

Runbook section9 contains separate existing-tool scan, computed contrast, browser-
menu zoom, enabled-motion-preference and actual screen-reader procedures. No WCAG
compliance or screen-reader certification is claimed.

## D. Actual backend outage and recovery

The user confirmed the running POC terminal, ownership, command and ability to
restart before each stop. The agent did not kill, restart or replace either service.
The terminal owner used Control+C and this existing backend command:

```sh
cd /Users/raghavaraju.sudarshan/CODE/PLS_POC/exl-academy-backend
MOCK_FOR_YOU_PORT=9081 npm run start:mock-for-you
```

`lsof -nP -iTCP:9081 -sTCP:LISTEN` and `lsof -a -p <PID> -d cwd -Fn`
confirmed current listeners/cwd. Frontend PID25028/port3000 stayed running.

| UTC checkpoint | Actual evidence | Result |
| --- | --- | --- |
| 19:21:36 baseline | Backend PID24894 in backend cwd; Manager003 ready, six loaded sections, zero omissions | PASS |
| 19:24:13 first stop | User Control+C; port9081 had no listener. Same Manager URL reload produced `ERR_CONNECTION_REFUSED` at19:24:12.812 | PASS |
| 19:24:30.042 failed Retry | Native Enter produced another actual refusal; one truthful alert/Retry, zero EDS, not busy, Retry focus retained | PASS |
| 19:25:26 first restart | User restarted; new PID24352. Enter Retry on unchanged003 URL recovered correct0% program Hero and five loaded sections, zero omissions | PASS |
| 19:26:16 learner switch |003 ->001 rendered Developer40%/45% courses and57.5% program, not stale Manager data | PASS |
| 19:27:44 second stop | User approved another cycle and pressed Control+C; no9081 listener. Reload001 refused at19:27:44.698 | PASS |
| 19:27:56.841 failed Retry | Space Retry actually refused again, retained focus and showed no fabricated EDS content | PASS |
| 19:28:23 second restart | User restarted; new PID26896. Space Retry on unchanged001 URL recovered correct Developer content, five loaded sections, zero omissions | PASS |
| 19:55:01 final service check | Backend26896/9081 and frontend25028/3000 still listening in their correct repositories | PASS |

These are real browser network failures and terminal restarts, not injected UI
errors. Connection refusal has no HTTP response status. Before each stop the page
was already ready; refresh while stopped also tested unavailability before the new
page load. This is not a new automatic backend-health monitor.

Manager's recovered optional plan differed validly from its earlier six-section
plan; old content was replaced, not retained as a fallback. Each checked failed Retry
reported one refusal and one UI error state. A full network-waterfall/listener
profiler was not available; no exhaustive no-duplicate-listener claim is made.
Existing controller/lifecycle tests provide separate regression evidence.

The seven denied listener unit tests in sectionH are still blocked. Success using
the user's existing terminal does not turn those failed tests into passes.

## E. Fresh external-shell diagnosis

Observed origins: local page `http://localhost:3000`; local synthetic backend
`http://127.0.0.1:9081`; remote shell `https://experienceleague-dev.adobe.com`.
Only sanitized IMS URL paths are retained; no token, cookie or session query values.

| Component | Local/external classification | Fresh behavior/impact | Result |
| --- | --- | --- | --- |
| Native synthetic My Hub | Local POC plus existing provider path | Ten correct ready pages despite later remote-shell failure | PASS core |
| Retained EDS decoration | Local POC | Exact observed main-block order/status and source content checked; maximum six | PASS core |
| Header | External Adobe dependency | Earlier shell present; at19:42:05 browser004 got403 for `/blocks/header/header.js`, dynamic import failed | BLOCKED branding |
| Footer | External Adobe dependency | Same browser load got403 for `/blocks/footer/footer.js`; not a successful footer lifecycle | BLOCKED branding |
| Footer CSS/fragment | External Adobe dependency | Safe public GET probes at19:40:27 returned403 for `/blocks/footer/exl-footer.css` and `/en/global-fragments/footer.plain.html` | BLOCKED external assets |
| Local block CSS/static content | Local POC | Native decorated/styled content and local HTML200 observed; no independent HTTP status capture for every local asset | PASS observed, not a complete asset audit |
| IMS-dependent behavior | Remote identity/CORS policy | Business002 console19:29:10.444: POST to `https://adobeid-na1-stg1.services.adobe.com/ims/check/v6/token` blocked, no Allow-Origin; status not exposed | NOT accepted; outside mock authentication |
| CSP | Browser-enforced existing policy | Business002 console19:29:10.187 blocked string evaluation because unsafe-eval is disallowed; exact caller unconfirmed | Policy limitation preserved |

The same safe public probe also returned403 for both remote JS modules. Those four
responses were HTML, with `Cache-Control: max-age=0` and `Access-Control-Allow-Origin: *`.
That header is an observed remote response, not a local CORS change. HTTP403 is an
access denial, not evidence that these module requests failed CORS. Exact denying
infrastructure/policy is unconfirmed.

Native004-010 reproduced module403/import failures while core content stayed ready.
Ordinary `/my-hub?rum=off` also reproduced header/footer403 at19:54:25.786/.798, so
this failure is not specific to synthetic composition. Earlier native shell presence
and later probe results describe different times/client state; earlier presence is
not proof that fresh remote requests still succeed. Later module denial also prevents
independently exercising downstream IMS/CSS/fragment loading on that normal route.

The earlier localhost footer404/`appendChild` failure was not observed in the checked
pre403 loads. Five unchanged lifecycle tests passed. Later upstream403 cannot prove
every downstream footer asset is healthy. No evidence justified another local fix:
no unsafe-eval allowance, wildcard local CORS, authentication bypass, proxy, copied
Adobe assets, fabricated successful shell or alternative identity/origin retries.
Core mock behavior is demonstrable; **full branded-shell acceptance is not claimed**.

## F. Fresh ten-learner generation matrix

Every row is a new Phase33 native observation, not copied from Phase32. All use the
existing configured default Gemini planner path, **not an injected deterministic
stub**. Outbound Google transport/model identity was not independently traced.

All rows reached ready through unchanged strict **page schema v2** validation,
had exactly one first `personalized-hero-carousel`, loaded local main blocks, no
learner selector, at most five optional blocks/six total, and zero omitted sections.
Version2 here is frontend acceptance evidence, not an independent raw HTTP capture.
Hero counts mean source cards; pagination need not expose all cards simultaneously.

Exact optional-name key: CL=`continue-learning`, LP=`learning-path`,
SD=`skills-development`, LS=`learning-stats`, A=`achievements`,
EC=`explore-categories`. Order below is actual DOM order after the mandatory Hero.

| Learner / role | Relevant current synthetic signals/content | Hero source cards | Actual optional order | Total sections | Core result |
| --- | --- | --- | --- | --- | --- |
| DEMO_USER_001 Developer | AEM declaration, AEM/AEP interests; React/AEM/platform goals; own40%/45% courses,57.5% program |3:2 courses +1 program | CL,SD,LS,EC |5 | PASS |
| DEMO_USER_002 Business | Marketo declaration/interests; segmentation/Excel goals;65%/30% courses,77.5% program |3:2 courses +1 program | CL,LP,SD,LS,EC |6 | PASS |
| DEMO_USER_003 Manager | Workfront declaration/proof; proofing/management goals; no started course, explicit0% enrolled program |1 program | LP,SD,LS,A,EC |6 | PASS |
| DEMO_USER_004 Data Scientist | Python/SQL/ML goals; SQL55%; completed Python evidence and explicit award |1 course | CL,SD,A,EC |5 | PASS |
| DEMO_USER_005 UX Designer | UX/Figma/accessibility interests/goals;50%/25% courses,41.67% program |3:2 courses +1 program | CL,LP,SD,LS,EC |6 | PASS |
| DEMO_USER_006 Marketing Specialist | Marketing/Experience Cloud signals; journey/campaign goals;35%/45% courses,39.17% program |3:2 courses +1 program | CL,LP,SD,LS |5 | PASS |
| DEMO_USER_007 Project Manager | Agile/Scrum/delivery; Scrum/stakeholder goals; zero started courses, explicit Agile award |1 explicit award | LS,A,SD,EC |5 | PASS |
| DEMO_USER_008 HR Professional | Talent/people analytics goals; no started course;16.67% program; recorded hours unavailable, not zero |1 program | LS,LP,SD,EC |5 | PASS |
| DEMO_USER_009 Cloud Engineer | AWS/Azure/DevOps; AWS/IaC/Azure goals;60%/35% courses,60% program |3:2 courses +1 program | CL,LP,SD,LS,EC |6 | PASS |
| DEMO_USER_010 New Joiner | Onboarding/foundations; onboarding/cloud goals;20% course, no enrolled program |1 course | CL,SD,EC |4 | PASS |

Summary: **10/10 core passes, eight distinct observed plans, four-six sections,
20 source Hero cards, zero omissions**. Shared compositions are legitimate. Recovery/
reload runs are additional observations, not forced into this one-run-per-learner
matrix. Manager's first recovery used LP,SD,LS,EC/five total instead of its initial
LP,SD,LS,A,EC/six.

Separate fresh in-process source/context checks covered all ten learners: top-level
and nested learner IDs stayed isolated; each enrollment `loId` resolved exactly once
in the existing catalog with matching joined ID/type; Hero source counts/types and
protected planner exclusions agreed. Profile declarations were not invented for
learners004-010; goals, interests, assessments and completion evidence remain distinct.
This local probe is not presented as ten independent native network-body captures.

Console classification: the earlier001-003 runs retained CSP/IMS limitations;
004-010 encountered fresh remote403. No parser/decorator failure was observed for
the ten valid local main compositions. Their core PASS is not a branding PASS.

Additional fresh checks:

| Scenario | Method and actual result |
| --- | --- |
| Missing learner query | Native explicit unknown/missing alert + one Retry; error state, not busy, zero EDS |
| Invalid DEMO_USER_999 | Same fail-closed native behavior; no claim of an independently observed HTTP404 |
| Back | From invalid through missing to010; correct New Joiner20% Hero/ready, no stale error |
| Forward | Through missing to999; correct one alert/Retry, zero stale New Joiner blocks |
| Failure -> another valid learner |999 ->001; exact Developer40/45/57.5% source cards, bounded loaded page, no alert |
| Reload | Same001 URL rendered correct source cards again |
| Normal My Hub, no demo flag | `/my-hub?rum=off` had empty main/no synthetic UI; source/unit tests separately cover request gating |
| Backend unavailable/restart | Two actual cycles in sectionD; same-route recovery and003 ->001 isolation |
| Invalid page response/HTML | Fresh focused controller/parser tests fail closed; no native response interception claimed |

## G. Course Outline acceptance

Route: `http://localhost:3000/course-outline-preview?rum=off`.
Four unchanged backend-produced templates derive from
`335f99bcb2344505fc81cb73187ab6f1ef79102c`, not newly invented curriculum.

| Approved synthetic example | Raw rows | Fresh result |
| --- | --- | --- |
| Developer, explicit web instance |10 | Four supplied section states100/35/0/null; separate curriculum title; completed/null item preserved; independent accordions and Show more/fewer work |
| New Joiner, no program enrollment |1 | Valid header-only empty explanation, no replacement curriculum |
| Developer, selection required |1 | Valid header-only selection-unavailable explanation, no inferred instance |
| HR, unavailable child details |10 | Supplied16.67% program; fourth section has null status/progress and unavailable children, static explanation, no invented toggle/bar |

Fresh focused frontend/backend tests revalidated the Phase28 contract: each raw row
has four direct DIV cells (content, named facts, child references, action); H2/H3/H4,
separate `Curriculum title`, exact IDs/parents/order/provenance, blank nullable facts,
safe escaping and rejection of malformed/unexpected markup. Approved action cells
remain empty; no links, media, navigation, fabricated progress or inferred completion.

Native checks in sectionC additionally verified all four loaded blocks, meaningful
heading/button structure, unique valid panel IDs, independent multi-open behavior,
known-empty versus unknown fourth sections and fresh default-collapsed reload.
The preview remains backend-owned, non-repeatable, planner-ineligible and absent from
live My Hub. It does not populate from a learner service/model or establish ALM
connectivity. Exact responsive and advanced accessibility checks are still unverified.

## H. Fresh regression results

Commands were executed in their respective repositories. Focused runs are subsets,
not additional unique tests to add to full-suite counts. Frontend/backend counts
are not combined.

Frontend:

```sh
node --experimental-default-type=module --test \
  test/exl-shell.test.mjs test/mock-learner-page.test.mjs \
  test/mock-my-hub-shell.test.mjs test/personalized-hero.test.mjs \
  test/course-outline.test.mjs
npm test
npm run lint
npm run build:json
```

| Frontend check | Result |
| --- | --- |
| Focused five files |95 passed;0 failed/cancelled/skipped/todo |
| Full suite |258 passed;0 failed/cancelled/skipped/todo |
| Lint | PASS; existing baseline-browser-mapping age advisory |
| JSON authoring build | PASS; three aggregates unchanged against starting commit |
| Native local EDS |10 learner pages + four isolated Outline states checked, separately from unit totals |

`build:json` aggregates authoring models; it is not a production bundle/build or
deployment. This vanilla EDS project has no production bundler configured.

Backend:

```sh
./node_modules/.bin/jest --runInBand --runTestsByPath \
  test/eds-block-planner.test.js test/eds-block-orchestrator.test.js \
  test/eds-html-renderer.test.js test/course-outline-integration.test.js \
  test/personalized-hero.test.js test/mock-learner-page.test.js \
  test/mock-curriculum.test.js \
  --json --outputFile "$TMPDIR/phase33-backend-focused.json"
npm test -- --runInBand --json --outputFile "$TMPDIR/phase33-backend-full.json"
npm run lint
npm run check:mock-catalog
npm run check:mock-activity
```

| Backend check | Result |
| --- | --- |
| Focused seven suites |546 passed;0 failed/skipped |
| Full24 suites,1322 attempted tests |1315 passed;7 failed, classified sandbox-blocked;0 skipped.23 suites passed,1 failed; command did not pass |
| Lint | PASS |
| Catalog validation | PASS:300 courses,30 programs,126 membership references |
| Supplemental activity validation | PASS:77 enrollments,23 goals,39 skill-evidence records,10 assessments,335 history events,84 sessions,4 awards,2 certificates |

All seven failures are unchanged `test/current-learner-server.test.js` listener
cases: one serving case, three host/origin/method guards, missing-token reporting and
two fake ALM401/403 cases. Every failure reported `listen EPERM: operation not
permitted 127.0.0.1`, followed by cleanup "Server is not running". They use fake
clients, not live ALM. No alternative listener tool/port was used to evade the denial.

No new tests or application fixes were necessary: the new failure was external403,
not a confirmed local defect. Existing tests were not rewritten, disabled or marked
passed to hide blocked results.

## I. Limitations and preservation

Open limitations:

- Every exact requested viewport, full-page overflow/breakpoint coverage and all-ten
  measured desktop baseline remain NOT VERIFIED.
- Automated scan/severity totals, rendered contrast,200% zoom, activated reduced
  motion and an actual screen-reader session remain NOT VERIFIED.
- Seven backend listener tests failed under sandbox policy; full backend suite is
  not green. Actual user-operated recovery is separate passing evidence.
- Fresh external403 prevents branded header/footer acceptance. Earlier CSP/IMS CORS
  symptoms remain unresolved; their exact upstream cause/caller is not proven.
- No complete request waterfall/listener profiler, independent per-learner raw page
  captures or independent outgoing Google model trace was performed.
- No live ALM, real learner data, signed-in identity flow, production integration,
  push or deployment was attempted. These are out of scope, not mock-data prerequisites.
- Existing private default-provider configuration was used without exposing it.
  No ALM credentials were needed or requested.

Preserved: all ten existing synthetic profiles,300/30 catalog and activity fixtures;
Phase27 dataset/projection; Phase28 contract; existing EDS blocks and Hero; Gemini's
names/order-only responsibility; mandatory first/unique Hero plus up to five optional
occurrences; six-section maximum; page API v2; URL-only selection; no demo selector;
Outline planner exclusion and absence from live composition; ordinary no-flag gating.
Only documentation changed. Backend, application sources, tests, dependencies,
security policies, model aggregates and recovery refs remain unchanged.

## J. Final readiness decision

**CONDITIONALLY READY - SPECIFIC ISSUES REMAIN**, for an internal synthetic mock POC
demonstration, not a fully branded or accessibility-certified production experience.

Evidence supporting the core demonstration: ten fresh source-backed native pages/
eight observed compositions, real two-cycle outage/recovery, URL/history/isolation
checks, four controlled Outline states, all258 frontend tests and546 focused backend
tests passing. No confirmed new local application defect remains.

Conditions must be disclosed: the eight unmeasured viewports and advanced accessibility
checks, seven sandbox-blocked backend tests, and current external403/CSP/IMS limits.
The runbook supports a repeatable demonstration without pretending those gaps passed
or adding an alternative shell architecture.

## K. Recommendation

Do not begin another feature or ALM phase. Complete the runbook's manual responsive/
accessibility sign-off in a supported environment; have the Adobe dependency owner
investigate the observed403/IMS behavior without weakening local security; run the
seven unchanged listener tests in a permitted operator/CI test environment.

Use the existing seven-step stakeholder sequence, explicitly disclose conditional
status and coordinate any live outage demonstration beforehand. Another implementation
phase is warranted only if those remaining checks identify a confirmed in-scope defect.
