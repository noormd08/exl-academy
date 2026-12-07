# EXL Academy - mock POC demo runbook

**Synthetic data and existing Gemini-assisted EDS planning only.**
No live ALM, signed-in learner, real enrollment, ALM credential or production deployment.
See [current Phase 32 acceptance and limitations](exl-academy-phase32-final-demo-acceptance.md)
and [historical Phase 31 evidence](exl-academy-phase31-mock-poc-final-acceptance.md).

## 1. Start the two existing services

Use separate terminals. Preserve any already-running user-owned service; do not start
a second process on its port.

Backend:

```bash
cd /Users/raghavaraju.sudarshan/CODE/PLS_POC/exl-academy-backend
MOCK_FOR_YOU_PORT=9081 npm run start:mock-for-you
```

Frontend:

```bash
cd /Users/raghavaraju.sudarshan/CODE/PLS_POC/exl-academy
aem up --no-open --no-stop-other --html-folder drafts --html-mount /
```

Use installed project tooling. Do not install new packages merely to obtain a test pass.
The backend start script uses its existing server-side Gemini configuration. Supply/
manage it only through the authorized local environment, never URLs, source, logs or chat.
No ALM token is needed. Do not run start:alm, check:api, check:catalog, check:retrieval
or check:compose-plan for this mock POC.

The page API used by the existing frontend is:

```text
GET http://127.0.0.1:9081/api/mock/learners/{DEMO_USER_ID}/page
```

It prepares one validated synthetic context, requests only optional names/order from
the configured Gemini client, prepends the source-owned Hero, validates/populates/
renders EDS and returns the existing six-key version-2 page envelope.

### Readiness and process ownership

Phase 32 found the existing frontend/backend listeners with lsof and confirmed their
working directories. The existing services, not newly started agent-owned processes,
served the verified native pages. Startup commands above match the actual scripts;
agent-executed stop/start/outage acceptance remains sandbox-blocked.

