# EXL Academy - mock POC demo runbook

**Synthetic data and existing Gemini-assisted EDS planning only.**
No live ALM, signed-in learner, real enrollment, ALM credential or production deployment.
See the [demo handover](exl-academy-demo-handover.md) for the architecture,
historical verification, limitations and location of detailed phase evidence.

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

Phase 33 confirmed the POC terminal with the user, checked current listener ownership
and directories, and completed two real user-operated Control+C/restart cycles using
the command above. Native My Hub observed connection refused, truthful error/Retry,
same-URL recovery and correct learner switching. Agent-owned listener unit tests remain
sandbox-restricted, but Phase 34 closed their acceptance gap in an authorized user
terminal: all seven listener cases and the full 1,322-test backend suite passed under
Node v20.20.2. No test, server or security-policy change was required.

Before any manual outage exercise, inspect only the specific ports/processes:

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
lsof -nP -iTCP:9081 -sTCP:LISTEN
```

In a permitted user terminal, backend GET /health should return
`{"status":"ok","mode":"synthetic-mock"}`. This body is a manual readiness expectation,
not an independently captured Phase 34 health response. Frontend /my-hub serves HTML;
the synthetic URL
must then show the correct role, one first Hero and <=6 sections.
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

Wait for the Hero to appear. The loading/status section is removed after a successful
response; errors retain their message and Retry control. Check:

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
  Phase 33 executed this through explicit user checkpoints, not agent process termination.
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

### Seven listener cases and full-suite verification

Use a separate authorized development terminal; leave both demonstration servers
running. These legacy tests create an OS-assigned ephemeral loopback listener with
`listen(0, '127.0.0.1')`, not the mock server's port9081. They replace outbound fetch
with fake ALM responses and close each test server in awaited cleanup. No real ALM
token or live API call is needed.

```bash
cd /Users/raghavaraju.sudarshan/CODE/PLS_POC/exl-academy-backend
node --version
./node_modules/.bin/jest --runInBand \
  --runTestsByPath test/current-learner-server.test.js --verbose
