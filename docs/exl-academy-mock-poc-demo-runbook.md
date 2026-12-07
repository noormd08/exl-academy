# EXL Academy - mock POC demo runbook

**Synthetic data and existing Gemini-assisted EDS planning only.**
No live ALM, signed-in learner, real enrollment, ALM credential or production deployment.
See [current acceptance and limitations](exl-academy-phase31-mock-poc-final-acceptance.md).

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
node --experimental-default-type=module --test test/course-outline.test.mjs
npm test
npm run lint
npm run build:json
```

Backend, from its repository:

```bash
./node_modules/.bin/jest --runInBand --runTestsByPath \
  test/mock-curriculum.test.js test/course-outline-integration.test.js \
  test/eds-block-populator.test.js test/eds-html-renderer.test.js \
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
| Official shell CSP/IMS CORS/404 warnings | Distinguish remote shell issues from the local synthetic learning surface; do not weaken CSP or add fake shell content |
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

**Do not push/deploy or begin another phase as part of this demonstration.**