Before any manual outage exercise, inspect only the specific ports/processes:

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
lsof -nP -iTCP:9081 -sTCP:LISTEN
```

In a permitted user terminal, backend GET /health should return
`{"status":"ok","mode":"synthetic-mock"}`. This is a manual readiness check, not a
Phase 32 agent HTTP result. Frontend /my-hub should return HTML; the synthetic URL
must then reach the ready status with the correct role, one first Hero and <=6 sections.
Do not treat /health alone as evidence that Gemini or EDS decoration succeeded.

## 2. Select learners through the address bar

There is deliberately **no in-page learner selector**. Open/change these URLs:

| Learner | URL |
| --- | --- |
| Developer | [DEMO_USER_001](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_001&rum=off) |
| Business | [DEMO_USER_002](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_002&rum=off) |
| Manager | [DEMO_USER_003](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_003&rum=off) |
| Data Scientist | [DEMO_USER_004](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_004&rum=off) |
| UX Designer | [DEMO_USER_005](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_005&rum=off) |
| Marketing Specialist | [DEMO_USER_006](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_006&rum=off) |
| Project Manager | [DEMO_USER_007](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_007&rum=off) |
| HR Professional | [DEMO_USER_008](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_008&rum=off) |
| Cloud Engineer | [DEMO_USER_009](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_009&rum=off) |
| New Joiner | [DEMO_USER_010](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_010&rum=off) |

rum=off is the existing optional local telemetry setting; it does not change learner
selection or planner data. localhost/127.0.0.1 and mockLearnerPage=1 are required.
The earlier mockForYou=1 demo has precedence if both flags are supplied; do not mix flags.

Reload and browser Back/Forward should keep the learner specified by the current URL.
Missing/unknown IDs are errors, not a default or restored prior learner.

## 3. Observe personalization

Wait for the synthetic-ready status. Check:

- Exactly one first Hero with Welcome and the selected fictional job role.
- Hero cards reflect actual started courses, supported enrolled programs or explicit
  award fallback. Page/card navigation is manual; no invented image/action/extra card.
- Optional sections follow the returned order and never exceed five; total including
  indexed omissions never exceeds six.
- Started course, program path, goal/skill, award and statistics content agrees with
  the selected learner. Null/unavailable values do not become zero or completion.
- Recommendations/Spotlight remain unavailable without an approved synthetic source;
  the model does not invent their content.
- Course Outline is never one of these page sections.

For the exact response, inspect the page request in your browser's existing Network
panel: schemaVersion=2; optionalPlan.schemaVersion=1; optionalPlan.blocks; sections and
omittedSections/planIndex. Do not inspect/copy backend credentials.

Gemini selects eligible names/order, not learner/course content. Different contexts can
produce different compositions, but do not promise ten unique layouts or identical
plans on repeated calls. A test-provider stub is evidence of contract behavior, not a
live Gemini result or an application replacement.

## 4. Demonstrate Course Outline separately

Open [controlled Course Outline](http://localhost:3000/course-outline-preview?rum=off).
No backend/model request is needed to populate this static synthetic page.

It contains the four exact Phase 29 backend-produced examples: populated Developer,
empty New Joiner, selection-unavailable Developer and HR unavailable child detail.
H2, separate curriculum title, H3/H4 hierarchy, source order and explicit nulls remain.

Use Tab/Shift+Tab and Enter/Space. Sections initially collapse and may open independently.
Show more/fewer reveals only actual remaining sections, preserves source order and
does not create missing lessons/progress. Unknown/empty children remain static.
This is not live My Hub integration, ALM access or an additional planner section.

## 5. Error and recovery demonstration

- [Missing learner](http://localhost:3000/my-hub?mockLearnerPage=1&rum=off):
  truthful error/Retry, no automatic learner selection.
- [Unknown learner](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_999&rum=off):
  error, no fallback profile. Return to a valid URL to recover.
- Normal [My Hub without the demo flag](http://localhost:3000/my-hub?rum=off):
  no synthetic page request or mock dashboard insertion.
- For a **manual user-owned local outage exercise**, stop only your own mock backend
  terminal with Control+C, reload a valid learner URL, then restart with the same
  command/configuration and activate Retry. Do not kill unrelated services.
  This instruction is not evidence that an outage/restart was executed by the agent.
  Run it only when restart is permitted and the service is confirmed to be this POC.
  Verify absent-before-load, lost-during-use, same-URL Retry recovery, a second learner,
  and a repeated cycle. Record process ownership, network outcome, alert/Retry/focus
  and actual recovered content; never label a mocked error as a real outage.
- Provider failures use safe error/Retry; the existing client retries temporary
  upstream 503 only within its documented bound. There is no invented fallback plan.
  Respect 429 rate limits instead of repeatedly retrying.
- A failed keyboard Retry restores focus to that visible button if focus reset to the
  body. It does not take focus from another control chosen while loading.
- Malformed page/HTML, invalid planner and cancellation/stale-response cases are
  covered by existing tests. Do not corrupt fixtures or weaken validators for a demo.

## 6. Existing validation commands

Frontend, from its repository:

```bash
node --experimental-default-type=module --test \
  test/exl-shell.test.mjs test/mock-learner-page.test.mjs \
  test/mock-my-hub-shell.test.mjs test/personalized-hero.test.mjs \
  test/course-outline.test.mjs
npm test
npm run lint
npm run build:json
```

Backend, from its repository:

```bash
./node_modules/.bin/jest --runInBand --runTestsByPath \
  test/eds-block-planner.test.js test/eds-block-orchestrator.test.js \
  test/mock-curriculum.test.js test/course-outline-integration.test.js \
  test/eds-html-renderer.test.js \
  test/personalized-hero.test.js test/mock-learner-page.test.js
