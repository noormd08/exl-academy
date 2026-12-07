# EXL Academy - Phase 32 final demonstration acceptance

**CONDITIONALLY READY - SPECIFIC ISSUES REMAIN.**
**Local shell-loading race fixed; ten fresh mock learner pages rendered.**
**Exact viewport, automated accessibility and actual outage acceptance remain unverified.**

Runbook: [mock POC demonstration](exl-academy-mock-poc-demo-runbook.md).
Scope remains synthetic data + existing Gemini-assisted names/order planning only.
No live ALM, real learner records, new product feature, authentication architecture,
security relaxation, push or deployment.

## A. Git state and Phase 31 inventory reconciliation

| Repository | Verified initial HEAD | Branch / initial tree |
| --- | --- | --- |
| Frontend | `29c7191a5dc537830d9cd9ce90fa0185e643a24f` | demo/clean-baseline-2026-12-04 / clean |
| Backend | `335f99bcb2344505fc81cb73187ab6f1ef79102c` | same branch / clean |

Git show, not the previous chat shorthand, establishes Phase 31's **four files**:
one controller, **one test file containing two new test cases**, acceptance report
and runbook. It was not two test files or five files. The historical committed
[Phase 31 inventory](exl-academy-phase31-mock-poc-final-acceptance.md#L29) already lists
those four files correctly; its two-case description does not add another file.

Six scoped frontend files in Phase 32:

| File | Purpose |
| --- | --- |
| [Header wrapper](../blocks/header/header.js#L32) | Await the remote host's actual loaded lifecycle before returning |
| [Footer wrapper](../blocks/footer/footer.js#L9) | Own and restore its asset-base scope, rather than depend on a late header callback |
| [Shared lifecycle helper](../scripts/utils/exl-shell.js#L1), new | Small existing-shell loading fix, bounded errors and cleanup |
| [Shell regression suite](../test/exl-shell.test.mjs#L48), new | Five focused delayed/synchronous/error/timeout lifecycle cases |
| This report, new | Actual A-J evidence and explicit gaps |
| [Runbook](exl-academy-mock-poc-demo-runbook.md) | Safe readiness/outage steps, tool limits and current shell diagnosis |

Final frontend hash/clean-tree checks are supplied in the handoff; resolve this report's
commit with `git log -1 --format=%H -- docs/exl-academy-phase32-final-demo-acceptance.md`.
Backend HEAD/source remain unchanged; no backend commit. Recovery references remain
unchanged. No user work was discarded, no reset/stash/clean/amend, dependency or secret/
environment/raw ALM capture added. Public remote source was inspected temporarily,
not copied into the repository.

## B. Exact responsive acceptance

**0/8 exact sizes measured on either route. No responsive pass is claimed.**

Environment: macOS, Node v20.20.2, npm 10.8.2, existing user-owned AEM/mock servers and
the permitted integrated browser. Browser engine/version, actual CSS viewport and DPR
are not exposed by available tools.

Inspected the actual manifest, npm inventory, existing tests and installed executable
names. No configured Playwright/Puppeteer/axe/pa11y/Lighthouse runner was found.
Tool discovery exposes snapshots/keys/targets/screenshots but no resize/metrics/audit/
zoom/preference control. The scripting tool explicitly prohibits use in this sandbox.
No package, arbitrary browser script, CDP or OS security workaround was introduced.

| Requested CSS viewport | Actual measured CSS size | Browser/version | My Hub, all ten learners | Outline, four states | Fixed-size screenshot |
| --- | --- | --- | --- | --- | --- |
| 320 x 740 | Not measured | Integrated / not exposed | NOT VERIFIED | NOT VERIFIED | None |
| 360 x 800 | Not measured | Integrated / not exposed | NOT VERIFIED | NOT VERIFIED | None |
| 390 x 844 | Not measured | Integrated / not exposed | NOT VERIFIED | NOT VERIFIED | None |
| 430 x 932 | Not measured | Integrated / not exposed | NOT VERIFIED | NOT VERIFIED | None |
| 768 x 1024 | Not measured | Integrated / not exposed | NOT VERIFIED | NOT VERIFIED | None |
| 1024 x 768 | Not measured | Integrated / not exposed | NOT VERIFIED | NOT VERIFIED | None |
| 1280 x 800 | Not measured | Integrated / not exposed | NOT VERIFIED | NOT VERIFIED | None |
| 1440 x 900 | Not measured | Integrated / not exposed | NOT VERIFIED | NOT VERIFIED | None |

The full 80 learner/viewport and 32 Outline-state/viewport combinations therefore remain
unverified. All ten learners, including heavy 002/005/009 content and every observed
composition, were reviewed only at the available **unmeasured** viewport, not a measured
desktop baseline. Narrow/wide Hero/grid/sidebar/overflow/focus/zoom acceptance is not
inferred from CSS or current crops.

Fresh route-specific native screenshots appear as chat attachments. The screenshot tool
returns no reusable filesystem path; none is fabricated. They show above-fold role/
status content for each learner, Navigation focus, expanded Outline focus/H4/null content
and HR unavailable detail. Ordered loaded-module predicates and accessibility snapshots
provide additional reproducible DOM evidence; one crop does not prove a whole composition.
An attempted footer crop showed unrelated upper-page content and is **not footer visual
evidence**. No old Phase 31 screenshot is reused as current/fixed-size evidence.

## C. Accessibility acceptance

| Check | Fresh result and evidence type |
| --- | --- |
| Automated scan | NOT RUN: no existing permitted scanner; no tool/version/violation count or severity result invented |
| Rendered contrast | NOT VERIFIED for normal/large/muted text, links, controls, accordion/focus, selected/disabled and Hero states; no computed colors/ratios exposed |
| 200% browser zoom | NOT VERIFIED; not enabled/measured through available tools |
| Reduced-motion preference | NOT VERIFIED; not enabled/emulated/observed |
| Actual screen reader | NOT VERIFIED: no VoiceOver/other screen-reader session performed; browser/version not exposed |
| Native semantic inspection | PASS within inspected core: H1/H2/H3/H4, named native buttons, lists, progress/meters and reading order |
| Native keyboard | PASS for tested Navigation, Hero and Outline sequences below |
| Focus visibility | Visible blue outlines captured at available viewport for Navigation and expanded Outline; no computed contrast/target-size claim |

No source-token contrast ratios are substituted for actual rendered-color measurement.
No manual DOM snapshot is called an automated scan or screen-reader certification.
The runbook specifies manual evidence collection and appropriate WCAG thresholds for
an authorized environment; those instructions are not executed results.

Executed sequences:

- New Joiner My Hub Navigation: Enter opened the named native dialog and focused Close;
  Tab moved to its real My Hub link, Shift+Tab returned to Close, Space closed and
  restored the invoking Navigation button. Closed state settled to unexpanded.
- Cloud Hero: Enter Next exposed the 35% IaC course, Space Next the 60% program;
  activating focus stayed on Next at the boundary. Shift+Tab and Space Previous
  returned to the source course with accurate page/card announcements.
- Outline: native button/aria-controls target resolved an existing OL panel, with a
  document-unique-ID predicate. Enter/Space opened orientation/guided independently;
  collapsing orientation hid its H4 content from the snapshot while guided stayed open.
- Tab/Shift+Tab traversed source controls, skipped static/hidden children and header-only
  examples. Show more Enter/Show fewer Space retained focus/order. HR Show more Space
  revealed only actual unavailable detail; Enter Show fewer hid it again.
- Reload restored all Outline controls collapsed. No in-block keyboard trap or unexpected
  activating-focus movement observed. This is not a full external-shell accessibility audit.

## D. Actual backend restart/outage tests

Permitted lsof identified existing POC listeners:

| Port | PID | Confirmed cwd | Action taken |
| --- | ---: | --- | --- |
| 3000 | 25028 | frontend repository | Left running |
| 9081 | 24894 | backend repository | Left running |

Process inspection via /bin/ps was sandbox-denied. The fresh full backend suite again
hit listen EPERM on 127.0.0.1. No listener retry, alternative port/tool/language workaround
or process termination followed. The user explicitly chose **continue and document
real restart/outage as blocked**, rather than a policy update or user-operated outage.
The same listener PIDs remained present at the final ownership check.

| Required scenario | Actual result |
| --- | --- |
| 1: normal startup | New agent-owned startup NOT VERIFIED; existing identified service rendered all ten native pages |
| 2: unavailable before page load | BLOCKED / NOT EXECUTED; backend was not stopped |
| 3: becomes unavailable during use | BLOCKED / NOT EXECUTED |
| 4: restart and same-learner recovery | BLOCKED / NOT EXECUTED |
| 5: switching after restart | BLOCKED / NOT EXECUTED; ordinary ten-URL switching and Back to Cloud passed, not post-outage proof |
| 6: repeated failure/recovery | BLOCKED / NOT EXECUTED |

Existing injected network/provider/error/Retry/stale-response unit tests passed, but are
not actual server-outage evidence. No fake outage message or real restart pass claimed.
The runbook now distinguishes inspected startup commands, existing-server readiness and
the manual outage evidence still required under an updated policy/safe user environment.

## E. Remote-shell diagnostics and local remediation

### Fresh observations and ownership

All timestamps below are 2026-12-07 UTC, during Phase 32 (December 8 local time).
Query values are omitted from diagnostic URLs. No cookies, credentials, session
identifiers, response bodies from IMS or signed URLs were recorded.

| Observation | Origin -> destination / sanitized request | Fresh evidence | Classification |
| --- | --- | --- | --- |
| CSP violation, synthetic at 18:50:33 and normal at 18:51:05; repeats after fix | localhost:3000 page; exact violating script caller not exposed | Browser reports blocked string evaluation; local head explicitly excludes unsafe-eval; local JS search found no eval/new Function site | Browser-enforced restriction; local policy known, offending dependency attribution incomplete; do not weaken policy |
| IMS CORS, synthetic 18:50:31 and normal 18:51:06; repeats after fix | localhost:3000 -> https://adobeid-na1-stg1.services.adobe.com/ims/check/v6/token | Actual browser POST blocked for missing Allow-Origin, net::ERR_FAILED; browser response status not exposed | Remote-origin authorization/CORS dependency; origin not controlled by this repo; no bypass |
| Footer failure on normal route at 18:54:18, before remediation | localhost:3000/blocks/footer/exl-footer.css and wrong-origin fragment resolution | Native local CSS404/aborted and remote decorateSocial appendChild TypeError, malformed footer; public source shows late reads of shared codeBasePath | Confirmed local module/lifecycle sequencing race, plus remote component assuming a valid fragment |
| Expected footer assets | https://experienceleague-dev.adobe.com/blocks/footer/exl-footer.css and /en/global-fragments/footer.plain.html | Public HTTP200, CSS/HTML content types, Allow-Origin:*; local equivalents HTTP404 HTML | Correct source exists; not a missing file to copy into this repo |

Relevant safe headers actually inspected:

- Local /my-hub at 18:50:40: HTTP200, Content-Type text/html, Vary Accept-Encoding.
  Active CSP comes from the existing [head metadata](../head.html), not an observed
  new HTTP response header. The directive was preserved byte-for-byte.
- Public remote header/script modules at 18:50:34: HTTP200, JavaScript, public
  Allow-Origin:*, must-revalidate cache. Those are existing remote headers, not a
  wildcard-origin change made by this project.
- Footer CSS/fragment at 18:51:42: remote200, appropriate content types/public headers;
  local CSS404. The wrong local fragment also returned404 at 19:01:52.
- Unauthenticated GET to the IMS path at 18:53:46: HTTP400, application/json, no-store,
  no Allow-Origin in inspected headers. This was **not** the browser's POST, did not
  test a credential and does not establish that POST's status or approval.
- One unsuccessful public script-path lookup was not used as runtime dependency evidence.

### Confirmed local cause

The existing [header wrapper](../blocks/header/header.js) previously restored
window.hlx.codeBasePath in a late header-loaded callback. The [footer wrapper](../blocks/footer/footer.js)
returned without awaiting its remote component's lifecycle and relied on that callback
to restore its scope.

Inspected public remote source establishes that default decorators return after
mounting a custom element, while connectedCallback separately reads CSS/fragment paths.
Remote footer fragment lookup also reads that mutable base and its fallback returns
response text even on error. Core header/footer loading is sequential only with respect
to the wrappers' promises, not those later events. A header completion during footer
import/mounting could therefore reset the base to localhost before footer reads, yielding
the 404 fragment and absent .social node seen in the TypeError.

### Smallest shared correction and verification

[loadExlShell](../scripts/utils/exl-shell.js#L1) reuses the same approved remote modules,
options, DO_NOT_LOAD_PAGE guard and core sequence. It:

1. Listens in capture phase for the correct direct child host's loaded event **before**
   invoking its decorator, including nonbubbling/synchronous events.
2. Retains the remote asset base until both decorator and lifecycle settle; header
   completion is awaited before the existing core sequence starts the footer.
3. Restores the previous base and removes the listener/timer in finally.
4. Rejects a missing export, decoration failure or 15-second lifecycle timeout explicitly.
   No fake footer, copied Adobe assets, auth bypass, new shell or successful fallback.

[Five regressions](../test/exl-shell.test.mjs#L48) exercise delayed header/footer work
with exact remote CSS/fragment reads, synchronous/unrelated events, failure restoration,
missing export and timeout cleanup. All pass. Native post-fix normal loads, ten learner
loads and an additional Cloud load showed the expected footer content and **no new
local footer-CSS/appendChild failures in their reported events**. No lifecycle timeout
was observed. This finite result is not proof of all remote asset/network behavior.

CSP/IMS failures remain reproducible and were not hidden or relabeled fixed.
The helper's loaded event is lifecycle evidence, not certification of every remote
resource, signed-in capability or footer semantic/visual behavior.

### Demonstration dependency assessment

| Component | Ownership/dependency | Failure impact | Safe POC handling | Status |
| --- | --- | --- | --- | --- |
| Native My Hub content | Local frontend/backend + existing external Gemini | Planner/transport failure must show error/Retry | Existing validated source/content flow; no hardcoded layout | PASS for ten fresh core runs |
| EDS decoration | Local retained modules | Invalid/failed block prevents ready page | Existing closed parsing/atomic staging/errors | PASS for observed modules/tests |
| Official header | External Adobe module + local wrapper | Branding/search/identity features may fail | Local lifecycle fix only; no replacement/auth workaround | Renders; full external acceptance BLOCKED |
| Footer | External Adobe content/CSS + local wrapper | Wrong-origin reads previously broke branding | Scoped lifecycle fix, explicit diagnostics | Local race closed in observed runs; external acceptance conditional |
| IMS-dependent behavior | External IMS + remote header configuration | Sign-in/check warnings; not a real learner identity for this mock page | Preserve security boundary; do not use it as mock data | BLOCKED / outside mock identity scope |
| Styles/assets | Local core; external shell assets | Missing shell assets affect branding; core assets preloaded | Correct origin, no copying/proxy/CSP relaxation | Local core PASS; all external states not certified |

Local core assets load before the shell and retain module references; ten successful
pages despite IMS warnings demonstrate that separation. The normal route still includes
the official shell; no unapproved shell-free My Hub mode was added. The existing static
Outline preview independently demonstrates its block without remote shell/provider.

## F. Fresh ten-learner acceptance

These are the **first post-fix** runs per learner, not copied Phase 31 plans or forced
templates. Each used the existing default configured Gemini backend path. Current code
requires the provider for nonempty optional availability and has no hardcoded fallback.
Outgoing Google transport/model identity was not separately traced; unit tests use
their established deterministic provider fakes, not these native pages.

All rows: exact URL role, ready/aria-busy=false, one first Hero/H1, no selector, 0 omitted
sections, loaded EDS names/order checked with native DOM predicates. Schema v2 acceptance
is evidence from the unchanged strict client, not a separately captured raw HTTP matrix.
Fresh in-process context checks verified every nested learnerId, Hero source types and
planner exclusions. No new or mixed learner data.

| Learner / role | Actual optional names in order | Hero source/cards | Total sections | Core result |
| --- | --- | --- | ---: | --- |
| 001 Developer | continue-learning, skills-development, learning-stats, explore-categories | 2 courses +1 program =3 | 5 | PASS |
| 002 Business | continue-learning, learning-path, skills-development, explore-categories | 2 courses +1 program =3 | 5 | PASS |
| 003 Manager | learning-path, skills-development, learning-stats | 1 program, explicit0% | 4 | PASS |
| 004 Data Scientist | continue-learning, skills-development, achievements, learning-stats | 1 course | 5 | PASS |
| 005 UX Designer | continue-learning, learning-path, skills-development, learning-stats, explore-categories | 2 courses +1 program =3 | 6 | PASS |
| 006 Marketing Specialist | continue-learning, learning-path, skills-development, learning-stats, explore-categories | 2 courses +1 program =3 | 6 | PASS |
| 007 Project Manager | learning-path, skills-development, achievements, explore-categories | 1 explicit award fallback | 5 | PASS |
| 008 HR Professional | learning-stats, learning-path, skills-development, explore-categories | 1 program | 5 | PASS |
| 009 Cloud Engineer | continue-learning, learning-path, skills-development, learning-stats | 2 courses +1 program =3 | 5 | PASS |
| 010 New Joiner | continue-learning, skills-development, explore-categories | 1 course | 4 | PASS |

Nine distinct initial plans, not ten unique layouts. UX/Marketing share an arrangement
but not their content. Later Back to Cloud returned another valid six-section plan
including categories; that repeat is separate from the initial five-section row.
Each run's source content remained selected-learner-specific. No planner/validation/
core-decoration error or missing required source content was observed; external warnings
are recorded separately. No core result above implies fixed-size/accessibility certification.

## G. Course Outline acceptance

Fresh [isolated preview](http://localhost:3000/course-outline-preview?rum=off) used all
four unchanged [backend-produced templates](../drafts/course-outline-preview.html):

| Example | Actual result |
| --- | --- |
| Populated Developer,10 raw rows | Separate program/curriculum title;57.5% program;100/35/0/null sections; own H4 items20/70, completed100/completednull preserved |
| Empty New Joiner,1 raw row | Exact no-program-enrollment H2/message, no fake curriculum/progress |
| Selection unavailable,1 raw row | Exact selection-required header/message; not ready curriculum or a new picker |
| HR unavailable children,10 raw rows | Actual fourth static H3 with explicit unavailable detail; no fake lesson/toggle/bar |

Focused frontend36/backend contract tests passed exact four-DIV cells, H2/H3/H4, separate
Curriculum title fact, stable IDs/parents/order/canonical source-derived binding, escaping,
invalid markup/error isolation and nullable semantics. Native accordion/disclosure/focus
checks in section C passed, reload restored defaults. Child values do not aggregate into
parent progress; unavailable never becomes zero/completed.

Still backend-owned, non-repeatable, planner-ineligible, outside My Hub and served only
by its approved preview mechanism. No Phase27 data/projection or Phase28 contract change.
All four states at narrow/tablet/desktop exact sizes remain NOT VERIFIED.

## H. Fresh regressions and commands

Separate runner counts, not a combined cumulative unique-test total:

| Check | Passed | Failed / sandbox-blocked | Skipped | Status |
| --- | ---: | --- | ---: | --- |
| Focused frontend five test files below | 95 | 0 | 0 | PASS, includes five new lifecycle cases |
| Full frontend npm test | 258 | 0 | 0 | PASS:253 retained+5 new |
| Frontend npm run lint | - | 0 | - | PASS; pre-existing browser-mapping age advisory |
| Frontend npm run build:json | - | 0 | - | PASS; three aggregates unchanged |
| Focused backend seven suites below | 546 | 0 | 0 | PASS |
| Full backend npm test -- --runInBand | 1315 | 7 Jest failures classified sandbox BLOCKED | 0 | 23 suites passed,1 failed,24 attempted |
| Backend npm run lint | - | 0 | - | PASS |
| Backend npm run check:mock-catalog | - | 0 | - | PASS:300 courses/30 programs/126 member refs |
| Backend npm run check:mock-activity | - | 0 | - | PASS:77 supplemental enrollments/current evidence |
| Fresh offline context/source probe | 10 learners | 0 | 0 | PASS; no network/provider call |
| Native default-provider pages | 10 | 0 core failures | - | PASS at unmeasured viewport, not a unit count |
| Actual outage / exact size / automated a11y | - | Blocked/unavailable | - | NOT VERIFIED / NOT RUN |

Frontend:

```bash
node --experimental-default-type=module --test \
  test/exl-shell.test.mjs test/mock-my-hub-shell.test.mjs \
  test/personalized-hero.test.mjs test/mock-learner-page.test.mjs \
  test/course-outline.test.mjs
npm test
npm run lint
npm run build:json
```

Backend:

```bash
./node_modules/.bin/jest --runInBand --runTestsByPath \
  test/eds-block-planner.test.js test/eds-block-orchestrator.test.js \
  test/eds-html-renderer.test.js test/course-outline-integration.test.js \
  test/personalized-hero.test.js test/mock-learner-page.test.js \
  test/mock-curriculum.test.js \
  --json --outputFile "$TMPDIR/phase32-backend-focused.json"
npm test -- --runInBand --json --outputFile "$TMPDIR/phase32-backend-full.json"
npm run lint
npm run check:mock-catalog
npm run check:mock-activity
```

The seven unchanged current-learner-server cases failed at loopback listen/cleanup,
not a real ALM request; their source uses fake clients. No source skips, port changes
or invented passes. One new overlong comment lint error was corrected before the final
passing frontend lint. No old test weakened, package installed or production build/load
benchmark claimed. JSON authoring build is not a production bundle.

## I. Preservation and remaining limitations

Only the confirmed shared header/footer loading fix affects existing blocks; their
remote modules/options/design remain. All other EDS blocks, AEM core, Hero/data hierarchy,
Gemini responsibilities/eligibility, one-plus-five/six-total and page schema v2 unchanged.
Ten profiles, catalog/activity, Phase27 source/projection, Phase28 contract, Outline
isolation and URL-only selection unchanged. Normal no-flag My Hub remains closed for
synthetic content; only its shared shell asset reliability is corrected.

Remaining gaps:

- Every exact viewport/overflow/grid/sidebar/long-content/desktop-baseline measurement.
- Automated scan, rendered contrast, zoom, enabled reduced motion and actual screen reader.
- All real backend start/stop/outage/restart/repeated recovery scenarios.
- Separate outgoing provider/network trace and complete raw HTTP matrix.
- CSP/IMS warnings, complete external-shell accessibility/availability certification.
- Reusable screenshot-file paths: tools returned chat images, not files.

No credentials, raw ALM captures, copied remote assets, model integration, live source,
new fixture/block, authentication change, push or deployment.

## J. Final readiness and recommendation

**CONDITIONALLY READY - SPECIFIC ISSUES REMAIN for internal mock POC demonstration.**

Phase32 materially closes the local asynchronous footer-origin failure with focused
regressions and fresh normal/ten-learner observations. The mock-data architecture,
personalization and isolated Outline continue working. It does not close unsupported
responsive/automated-a11y/screen-reader or sandbox-blocked real-outage acceptance, and
does not certify the external signed-in shell.

Further work is necessary only to obtain permitted exact-viewport/accessibility evidence,
coordinate actual safe outage/restart under an appropriate policy/user-owned terminal,
and resolve remaining remote policy questions with their owner. Recommend that narrow
Phase33 acceptance effort if requested; no new feature/ALM phase is implied.

**Phase33 has not started. Nothing is pushed, deployed or published.**
