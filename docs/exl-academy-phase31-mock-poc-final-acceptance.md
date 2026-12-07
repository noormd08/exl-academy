# EXL Academy - Phase 31 mock POC final acceptance

**CONDITIONALLY READY - SPECIFIC ISSUES REMAIN.**
**Ten native synthetic learner pages rendered; exact responsive acceptance is NOT VERIFIED.**

Demo instructions: [mock POC runbook](exl-academy-mock-poc-demo-runbook.md).

## A. Project scope, Git and changes

The Audience of One POC uses ten fictional URL-selected learner profiles, the existing
local catalog/activity, bounded Gemini name/order planning, backend validation/rendering
and frontend EDS decoration. It is not a signed-in experience, live ALM integration,
real learner retrieval, production authorization or deployment.

The [Phase 30 acceptance](exl-academy-cohort-course-outline-phase30-acceptance.md) and
[live-readiness](exl-academy-cohort-course-outline-live-integration-readiness.md) remain
historical evidence. Their ALM authorization gates do not block this explicitly
mock-only project direction; no ALM work was undertaken to resolve them.

| Repository | Verified starting HEAD | Branch / initial tree |
| --- | --- | --- |
| Frontend | `137260de91834d3eba4ab271071c2bbb042456e2` | demo/clean-baseline-2026-12-04 / clean |
| Backend | `335f99bcb2344505fc81cb73187ab6f1ef79102c` | same branch / clean |

The final frontend hash/clean-tree check is in the handoff. Resolve this report's
commit using `git log -1 --format=%H -- docs/exl-academy-phase31-mock-poc-final-acceptance.md`.
Backend code/data/HEAD remain unchanged; no empty backend commit.

Four scoped frontend files:

| File | Change |
| --- | --- |
| [Page controller](../scripts/mock-learner-page.js#L63) | Two-line failed-Retry focus preservation, no page/content/selection contract change |
| [Page tests](../test/mock-learner-page.test.mjs#L394) | Two focused regression cases and local native-focus simulation |
| This report | Actual acceptance, matrices, commands, provenance and limitations |
| [Runbook](exl-academy-mock-poc-demo-runbook.md) | Safe startup, ten URLs, isolated Outline and demo/error procedures |

No user changes were discarded. No reset/stash/clean/amend, new package, fixture/catalog/
profile/activity/projection change, credential/raw ALM capture, push or deployment.

## B. Seven-stage generation evidence

| Stage | Current inspected/executed evidence |
| --- | --- |
| 1: URL selection | Native URLs DEMO_USER_001-010, correct Welcome role and no in-page selector; missing/invalid URL fails without choosing another learner |
| 2: context | [Four-dataset loader](../../exl-academy-backend/actions/mock-learner-context/api.js) and pure service; fresh all-ten contexts validated, exact learner IDs and every nested learnerId checked for isolation |
| 3: local matching/rules | Exact single-resolution LO references; started courses from activity, explicit source-ordered member paths/own activity, skills/goals/awards from supplied evidence and categories counted from local taxonomy; repeated deterministic stage output agrees |
| 4: planner | [planMyHubBlocks](../../exl-academy-backend/actions/eds-block-planner/service.js#L73) receives only bounded synthetic signals plus backend-ready descriptors; actual default native pages and separate explicitly labeled stub inspection below |
| 5: orchestration | Registry -> semantic handlers/source validation -> typed population -> escaped renderer -> independent raw comparison, all executed for ten current contexts |
| 6: Hero/envelope | Backend prepends one mandatory Hero; schema v2, optional v1, indexes/omissions/count <=6 validated; every native page had one first Hero, 0 omissions and 4-6 total rendered sections |
| 7: frontend | Inert grammar/schema validation, retained local module references, all selected data-block-name nodes loaded in observed order, ready/aria-busy=false; native role/content and source-only interactions checked |

Authorities: [Phase 28 contract](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-backend-contract.md),
[backend integration](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-backend-integration.md)
and [Phase 29 frontend](exl-academy-cohort-course-outline-frontend-integration.md).
Current [page service](../../exl-academy-backend/actions/mock-learner-page/service.js#L31)
still builds one context and uses existing stage contracts directly.

### Provider evidence and bounds

- First actual existing route request for Developer returned HTTP 200. Its exact
  six-key v2 body was independently reconstructed from current context + captured
  optional plan and matched every section/omission/HTML value.
- All ten native My Hub pages used the existing default backend path, not an injected
  provider stub. Nonempty availability invokes the configured Gemini client; that
  implementation has no canned/hardcoded layout fallback. Native observed arrays
  below were confirmed by ordered data-block-name DOM predicates, not guessed pixels.
- Outgoing Google transport/model identity was not separately instrumented. No key/
  environment value was exposed. A Node HTTP matrix attempt subsequently failed with
  sandbox connect EPERM to 127.0.0.1:9081. It was not retried through curl/CDP/languages.
  The user approved continuing with permitted native UI and in-process checks.
- A separate fresh all-ten **provider-stub** assertion probe captured the exact user
  payload keys learnerSignals/availableBlocks, protected-name exclusions, max five,
  no IDs/URLs/credential markers/raw history/catalog, then ran real local stages.
  Actual user JSON was 674-738 bytes, excluding static instructions/descriptors.
  This is not a claim that the complete provider request was that size.
- Signals preserve role/persona/interests, counts, optional declarations, goal themes,
  declared/assessment-backed evidence and latest supplied date. Bounds remain twenty
  strings/120 characters, persona 64. The model does not produce learner content or URLs.
- Invalid JSON/content/protected-name/over-five output is rejected; no stripping or
  fabricated fallback plan. Valid zero-optional inventory keeps Hero-only without a
  provider request, per the existing approved contract. Current ten contexts have
  optional sources, so their default provider path selects one to five.

No catalog matching is portrayed as an invented recommendation provider. Current
Spotlight/Recommendations remain blocked without their separately approved source.

## C. Fresh ten-learner validation

First observed native runs are recorded below. Every row had schema v2 accepted by the
existing client, one first Hero, 0 omissions, ordered loaded EDS nodes, no selector,
no planner/validation/decoration failure in the learning surface: **PASS at the available
unmeasured viewport**. Remote shell warnings and fixed-width limits are separate.

E/S/C below are explicit overall enrolled/started/completed counts, including programs.
No declared profile skill is inferred when absent.

| Learner / role | Relevant actual context/matching evidence | E/S/C | Hero source/cards | Actual native optional names in order | Sections |
| --- | --- | --- | --- | --- | ---: |
| [001 Developer](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_001&rum=off) | AEM declaration; AEM/AEP interests; React/AEM/Experience Platform goals; 2 started courses | 3/3/4 | 2 courses + 1 program = 3 | continue-learning, skills-development, learning-stats, explore-categories | 5 |
| [002 Business](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_002&rum=off) | Marketo declaration/interests; segmentation/Excel goals; 2 started courses and validated program path | 1/3/5 | 2 courses + 1 program = 3 | continue-learning, learning-path, skills-development, learning-stats, explore-categories | 6 |
| [003 Manager](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_003&rum=off) | Workfront declaration; proofing/management goals; no started course; explicit 0% enrolled program | 7/0/2 | 1 program | learning-path, skills-development, learning-stats | 4 |
| [004 Data Scientist](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_004&rum=off) | No profile skill declaration; Python/SQL/ML goals; own assessments and explicit Python award; SQL course started | 1/1/7 | 1 course | continue-learning, skills-development, achievements, learning-stats | 5 |
| [005 UX Designer](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_005&rum=off) | No profile declaration; UX/Figma/accessibility interests; Figma/accessibility goals; 2 started courses | 3/3/3 | 2 courses + 1 program = 3 | continue-learning, learning-path, skills-development, learning-stats, explore-categories | 6 |
| [006 Marketing Specialist](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_006&rum=off) | No profile declaration; Marketing/Experience Cloud interests; journey/campaign goals and own assessment | 3/3/3 | 2 courses + 1 program = 3 | continue-learning, learning-path, skills-development, learning-stats | 5 |
| [007 Project Manager](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_007&rum=off) | No profile declaration; Scrum/stakeholder goals; 8 courses + 1 program completed, explicit award | 0/0/9 | 1 explicit award fallback | learning-stats, achievements, skills-development, explore-categories | 5 |
| [008 HR Professional](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_008&rum=off) | No profile declaration; talent/people-analytics goals; no started course; 16.67% program; learning hours unavailable | 5/1/1 | 1 program | learning-path, skills-development, learning-stats, explore-categories | 5 |
| [009 Cloud Engineer](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_009&rum=off) | No profile declaration; AWS/Azure/DevOps interests; AWS/IaC/Azure goals; 2 started courses | 2/3/3 | 2 courses + 1 program = 3 | continue-learning, learning-path, skills-development, learning-stats, explore-categories | 6 |
| [010 New Joiner](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_010&rum=off) | No profile declaration; onboarding/cloud goals; 1 started course, no enrolled program | 1/1/0 | 1 course | continue-learning, skills-development, explore-categories | 4 |

There were **eight distinct initial native optional arrays**, not ten unique layouts.
Business/UX/Cloud share a composition but have different source content. Correcting an
invalid URL back to Developer produced another valid five-optional plan including
achievements; repeated AI output is not promised to be identical.

### Separate provider-stub results

The generic test stub chose the first five backend-available names in reverse order,
not a learner-ID layout map. Every test page had Hero +5, six sections, source/registry/
typed/raw/v2/frontend-envelope validation and exact learner isolation passing.
These arrays are **TEST STUB OUTPUT**, never substituted for the native results above.

| Learners | Test-stub optional names |
| --- | --- |
| 001, 010 | skills-development, continue-learning, learning-stats, columns, cards |
| 002, 004, 005, 006, 009 | learning-path, continue-learning, learning-stats, columns, cards |
| 003, 007, 008 | skills-development, learning-path, learning-stats, columns, cards |

All referenced LOs in those semantic outputs resolved once in the 300-course/30-program
catalog (11/9/9/9/9/9/9/7/8/2 distinct references by learner). Contexts and activity remain
independent; common catalog visibility does not create enrollments.

## D. Exact responsive acceptance

**NOT VERIFIED for every requested configuration on both routes.**
Available native tools do not set/report exact CSS viewport dimensions; browser script
execution is prohibited and no configured existing viewport runner is in this project.
No dependency, port/CDP/script workaround or screenshot/DPR inference was introduced.

| Requested CSS width x height | Actual CSS dimensions | My Hub | Outline | Fixed-size screenshot path |
| --- | --- | --- | --- | --- |
| 320 x 740 | Not measured | NOT VERIFIED | NOT VERIFIED | None |
| 360 x 800 | Not measured | NOT VERIFIED | NOT VERIFIED | None |
| 390 x 844 | Not measured | NOT VERIFIED | NOT VERIFIED | None |
| 430 x 932 | Not measured | NOT VERIFIED | NOT VERIFIED | None |
| 768 x 1024 | Not measured | NOT VERIFIED | NOT VERIFIED | None |
| 1024 x 768 | Not measured | NOT VERIFIED | NOT VERIFIED | None |
| 1280 x 800 | Not measured | NOT VERIFIED | NOT VERIFIED | None |
| 1440 x 900 | Not measured | NOT VERIFIED | NOT VERIFIED | None |

Current integrated-browser crops show readable role/title wrapping and controls in
captured areas, not global scrollWidth/full-page overflow or any fixed-size pass.
Browser engine/version and actual viewport/DPR were not exposed. Screenshots are chat
attachments/crops with no reusable filesystem path returned; none is fabricated here.
No unrelated old-route/phase screenshot was reused.

## E. Accessibility acceptance

Fresh native evidence:

- My Hub: one source Hero H1, source H2/H3 section/card hierarchy, meaningful native
  carousel controls, exact progress/score words, no learner selector.
- Developer Hero Enter/Space navigated 40% course ->45% React ->57.5% program.
  Activating Next remained focused at the boundary; Shift+Tab/Space Previous, Tab to
  pagination and Enter page1 preserved controls and exact source order/announcements.
- Project Manager Navigation Enter opened the named native dialog, focused Close,
  Tab/Shift+Tab moved through its actual controls, Escape closed/restored Toggle.
  The modal's contained focus is escapable, not an inescapable keyboard trap.
- Outline: native H2/H3/H4/buttons, existing aria-controls panel and unique document-ID
  target predicate; default collapse, independent toggles, hidden AX content, all eight
  controls in forward/reverse Tab order and Show more/fewer focus/order verified.
- Failed keyboard Retry focus defect fixed below; native Enter/Space now retain active
  Retry on repeated invalid URL error. Changed user focus is protected by regression.
- Visible focus/current-viewport source wrapping captured for Navigation, Hero and
  Outline; not a fixed-width or computed-contrast certification.

Automated accessibility scan, actual screen reader, computed-style contrast/target
rectangles, zoom, reduced-motion/forced-color emulation and all fixed sizes were
**not executed/NOT VERIFIED**. Source motion guards/native semantics are not those
measurements. No full WCAG, physical-device or screen-reader certification.
Remote shell/footer errors below prevent a clean whole-page semantic/visual claim.

## F. Course Outline remains isolated

Fresh [native preview](http://localhost:3000/course-outline-preview?rum=off) loaded the
four unchanged backend-produced templates. No model/learner service populates it.

| State | Fresh observation |
| --- | --- |
| Populated Developer | Separate program/curriculum titles; 57.5% program, 100/35/0/null sections; H4 completed100/completednull; guided20/70 does not aggregate parent35 |
| Empty New Joiner | Exact no-program message, H2 only; no fabricated curriculum/progress/control |
| Selection-unavailable Developer | Exact selection-required message, no ready rows or picker |
| HR unknown child detail | Show more exposes explicit unavailable completion/progress/child detail in a static section, no fake item/toggle/bar |

Native Enter/Space/Tab/Shift+Tab, independence, hidden AX content and disclosure passed;
reload restored the collapsed defaults. Focused frontend36/backend curriculum/rendering
checks validate exact four-DIV rows, IDs/parents/order, separate Curriculum title, escaping
and nullable semantics. No fixture, program data or projection changed.
Backend-owned/non-repeatable/planner-ineligible/absent-from-My-Hub remain enforced.

## G. Stability, errors and minimal remediation

| Scenario | Actual execution / result |
| --- | --- |
| Ten URL switches | PASS: correct role/source content and no previous learner data displayed |
| Back / Forward | PASS: 010 ->009 Cloud ready ->010 New Joiner ready |
| Reload | PASS: New Joiner stayed correct/ready; repeated Developer valid plan may differ |
| Missing/invalid URL | PASS native alert/Retry and zero EDS nodes, not default/fallback learner |
| Failure -> valid URL | PASS: correcting URL to001 restored Developer/ready and proper source cards |
| Backend/provider unavailable | PASS in injected unit/in-process tests, explicit503/error/Retry; actual backend stop/restart NOT VERIFIED |
| Malformed JSON/page/HTML | PASS existing fresh parser/controller/backend tests; no native network interception/injection claimed |
| Invalid planner | PASS protected names/over-five/content/JSON checks, no invented fallback |
| Cancellation/dispose/stale response | PASS fresh existing unit tests; no real concurrent interception/observer profiler claimed |
| Console/local asset errors | Remote-shell CSP/IMS CORS/404 warnings; local footer CSS failure and remote footer error observed, not concealed |

### Confirmed Retry defect and fix

Reproduction: invalid URL -> keyboard Enter on Retry -> returned error leaves active
focus on body. Loading hides/remounts the focused Retry control.
The [two-line controller fix](../scripts/mock-learner-page.js#L63) captures whether
Retry initiated with focus and restores it after failure only if activeElement is the
body. It does not focus on success, steal another control's focus, change URL/selection,
validate differently or fabricate data.

[Two regressions](../test/mock-learner-page.test.mjs#L394) cover native hiding/reset
simulation + restoration and no stealing user-selected focus during pending failure.
Controller24/full253/lint/JSON pass. Native invalid URL Enter and Space now show Retry
active. One new test-helper prefer-destructuring lint error was corrected; not a
pre-existing failure or weakened old test.

### Remaining remote-shell issue

The official shell intermittently reports:

- CSP blocking its unsafe-eval use and IMS check CORS failure.
- Aborted/404 local request to http://localhost:3000/blocks/footer/exl-footer.css.
- Remote footer decorateSocial/appendChild TypeError; occasionally Page Not Found in
  the footer rather than a complete branded footer.

These coexist with a valid synthetic learning surface. Existing shared header/footer
loaders and remote component contracts were inspected, not rewritten or replaced with
fake shell content. No unsafe CSP relaxation, auth workaround or unrelated redesign.
This is a known demonstration limitation requiring separately scoped shell acceptance.

### Timing and blocked tools

One first Developer curl request recorded time_total=3.033344 seconds (N=1), from HTTP
request through complete response receipt, using the existing default Gemini path.
It includes network/planning/rendering, not isolated model time or browser render time.
No average/load/production benchmark or ten-run performance claim.

Complete backend Jest attempted all24 suites: seven legacy tests failed on sandbox
listen EPERM plus cleanup "Server is not running". The separate Node HTTP matrix failed
on connect EPERM. User approved limited continuation; neither was worked around or
reported passed. Allowed native page checks are distinct from the denied Node probe.

## H. Fresh regressions and commands

Counts below are separate runner/probe results, not a combined unique total.

| Command/check | Passed | Failed / blocked | Skipped | Execution |
| --- | ---: | --- | ---: | --- |
| Backend focused six suites below | 508 | 0 | 0 | Passed |
| Backend npm test -- --runInBand --json --outputFile "$TMPDIR/phase31-backend-full.json" | 1315 | 7 Jest failures, classified sandbox BLOCKED | 0 | 23 suites passed,1 listener suite failed; full24 attempted |
| Backend npm run lint | - | 0 | - | Passed |
| Backend npm run check:mock-catalog | - | 0 | - | Passed300/30,126 program-course refs, originals preserved |
| Backend npm run check:mock-activity | - | 0 | - | Passed77 supplemental snapshots/current evidence |
| Frontend node --experimental-default-type=module --test test/course-outline.test.mjs | 36 | 0 | 0 | Passed |
| Frontend node --experimental-default-type=module --test test/mock-learner-page.test.mjs | 24 | 0 | 0 | Passed after focus fix |
| Frontend npm test | 253 | 0 | 0 | Final251 retained+2 new focus cases |
| Frontend npm run lint | - | 0 | - | Passed; pre-existing browser-mapping age advisory only |
| Frontend npm run build:json | - | 0 | - | Passed after fix; all3 aggregates unchanged |
| In-process node --experimental-default-type=module assertion probe | 10 contexts/pages | 0 | 0 | Explicit deterministic provider stub; real local stages/frontend envelope |
| Native current-viewport URLs | 10 | 0 learning-surface failures | - | Ordered loaded EDS DOM/role/count proofs, not fixed-width tests |
| Exact viewport / automated a11y | - | Unavailable | - | NOT VERIFIED / not run |

Focused backend command:

```bash
./node_modules/.bin/jest --runInBand --runTestsByPath \
  test/mock-curriculum.test.js test/course-outline-integration.test.js \
  test/eds-block-populator.test.js test/eds-html-renderer.test.js \
  test/personalized-hero.test.js test/mock-learner-page.test.js \
  --json --outputFile "$TMPDIR/phase31-backend-focused.json"
```

First actual default HTTP probe:

```bash
curl --silent --show-error --max-time 120 \
  --output "$TMPDIR/phase31-first-page.json" \
  --write-out 'Actual existing page route: HTTP %{http_code}, total %{time_total}s\n' \
  'http://127.0.0.1:9081/api/mock/learners/DEMO_USER_001/page'
```

The subsequent denied Node connection was not retried using that command.
The in-process assertion probe used current getMockLearnerContext, planMyHubBlocks
with createClient test injection, registry/semantic/typed/raw/page validation and
frontend validateMockLearnerPage; captured user payload bounds/ownership/LO joins and
safe invalid/provider503 cases. Full inline source is retained in the session tool
execution, not added as another application framework or provider.

Backend ALM-oriented unit tests use their existing synthetic fake clients; no real ALM
request. Production build/bundler/load test was not run; existing EDS has native JS/CSS
and the executed JSON authoring check is not called a production bundle.

## I. Preservation and known limits

Preserved: all ten profiles, catalog/activity/Phase27 curriculum/projection, Phase28
raw contract, old EDS blocks, Hero source/card hierarchy, Gemini roles/limits/eligibility,
one-plus-five/six-total/v2, Outline isolation, URL-only selection and ordinary closed
My Hub outside the flag. No env/source capture/data/provider/deployment additions.
Only the failed-Retry focus behavior and its two tests are new.

NOT VERIFIED: all eight exact sizes on both routes, full overflow/layout metrics,
computed visual a11y/zoom/preference/physical device/screen-reader acceptance, real
backend restart/outage, complete Node HTTP matrix and separate outgoing provider tracing.
Remote branded-shell errors remain. No claimed ten unique layouts, live ALM access,
raw real learner provenance or production performance.

## J. Final readiness and next recommendation

**CONDITIONALLY READY - SPECIFIC ISSUES REMAIN for internal mock POC demonstration.**

Evidence supports ten synthetic URL-selected contexts driving valid default-planner
compositions, source-owned Hero/content, strict rendering, permitted native interactions
and isolated Outline. The focused Retry defect is fixed and verified.
It does not support unconditional responsive/branded/screen-reader/full-suite acceptance.

Before broad stakeholder acceptance, close permitted fixed-viewport/visual a11y evidence,
review sandbox listener/connection policy and separately scope the official shell
asset/CSP/footer issue. Keep the mock-only direction; ALM authorization is not a POC
prerequisite or a recommended implementation.

Recommend Phase32 for those internal mock-demo acceptance gaps only after review.
**Phase32 has not started. Nothing is pushed or deployed.**