npm test -- --runInBand
npm run lint
npm run check:mock-catalog
npm run check:mock-activity
```

Backend tests use synthetic/mock provider clients, not real ALM responses. Report
sandbox-denied listeners/connections as blocked; do not change ports, switch languages
or alter tests to work around policy. Ask the owner to review the applicable policy.
Exact viewport checks require permitted resizing/measurement or manual DevTools evidence.
An unmeasured current viewport/crop is not a 320/360/390/430/768/1024/1280/1440 pass.

## 7. Troubleshooting

| Symptom | Safe action |
| --- | --- |
| Local API unreachable | Confirm the existing mock server/port and local CORS origin; retain the error and Retry |
| Gemini unavailable/model/key error | Authorized owner checks existing server configuration; never paste keys; do not add a hardcoded plan |
| 429 | Stop/retry later; do not manufacture a successful page |
| Invalid learner | Correct the current URL; do not select another learner silently |
| Partial/malformed response | Do not display raw HTML; inspect existing validation tests and bounded diagnostics |
| EDS preparation/decoration failure | Verify installed local assets and console diagnostics; retain explicit error, not partial ready content |
| Header/footer asset-base race | Phase 32 scopes the existing shared asset base until each host's loaded event, restores it afterward and reports a 15-second lifecycle timeout; no copied remote assets or fake footer |
| Official shell CSP/IMS CORS warnings | Remain external integration/policy limitations; signed-in IMS is not this mock experience. Do not allow unsafe-eval, weaken CORS or bypass sign-in |
| Footer/CSS still fails | Preserve the diagnostic and check the actual remote request, lifecycle timeout and public asset availability; do not claim a branded-shell pass or copy Adobe assets locally |
| Sandbox EPERM | Record blocked scope and request a policy review; not an application test pass |

## 8. Short stakeholder sequence

1. Explain synthetic-only scope and URL selection.
2. Developer: ongoing course cards, exact progress and goal/skill content.
3. Manager: no started courses; supported program/explicit award evidence, no fabricated
   Continue learning.
4. Project Manager: completed history and explicit award fallback, not fake ongoing work.
5. New Joiner: one started course and truthful limited history.
6. Compare actual optional names/order; explain the bounded Gemini/backend responsibilities.
7. Open separate Outline preview, expand two sections, show null progress and HR unknown detail.
8. Demonstrate invalid URL/recovery; disclose current acceptance limitations.

## 9. Browser and accessibility evidence

Use the native URLs, not old screenshots. If permitted browser DevTools/device
emulation is available, set each CSS viewport explicitly:
320x740, 360x800, 390x844, 430x932, 768x1024, 1024x768, 1280x800, 1440x900.
Record actual CSS dimensions, browser/version, selected learner/state, screenshot
path and overflow/focus observations. Every learner needs a desktop review; include
each observed composition and heavy 002/005/009 content at narrow/wide sizes.
Check the entire four-example Outline preview at all eight sizes, not an unrelated page.

The agent's current tools cannot set/report those sizes; all remain NOT VERIFIED.
Do not infer a viewport from crop dimensions, a breakpoint or device-pixel ratio.
Do not use prohibited browser script/CDP/shell workarounds or install a scanner.

Where existing permitted tools support it, run and record a real accessibility scan,
computed foreground/background contrast, browser-menu 200% zoom and enabled reduced
motion. Use 4.5:1 normal-text, 3:1 qualifying large-text and 3:1 meaningful non-text
control/focus thresholds as applicable; appearance alone is not measurement.
An actual screen-reader session needs its tool/browser/environment and observations
recorded; a DOM snapshot is not one and does not certify screen-reader compliance.

## 10. Demonstration dependency limits

Core synthetic content and retained EDS modules do not depend on remote IMS sign-in.
The normal branded route still loads the official external header/footer; that
integration is retained, not replaced with a new shell or optional-auth mode.
Phase 32 corrects a local asynchronous asset-base race but does not approve remote
authentication, fix Adobe's origin policy or certify all external shell behavior.

The separate static Outline preview already demonstrates its local EDS block without
the remote shell/backend/provider. It is not a shell-free replacement for personalized
My Hub. Report core rendering, shell, exact responsive/a11y and real outage results
separately. Current overall acceptance remains conditional until the documented gaps close.

**Do not push/deploy or begin another phase as part of this demonstration.**