printf 'LISTENER_EXIT=%s\n' "$?"
npm test -- --runInBand
printf 'FULL_EXIT=%s\n' "$?"
```

Phase34 operator evidence: Node v20.20.2; seven named listener cases passed,
`LISTENER_EXIT=0`;24 backend suites/1,322 tests passed, `FULL_EXIT=0`.
The focused seven are included in the full total, not additional tests.
The historical sign-off report, retained in the baseline branch as described in the
[handover](exl-academy-demo-handover.md), lists each case and its original sandbox
setup/cleanup failure. Expected negative-path ALM diagnostics and
disabled-public-endpoint warnings inside passing tests are not live ALM connectivity.

Backend tests use synthetic/mock provider clients, not real ALM responses. If another
environment denies listeners, report that run as blocked; do not change ports, switch
execution tools, alter tests or change security policy to evade the denial. Collect
the actual authorized-terminal result rather than infer a pass from this historical run.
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
| Remote module HTTP 403 | Phase33 observed denial; Phase34's four public resource probes returned200 and the native shell rendered. Preserve timestamps/status if it recurs; no spoofed identity, proxy or fabricated branding. A later200 does not establish a permanent external fix |
| Sandbox EPERM | Record the blocked run; use an authorized operator/test environment without changing security policy. Phase34 user-terminal results do not change agent sandbox permissions |

## 8. Verified stakeholder sequence

1. Introduce Audience of One using explicitly fictional learner/activity/curriculum data.
   No signed-in/ALM or production-data claim.
2. Open Developer001. Show the supplied synthetic 40%/45% courses, 57.5% program and goals/
   skill evidence. Show the actual current optional arrangement, not a promised template.
3. Switch to Business002 or Manager003. Explain the different signals; Manager has no
   started course and an explicitly enrolled 0% program, not invented Continue learning.
4. Contrast Project Manager007's explicit award fallback/completed history and New
   Joiner010's single started course/no program. Shared block names do not imply shared data.
5. Explain the verified pipeline: learner URL -> one synthetic backend context -> local
   catalog/source rules -> bounded Gemini block names/order -> backend semantic/typed/
   escaped HTML validation -> version2 page -> retained local EDS decorators.
6. Open separate Outline preview. Use Enter/Space to open two sections independently,
   show completed/null progress and HR unavailable detail. Explain that this block
   remains outside the My Hub planner/page composition.
7. Disclose unmeasured responsive/accessibility areas and remaining CSP/IMS limits.
   Explain that Phase33's403 was not reproduced in Phase34's four200 probes, not that
   an external owner has resolved it. Do not claim signed-in or full shell sign-off.

If an outage demonstration is appropriate, coordinate the explicit checkpoints below;
never stop a service unexpectedly during a stakeholder session.

### User-operated outage checkpoints

1. Confirm the terminal cwd and command belong to this POC and that restart is possible.
   Keep the frontend running. Verify a ready learner page first.
2. Get explicit permission for that cycle. The terminal owner presses Control+C once.
   Verify port9081 has no listener and reload the same learner URL.
3. Expect an actual connection-refused outcome, one truthful alert/Retry, zero EDS blocks
   and no fabricated fallback. Enter/Space Retry while still stopped should keep focus.
4. The owner restarts using the backend command above and waits for its listening line.
   Check the new listener/cwd. Activate Retry on the unchanged URL; verify role/source/
   Hero/order/count, not just a generic success message.
5. Switch to another learner and check isolation. Repeat a second safe cycle if approved.
   Leave the recovered backend running.

Phase33 verified this on Manager003 and Developer001, including two absent listeners
and two new listeners, native network failures, focused failed Retry and correct recovery.
Successful page generation may select a different valid optional plan after restart.
No real-outage result should be inferred solely from an injected test.

## 9. Browser and accessibility evidence

Current agent tools cannot run these measurements. Backend test output, including
Node v20.20.2, is not browser/viewport/accessibility evidence. Checks without their
own recorded evidence remain NOT VERIFIED, not accepted by waiver.
Do not infer a viewport from crop dimensions, a breakpoint or device-pixel ratio.
Do not use prohibited browser script/CDP/shell workarounds or install a scanner.

### Exact viewport procedure in a permitted browser

These are operator instructions for an approved browser with developer tools, not
authorization for restricted agent automation.

1. Record OS and the browser's About-menu version string. Start at100% browser zoom.
   Open a learner URL from section2 and wait for the correct synthetic-ready page.
2. In an existing Chrome/Edge desktop browser, open Developer Tools through its menu
   (Command+Option+I on macOS, Control+Shift+I on Windows/Linux). Toggle the device
   toolbar using its icon or Command+Shift+M/Control+Shift+M while DevTools is focused.
3. Choose Responsive, enter width320 and height740. Use viewport geometry only:
   do not override the request origin, user agent, authentication or security policy.
   Repeat later for360x800,390x844,430x932,768x1024,1024x768,1280x800,1440x900.
4. Confirm actual CSS dimensions, not merely the entered fields. Where manual Console
   inspection is approved, select the top localhost page context and read only
   `window.innerWidth` and `window.innerHeight`. Otherwise use an equivalent supported
   computed viewport-metrics UI. If measurements are unavailable or differ from the
   requested size, record the gap/mismatch; do not label that viewport passed.
5. Reload that learner URL, wait for ready and recheck actual dimensions. Record the
   current optional block order: valid Gemini output may differ after reload.
6. Inspect the entire vertical page and any horizontal scroll range: sidebar/dialog
   transition, Hero cards/Next/Previous/pagination, grids, long text, focus, overlap,
   clipping, layout shifts and unexpected scrolling. Use keyboard as well as pointer.
7. Review all ten learners at a measured desktop baseline. Include every distinct
   observed composition and heavy002/005/009 at narrow/wide sizes; review a heavy
   composition and Hero at every requested size.
8. Open the separate Outline preview at each of the eight measured dimensions.
   Inspect all four examples, populated sections expanded/collapsed, Show more/fewer,
   the completed/null item, both header-only states and HR unavailable child detail.
9. In DevTools' command menu, use Capture screenshot for the viewport where supported;
   save a full-page screenshot separately if useful. Save only reviewed synthetic
   content to an approved evidence location. Record the actual saved path, requested/
   actual CSS dimensions, browser/version, URL, learner/state, result and issues.
   Screenshot pixels, full-page image height and device-pixel ratio are not viewport
   measurements. Repeat steps3-9 for the remaining dimensions.

### Automated and visual accessibility procedure

- Use only an existing permitted scanner/browser audit, for example the Accessibility
  category in an already available DevTools Lighthouse panel or an already approved
  accessibility extension. Do not install a scanner or upload private source/data.
  Record its name/version, exact route/state, rules, affected component/selector,
  exceptions and fixes. Preserve actual counts/severity; if the tool does not report
  severity, say so instead of inventing it.
  Cover shell/navigation, Hero, populated blocks and every Outline state both expanded
  and collapsed. If the audit reloads the page, verify which state it actually scanned.
- Select each relevant text/control in Elements and inspect its actual Computed styles
  and effective background, including opacity/underlying layers and focus/selected/
  disabled states. Use an existing color-picker contrast display or approved local
  calculator; record foreground, background, font size/weight and the measured ratio.
  Apply4.5:1 normal text;3:1 large text (at least24 CSSpx normal or18.66 CSSpx bold);
  and3:1 meaningful non-text control/focus contrast where applicable. Record inactive-
  control exemptions rather than inventing a pass.
- Set browser-menu zoom to 200% and record the enabled value. Check wrapping, access to
  controls, keyboard order, cards, clipping and unnecessary horizontal scrolling.
- Enable reduced motion in a supported browser Rendering/OS accessibility setting.
  Record that it was enabled and observe actual Hero/accordion/scroll behavior.
  Reading a media query is not preference testing.

### Actual screen-reader procedure

One supported manual combination is built-in macOS VoiceOver with Safari. Record the
actual macOS/VoiceOver and Safari versions and any keyboard-navigation setting needed.

1. Open a learner URL and the separate Outline preview in Safari. The operator enables
   VoiceOver through Accessibility settings or its configured shortcut, commonly
   Command+F5. Record the enabled tool; do not infer it from an accessibility snapshot.
2. With the configured VoiceOver modifier (normally Control+Option), use VO+U's rotor
   to navigate landmarks/headings/buttons and VO+Right Arrow for reading order.
   Check H1/H2/H3/H4 hierarchy and meaningful button names.
3. Use VO+Space to activate Hero pagination and two independent section disclosures.
   Record actual card/status and expanded/collapsed announcements, not expected text
   copied from this runbook. Collapse a panel and verify its items leave reading order.
4. Open local Navigation; verify the named dialog, initial Close focus, Tab/Shift+Tab
   containment and Escape returning focus. Verify focus can then leave the control:
   modal containment must not become an inescapable keyboard trap.
5. Use the missing/unknown-learner URL for safe Retry checks. An actual service-outage
   session requires the separately approved checkpoints in section8, never a surprise
   server stop. Record spoken error, focus retention and recovery behavior actually seen.
6. Save observations/tool versions and any failures, including unavailable external
   shell portions. Disable VoiceOver only as the operator chooses after testing.

NVDA with an approved supported browser is an alternative, but record that actual
combination and its commands/results. No screen-reader certification is implied.

## 10. Demonstration dependency limits

Core synthetic content and retained EDS modules do not depend on remote IMS sign-in.
The normal branded route still loads the official external header/footer; that
integration is retained, not replaced with a new shell or optional-auth mode.
Phase 32 corrects a local asynchronous asset-base race but does not approve remote
authentication, fix Adobe's origin policy or certify all external shell behavior.

Phase34's public header/footer JS, footer CSS and footer fragment probes returned200;
the native header/footer were present. This does not establish why Phase33 returned403
or prove future availability. Fresh CSP string-evaluation blocks and IMS CORS failures
still need the actual environment/shell owner's review. The historical issue handover
is a technical brief, not an externally submitted/accepted issue or an assignment to
an invented owner; see the [handover](exl-academy-demo-handover.md).

The separate static Outline preview already demonstrates its local EDS block without
the remote shell/backend/provider. It is not a shell-free replacement for personalized
My Hub. Report core rendering, shell, exact responsive/a11y and real outage results
separately. Current overall acceptance remains conditional until the documented gaps close.

**Do not push/deploy or begin another phase as part of this demonstration.**
