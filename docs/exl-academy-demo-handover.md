# EXL Academy frontend guide

This document combines the operating guide and current implementation contracts. Individual
source sections retain their content and historical dates; old phase-specific status
claims describe their original review, not current live integration or new test results.
When documents differ, the implemented contracts and current source code take precedence.

## Contents

- [EXL Academy - handover](#source-exl-academy-demo-handover)
- [EXL Academy - POC runbook](#source-exl-academy-mock-poc-demo-runbook)
- [New learning blocks: frontend DOM contracts](#source-exl-academy-new-block-frontend-contracts)
- [Personalized Hero Carousel - frontend contract](#source-exl-academy-personalized-hero-frontend-contract)
- [Cohort Course Outline - Phase 29 frontend integration](#source-exl-academy-cohort-course-outline-frontend-integration)
- [Historical source documents](#historical-sources)

---

<a id="source-exl-academy-demo-handover"></a>
<a id="source-exl-academy-demo-handover-exl-academy---synthetic-demo-handover"></a>
## EXL Academy - handover

The POC is for internal use, not production or a signed-in learner experience.
Start both services and use the ten learner URLs in
[The Runbook](exl-academy-demo-handover.md#source-exl-academy-mock-poc-demo-runbook).

<a id="source-exl-academy-demo-handover-architecture-and-boundaries"></a>
### Architecture and boundaries

The local opt-in My Hub page requests a backend-generated schema-v2 EDS page for the
URL-selected learner. The backend owns learner data and block content; Gemini
selects only eligible optional block names and order. The personalized Hero is first,
followed by at most five optional sections. The frontend validates and decorates the
response. No actual enrollment or progress is inferred.

Course Outline is available only in the isolated preview. It is not eligible
for the planner or included in live My Hub. Its authoritative contracts are the
[Backend implementation](../../exl-academy-backend/actions/eds-block-orchestrator/course-outline.js)
[And Frontend integration](exl-academy-demo-handover.md#source-exl-academy-cohort-course-outline-frontend-integration).
[The Live-integration readiness assessment](exl-academy-demo-handover.md#historical-sources)
remains blocked on source and authorization decisions.

<a id="source-exl-academy-demo-handover-historical-verification-and-limitations"></a>
### Historical verification and limitations

On 2026-12-08 the prior sign-off recorded ten learner pages and four Outline examples
checked in a native browser, 258 frontend tests and 546 focused backend tests passing.
In an authorized user terminal, all seven listener tests and all 1,322 backend tests
passed under Node v20.20.2. These are historical results, not a claim that the
branch has been independently revalidated.

Exact viewport sizes, automated accessibility scanning, measured contrast, 200% zoom,
enabled reduced motion and a real screen-reader session remain unverified. No live ALM,
production deployment or verified provider transport is claimed. Four public Adobe
shell resources returned HTTP 200 in the final checks after an earlier 403; CSP and
IMS CORS warnings remained without a confirmed cause or assigned external owner.
[The Runbook](exl-academy-demo-handover.md#source-exl-academy-mock-poc-demo-runbook) contains optional verification
and recovery steps.

<a id="source-exl-academy-demo-handover-previous-phase-records"></a>
### Previous phase records

The original detailed phase reports remain in the preserved frontend baseline branch,
`demo/clean-baseline-2026-12-04`, at commit
`ccac1b8f79588e394a1296e3a5549cb2ad70709b`. For example:

```sh
git show demo/clean-baseline-2026-12-04:docs/exl-academy-phase34-final-signoff.md
```

The earlier Course Outline proposal remains on the baseline branch as historical design context; the
implemented backend contract takes precedence wherever it differs.


---

<a id="source-exl-academy-mock-poc-demo-runbook"></a>
<a id="source-exl-academy-mock-poc-demo-runbook-exl-academy---mock-poc-demo-runbook"></a>
## EXL Academy - POC runbook

No live ALM, signed-in learner, real enrollment, ALM credential or production deployment.
[See the Handover](exl-academy-demo-handover.md#source-exl-academy-demo-handover) for the architecture,
historical verification, limitations and location of detailed phase evidence.

<a id="source-exl-academy-mock-poc-demo-runbook-1-start-the-two-existing-services"></a>
### 1. Start the two existing services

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
Manage it only through the authorized local environment, never URLs, source, logs or chat.
No ALM token is needed. Do not run start:alm, check:api, check:catalog, check:retrieval
or check:compose-plan for this POC.

The page API used by the existing frontend is:

```text
POST http://127.0.0.1:9081/api/mock/learners/{DEMO_USER_ID}/page
Content-Type: application/json

{"query":"Recommend relevant learning content and next steps for this learner based on the available learning context.","pageContextHistory":{"schemaVersion":1,"pages":[]}}
```

The browser sends only the active learner's bounded page-context history, never
learner records; the backend resolves those records independently. See
[Tab-scoped page context](../README.md#tab-scoped-page-context) for supported pages,
retention and isolation. This POST
occurs automatically when the My Hub page loads (or on **Retry**), never speculatively or
hover. The existing GET route remains compatible and uses the same default query.
The backend prepares one validated context, requests only optional names/order from
the configured Gemini client, prepends the source-owned Hero, validates/populates/
Renders EDS and returns the existing six-key version-2 page envelope.

<a id="source-exl-academy-mock-poc-demo-runbook-readiness-and-process-ownership"></a>
#### Readiness and process ownership

Phase 33 confirmed the POC terminal with the user, checked current listener ownership
and directories, and completed two real user-operated Control+C/restart cycles using
the command above. Native My Hub observed connection refused, truthful error/Retry,
same-URL recovery and correct learner switching. Agent-owned listener unit tests remain
sandbox-restricted, but Phase 34 closed their acceptance gap in an authorized user
terminal: all seven listener cases and the full 1,322-test backend suite passed under
node v20.20.2. No test, server or security-policy change was required.

Before any manual outage exercise, inspect only the specific ports/processes:

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
lsof -nP -iTCP:9081 -sTCP:LISTEN
```

In a permitted user terminal, backend GET /health should return
`{"status":"ok","mode":"synthetic-mock"}`. This body is a manual readiness expectation,
not an independently captured Phase 34 health response. Frontend /for-you serves HTML;
the URL
must then show the correct role, one first Hero and <=6 sections.
Do not treat /health alone as evidence that Gemini or EDS decoration succeeded.

<a id="source-exl-academy-mock-poc-demo-runbook-2-select-learners-through-the-address-bar"></a>
### 2. Select learners through the address bar

There is deliberately **no in-page learner selector**. Open/change these URLs:

| Learner | URL |
| --- | --- |
| Developer | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_001&rum=off) |
| Business | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_002&rum=off) |
| Manager | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_003&rum=off) |
| Data Scientist | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_004&rum=off) |
| UX Designer | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_005&rum=off) |
| Marketing Specialist | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_006&rum=off) |
| Project Manager | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_007&rum=off) |
| HR Professional | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_008&rum=off) |
| Cloud Engineer | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_009&rum=off) |
| New Joiner | (http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_010&rum=off) |

Rum=off is the existing optional local telemetry setting; it does not change learner
selection or planner data. localhost/127.0.0.1 and LearnerPage=1 are required.
The earlier ForYou=1 has precedence if both flags are supplied; do not mix flags.

Reload and browser Back/Forward should keep the learner specified by the current URL;
reload after navigation. Missing/unknown IDs are errors after
that action, not a default or restored prior learner.

<a id="source-exl-academy-mock-poc-demo-runbook-3-observe-personalization"></a>
### 3. Observe personalization

Open the URL, then wait for the Hero to appear. The loading/status section is removed after a successful
response; errors retain their message and Retry control. Check:

- Exactly one first Hero with Welcome and the selected job role.
- Hero cards reflect actual started courses, supported enrolled programs or explicit
award fallback. Page/card navigation is manual; no image/action/extra card.
- Optional sections follow the returned order and never exceed five; total including
indexed omissions never exceeds six.
- Started course, program path, goal/skill, award and statistics content agrees with
the selected learner. Null/unavailable values do not become zero or completion.
- Recommendations/Spotlight remain unavailable without an approved source;
the model does not invent their content.
- Course Outline is never one of these page sections.

For the exact response, inspect the page request in your browser's existing Network
panel: schemaVersion=2; optionalPlan.schemaVersion=1; optionalPlan.blocks; sections and
omittedSections/planIndex. Do not inspect/copy backend credentials.

Gemini selects eligible names/order, not learner/course content. Different contexts can
produce different compositions, but do not promise ten unique layouts or identical
plans on repeated calls. A test-provider stub is evidence of contract behavior, not a
live Gemini result or an application replacement.

<a id="source-exl-academy-mock-poc-demo-runbook-4-demonstrate-course-outline-separately"></a>
### 4. Demonstrate Course Outline separately

[Open Controlled Course Outline](http://localhost:3000/course-outline-preview?rum=off).
No backend/model request is needed to populate this static page.

It contains the four exact Phase 29 backend-produced examples: populated Developer,
empty New Joiner, selection-unavailable Developer and HR unavailable child detail.
H2, separate curriculum title, H3/H4 hierarchy, source order and explicit nulls remain.

Use Tab/Shift+Tab and Enter/Space. Sections initially collapse and may open independently.
Show more/fewer reveals only actual remaining sections, preserves source order and
does not create missing lessons/progress. Unknown/empty children remain static.
This is not live My Hub integration, ALM access or an additional planner section.

<a id="source-exl-academy-mock-poc-demo-runbook-5-error-and-recovery-demonstration"></a>
### 5. Error and recovery

- [Missing learner](http://localhost:3000/for-you?mockLearnerPage=1&rum=off):
Reload for a truthful error/Retry, no automatic learner selection.
- [Unknown learner](http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_999&rum=off):
Reload for an error, no fallback profile. Return to a valid URL to recover.
- [Normal My Hub without the flag](http://localhost:3000/for-you?rum=off):
No page request or dashboard insertion.
- For a **manual user-owned local outage exercise**, stop only your own backend
terminal with Control+C, reload a valid learner URL and reload, then restart with the same
command/configuration and activate Retry. Do not kill unrelated services.
Phase 33 executed this through explicit user checkpoints, not agent process termination.
Run it only when restart is permitted and the service is confirmed to be this POC.
Verify absent-before-load, lost-during-use, same-URL Retry recovery, a second learner,
and a repeated cycle. Record process ownership, network outcome, alert/Retry/focus
and actual recovered content; never label a error as a real outage.
- Provider failures use safe error/Retry; the existing client retries temporary
upstream 503 only within its documented bound. There is no fallback plan.
Respect 429 rate limits instead of repeatedly retrying.
- A failed keyboard Retry restores focus to that visible button if focus reset to the
body. It does not take focus from another control chosen while loading.
- Malformed page/HTML, invalid planner and cancellation/stale-response cases are
covered by existing tests. Do not corrupt test cases or weaken validators to make them pass.

<a id="source-exl-academy-mock-poc-demo-runbook-6-existing-validation-commands"></a>
### 6. Existing validation commands

Frontend, from its repository:

```bash
npm test
npm run lint
npm run build:json
```

Backend, from its repository:

```bash
npm test -- --runInBand
npm run lint
npm run check:mock-catalog
npm run check:mock-activity
```

<a id="source-exl-academy-mock-poc-demo-runbook-seven-listener-cases-and-full-suite-verification"></a>
#### Seven listener cases and full-suite verification

Use a separate authorized development terminal; leave both servers
running. These legacy tests create an OS-assigned ephemeral loopback listener with
`listen(0, '127.0.0.1')`, not the server's port 9081. They replace outbound fetch
with fake ALM responses and close each test server in awaited cleanup. No real ALM
token or live API call is needed.

```bash
cd /Users/raghavaraju.sudarshan/CODE/PLS_POC/exl-academy-backend
node --version
./node_modules/.bin/jest --runInBand \
  --runTestsByPath test/poc.test.js --testNamePattern='current-learner-server\.test\.js' --verbose
printf 'LISTENER_EXIT=%s\n' "$?"
npm test -- --runInBand
printf 'FULL_EXIT=%s\n' "$?"
```

Phase 34 operator evidence: Node v20.20.2; seven named listener cases passed,
`LISTENER_EXIT=0`;24 backend suites/1,322 tests passed, `FULL_EXIT=0`.
The focused seven are included in the full total, not additional tests.
The historical sign-off report, retained in the baseline branch as described in the
[Handover](exl-academy-demo-handover.md#source-exl-academy-demo-handover), lists each case and its original sandbox
setup/cleanup failure. Expected negative-path ALM diagnostics and
disabled-public-endpoint warnings inside passing tests are not live ALM connectivity.

Backend tests use test provider clients, not real ALM responses. If another
environment denies listeners, report that run as blocked; do not change ports, switch
execution tools, alter tests or change security policy to evade the denial. Collect
the actual authorized-terminal result rather than infer a pass from this historical run.
Exact viewport checks require permitted resizing/measurement or manual DevTools evidence.
An unmeasured current viewport/crop is not a 320/360/390/430/768/1024/1280/1440 pass.

<a id="source-exl-academy-mock-poc-demo-runbook-7-troubleshooting"></a>
### 7. Troubleshooting

| Symptom | Safe action |
| --- | --- |
| Local API unreachable | Confirm the existing server/port and local CORS origin; retain the error and Retry |
| Gemini unavailable/model/key error | Authorized owner checks existing server configuration; never paste keys; do not add a hardcoded plan |
| 429 | Stop/retry later; do not manufacture a successful page |
| Invalid learner | Correct the current URL; do not select another learner silently |
| Partial/malformed response | Do not display raw HTML; inspect existing validation tests and bounded diagnostics |
| EDS preparation/decoration failure | Verify installed local assets and console diagnostics; retain explicit error, not partial ready content |
| Header/footer asset-base race | Phase 32 scopes the existing shared asset base until each host's loaded event, restores it afterward and reports a 15-second lifecycle timeout; no copied remote assets or fake footer |
| Official shell CSP/IMS CORS warnings | Remain external integration/policy limitations; signed-in IMS is not this experience. Do not allow unsafe-eval, weaken CORS or bypass sign-in |
| Footer/CSS still fails | Preserve the diagnostic and check the actual remote request, lifecycle timeout and public asset availability; do not claim a branded-shell pass or copy Adobe assets locally |
| Remote module HTTP 403 | Phase 33 observed denial; Phase 34's four public resource probes returned 200 and the native shell rendered. Preserve timestamps/status if it recurs; no spoofed identity, proxy or fabricated branding. A later 200 does not establish a permanent external fix |
| Sandbox EPERM | Record the blocked run; use an authorized operator/test environment without changing security policy. Phase 34 user-terminal results do not change agent sandbox permissions |

<a id="source-exl-academy-mock-poc-demo-runbook-8-verified-stakeholder-sequence"></a>
### 8. Verified stakeholder sequence

1. Introduce Audience of One using explicitly learner/activity/curriculum data.
No signed-in/ALM or production-data claim.
2. Open Developer (`DEMO_USER_001`). Show the supplied 40%/45% courses, 57.5% program
and goal/skill evidence. Show the current optional arrangement, not a promised template.
3. Switch to Business (`DEMO_USER_002`) or Manager (`DEMO_USER_003`). Explain the
different signals; Manager has no started course and an explicitly enrolled 0% program,
not Continue Learning.
4. Contrast Project Manager (`DEMO_USER_007`), with award/completion history, and New
Joiner (`DEMO_USER_010`), with one started course and no program. Shared block names do
not imply shared data.
5. Explain the verified pipeline: learner URL -> one backend context -> local
catalog/source rules -> bounded Gemini block names/order -> backend semantic/typed/
Escaped HTML validation -> version 2 page -> retained local EDS decorators.
6. Open separate Outline preview. Use Enter/Space to open two sections independently,
show completed/null progress and HR unavailable detail. Explain that this block
remains outside the My Hub planner/page composition.
7. Disclose unmeasured responsive/accessibility areas and remaining CSP/IMS limits.
Explain that Phase 33's 403 was not reproduced in Phase 34's four 200 probes, not that
an external owner has resolved it. Do not claim signed-in or full shell sign-off.

If an outage is appropriate, coordinate the explicit checkpoints below;
never stop a service unexpectedly during a stakeholder session.

<a id="source-exl-academy-mock-poc-demo-runbook-user-operated-outage-checkpoints"></a>
#### User-operated outage checkpoints

1. Confirm the terminal cwd and command belong to this POC and that restart is possible.
Keep the frontend running. Verify a ready learner page first.
2. Get explicit permission for that cycle. The terminal owner presses Control+C once.
Verify port 9081 has no listener and reload the same learner URL.
3. Expect an actual connection-refused outcome, one truthful alert/Retry, zero EDS blocks
and no fabricated fallback. Enter/Space Retry while still stopped should keep focus.
4. The owner restarts using the backend command above and waits for its listening line.
Check the new listener/cwd. Activate Retry on the unchanged URL; verify role/source/
Hero/order/count, not just a generic success message.
5. Switch to another learner and check isolation. Repeat a second safe cycle if approved.
Leave the recovered backend running.

Phase 33 verified this on Manager (`DEMO_USER_003`) and Developer (`DEMO_USER_001`),
including two absent listeners and two new listeners, native network failures, focused
failed Retry and correct recovery.
Successful page generation may select a different valid optional plan after restart.
No real-outage result should be inferred solely from an injected test.

<a id="source-exl-academy-mock-poc-demo-runbook-9-browser-and-accessibility-evidence"></a>
### 9. Browser and accessibility evidence

Current agent tools cannot run these measurements. Backend test output, including
node v20.20.2, is not browser/viewport/accessibility evidence. Checks without their
own recorded evidence remain NOT VERIFIED, not accepted by waiver.
Do not infer a viewport from crop dimensions, a breakpoint or device-pixel ratio.
Do not use prohibited browser script/CDP/shell workarounds or install a scanner.

<a id="source-exl-academy-mock-poc-demo-runbook-exact-viewport-procedure-in-a-permitted-browser"></a>
#### Exact viewport procedure in a permitted browser

These are operator instructions for an approved browser with developer tools, not
authorization for restricted agent automation.

1. Record OS and the browser's About-menu version string. Start at 100% browser zoom.
Open a learner URL from section 2 and wait for the correct page.
2. In an existing Chrome/Edge desktop browser, open Developer Tools through its menu
(Command+Option+I on macOS, Control+Shift+I on Windows/Linux). Toggle the device
toolbar using its icon or Command+Shift+M/Control+Shift+M while DevTools is focused.
3. Choose Responsive, enter width 320 and height 740. Use viewport geometry only:
Do not override the request origin, user agent, authentication or security policy.
Repeat later for 360x800, 390x844, 430x932, 768x1024, 1024x768, 1280x800 and
1440x900.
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
observed composition and learners 002, 005 and 009 at narrow/wide sizes; review a detailed
composition and Hero at every requested size.
8. Open the separate Outline preview at each of the eight measured dimensions.
Inspect all four examples, populated sections expanded/collapsed, Show more/fewer,
the completed/null item, both header-only states and HR unavailable child detail.
9. In DevTools' command menu, use Capture screenshot for the viewport where supported;
save a full-page screenshot separately if useful. Save only reviewed
content to an approved evidence location. Record the actual saved path, requested/
actual CSS dimensions, browser/version, URL, learner/state, result and issues.
Screenshot pixels, full-page image height and device-pixel ratio are not viewport
measurements. Repeat steps3-9 for the remaining dimensions.

<a id="source-exl-academy-mock-poc-demo-runbook-automated-and-visual-accessibility-procedure"></a>
#### Automated and visual accessibility procedure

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
Disabled states. Use an existing color-picker contrast display or approved local
calculator; record foreground, background, font size/weight and the measured ratio.
Apply 4.5:1 for normal text and 3:1 for large text (at least 24 CSS px normal or
18.66 CSS px bold); apply 3:1 for meaningful non-text control/focus contrast where
applicable. Record inactive-control exemptions rather than inventing a pass.
- Set browser-menu zoom to 200% and record the enabled value. Check wrapping, access to
controls, keyboard order, cards, clipping and unnecessary horizontal scrolling.
- Enable reduced motion in a supported browser Rendering/OS accessibility setting.
Record that it was enabled and observe actual Hero/accordion/scroll behavior.
Reading a media query is not preference testing.

<a id="source-exl-academy-mock-poc-demo-runbook-actual-screen-reader-procedure"></a>
#### Actual screen-reader procedure

One supported manual combination is built-in macOS VoiceOver with Safari. Record the
actual macOS/VoiceOver and Safari versions and any keyboard-navigation setting needed.

1. Open a learner URL and the separate Outline preview in Safari. The operator enables
voiceOver through Accessibility settings or its configured shortcut, commonly
command+F5. Record the enabled tool; do not infer it from an accessibility snapshot.
2. With the configured VoiceOver modifier (normally Control+Option), use VO+U's rotor
to navigate landmarks/headings/buttons and VO+Right Arrow for reading order.
Check H1/H2/H3/H4 hierarchy and meaningful button names.
3. Use VO+Space to activate Hero pagination and two independent section disclosures.
Record actual card/status and expanded/collapsed announcements, not expected text
copied from this runbook. Collapse a panel and verify its items leave reading order.
4. Open local Navigation; verify the named dialog, initial Close focus, Tab/Shift+Tab
containment and Escape returning focus. Verify focus can then leave the control:
Modal containment must not become an inescapable keyboard trap.
5. Use the missing/unknown-learner URL for safe Retry checks. An actual service-outage
session requires the separately approved checkpoints in section 8, never a surprise
server stop. Record spoken error, focus retention and recovery behavior actually seen.
6. Save observations/tool versions and any failures, including unavailable external
shell portions. Disable VoiceOver only as the operator chooses after testing.

NVDA with an approved supported browser is an alternative, but record that actual
combination and its commands/results. No screen-reader certification is implied.

<a id="source-exl-academy-mock-poc-demo-runbook-10-demonstration-dependency-limits"></a>
### 10. dependency limits

Core content and retained EDS modules do not depend on remote IMS sign-in.
The normal branded route still loads the official external header/footer; that
integration is retained, not replaced with a new shell or optional-auth mode.
Phase 32 corrects a local asynchronous asset-base race but does not approve remote
authentication, fix Adobe's origin policy or certify all external shell behavior.

Phase 34's public header/footer JS, footer CSS and footer fragment probes returned 200;
the native header/footer were present. This does not establish why Phase 33 returned 403
or prove future availability. Fresh CSP string-evaluation blocks and IMS CORS failures
still need the actual environment/shell owner's review. The historical issue handover
is a technical brief, not an externally submitted/accepted issue or an assignment to
an owner; [see the Handover](exl-academy-demo-handover.md#source-exl-academy-demo-handover).

The separate static Outline preview already demonstrates its local EDS block without
the remote shell/backend/provider. It is not a shell-free replacement for personalized
My Hub. Report core rendering, shell, exact responsive/a11y and real outage results
separately. Current overall acceptance remains conditional until the documented gaps close.

**Do not push/deploy or begin another phase as part of this.**


---

<a id="source-exl-academy-new-block-frontend-contracts"></a>
<a id="source-exl-academy-new-block-frontend-contracts-new-learning-blocks-frontend-dom-contracts"></a>
## New learning blocks: frontend DOM contracts

Phase 16 implements this **frontend-only** contract. These names are not added to the
backend registry, Gemini, JSON populators, HTML renderers or the existing three-block
response parser. Phase 17 must explicitly implement and validate their backend mapping.
The six-instance live plan limit is unchanged.

<a id="source-exl-academy-new-block-frontend-contracts-1-authoring-and-raw-eds-structure"></a>
### 1. Authoring and raw EDS structure

All eight blocks use the existing container/item convention demonstrated by Cards:
One block definition, an item definition/model and a filter permitting that item.
The shared `learning-intro` model groups `intro_heading`, `intro_headingType` (H2 only)
and optional `intro_description` into **one introductory row/cell**. Children produce
one row each. The actual `xwalk/max-cells` rule permits at most **four physical cells**;
the models below comply without changing or disabling that rule.

This follows the actual project's Universal Editor setup and Adobe's documented
[Container blocks, field collapse and element grouping](https://www.aem.live/developer/component-model-definitions).
Item title/description use the `content_` group, with `content_titleType=h3`.
`imageAlt` collapses into `image`; `actions_actionText` into `actions_action`;
`actions_secondaryActionText` into `actions_secondaryAction`, in the `actions` group.
These are not separate physical cells.
No new multi-field feature flag, custom AEM resource type or global editor behavior is enabled.

| Block | Cell 1 | Cell 2 | Cell 3 | Cell 4 |
|---|---|---|---|---|
| Learning Spotlight | Content | Named facts | Optional image | Primary then optional secondary action |
| Learning Stats | Metric identity | Label | Nullable value | Optional supporting text |
| Continue / Recommended Learning | Content | Named facts | Optional image | Optional action |
| Learning Path | Content | Named facts | Optional prerequisite rich text | Optional action |
| Skills Development | Content | Named facts | Optional related-learning rich text | Optional action |
| Explore Categories / Achievements | Content | Named facts | Optional image | Optional action |

```html
<div><!-- raw section; EDS owns its lifecycle/wrappers -->
  <div class="continue-learning">
    <div><div>
      <h2>Continue learning</h2>
      <p>Explicitly supplied supporting text.</p>
    </div></div>
    <div><!-- one item: four stable semantic cells -->
      <div><h3>VILT A1 - Build Content Fragments</h3></div>
      <div>
        <p><strong>Learning object ID:</strong> course:17048545</p>
        <p><strong>State:</strong> STARTED</p>
        <p><strong>Progress (%):</strong> 40</p>
      </div>
      <div></div><div></div>
    </div>
  </div>
</div>
```

The introductory H2 is required when items exist. Supporting rich text may contain
paragraphs, lists, emphasis and supplied internal links. Other headings are not accepted.
Item content requires exactly one H3 and optional plain description paragraphs.
Stats scalar cells contain text, optionally in paragraphs/emphasis.
Item rows/cells must be direct DIV children. Keep an empty cell for a missing interior
field; omitted trailing optional cells are accepted. Extra cells are rejected.
The physical cell order is executable in `LEARNING_CELLS`, tested against the actual
collapsed/grouped authoring model order. `LEARNING_FIELDS` defines logical item fields,
not extra columns.

Named facts use the existing renderer's P/STRONG factual pattern, not paragraph positions:
`<p><strong>State:</strong> STARTED</p>`. Order within the facts cell is irrelevant.
Unknown/duplicate keys, unkeyed nonempty paragraphs and unsafe markup are invalid.
Omitted keys and empty values remain unavailable. Authors edit this explicit structured
rich-text field in the properties rail; computed-looking decorated values are not
reclassified as directly editable source metrics.

Exact fact labels for the logical fields listed in sections 3-10:

| Field | Label | Field | Label |
|---|---|---|---|
| kind | Kind | loId | Learning object ID |
| category | Category | difficulty | Difficulty |
| durationMinutes | Duration (minutes) | deliveryFormat | Learning format |
| state | State | progressPercent | Progress (%) |
| skills | Skills covered | reason | Recommendation context |
| access | Access | evidence | Evidence |
| score | Assessment score | scoreScale | Assessment scale |
| assessedAt | Assessed at | practiceLabel | Practice label |
| provenance | Source | courseCount | Course count |
| subcategories | Subcategories | type | Award type |
| relatedLearning | Related learning | awardedAt | Awarded at |
| certificateStatus | Certificate status | certificateId | Certificate ID |

`title`/`skill`/category-tile name and description come from the content cell, not facts.
Images/actions and the Path/Skills rich-text third cells also remain separate.

<a id="source-exl-academy-new-block-frontend-contracts-common-field-rules"></a>
#### Common field rules

- **Required** means nonempty supplied content, not a default the decorator manufactures.
Models label required fields; conditional requirements are enforced by the decorator.
- Empty numeric cells represent **null/unavailable**, never zero. An explicit `0` is zero.
Numbers must be finite and in their documented range. No clamping, rounding, metric
aggregation, program averaging or score-to-proficiency mapping takes place.
- `loId` preserves `course:` or `learningProgram:` and must match the supplied item kind.
The decorator does not look up the catalog; Phase 17 must validate actual references.
- Optional category uses exactly Technology, Business, Leadership, Data & AI,
design & UX, Marketing or Project Management. Original unclassified catalog records
may omit it. No taxonomy is inferred from titles or roles.
- Optional difficulty is Beginner, Intermediate or Advanced. Optional format is
on-Demand, VILT, Instructor-Led or Blended. Duration is supplied positive integer minutes.
- Fact lists accept comma-separated supplied labels.
Evidence uses the explicit codes in section 8. Duplicate/empty list entries are invalid.
Prerequisites and related-learning third cells support semantic UL/LI and supplied links.
- Dates are canonical UTC timestamps (`2026-10-17T18:00:00.000Z`) or real ISO calendar
dates (`2026-10-17`). Visible dates use consistent English month/day/year in UTC;
TIME retains the original `datetime`. No current or inferred date is inserted.

<a id="source-exl-academy-new-block-frontend-contracts-navigation-media-and-text"></a>
#### Navigation, media and text

An actions cell is empty or contains one anchor, or primary then secondary for Spotlight,
with meaningful supplied text. Use the model's grouped action/actionText fields.
A missing label, bare URL caption,
placeholder `#`, script/data URL, protocol-relative URL, credentials or off-origin
destination is invalid. Relative, root-relative, same-origin HTTP(S) and nonempty
fragment destinations are supported; the supplied href is retained, not replaced by a
course-ID URL resolver. A root-relative preview fragment is only a test destination.

An image cell is empty or contains one supplied IMG/PICTURE with an approved same-origin
source and an explicit alt attribute. Empty alt is an explicit decorative choice;
informative media needs meaningful author-supplied alt. No placeholder asset or alt
description is generated. The decorator reconstructs a lazy image from the validated
source/alt, without inventing image transformations or external srcsets. Failed optional
media is removed and a scoped warning is logged; the supplied text remains usable.

Rich text is reconstructed with safe DOM APIs, not HTML-string insertion. Supported
elements are P, UL, OL, LI, STRONG, EM, BR, A and neutral DIV/SPAN wrappers; H2 is
permitted only as the intro heading. Unsafe elements, styles and event handlers are
invalid. Arbitrary classes/IDs/ARIA are not copied from content. Existing `data-aue-*`
And `data-richtext-*` row/heading/title instrumentation is moved to the corresponding output.
This defensive decorator is **not** a substitute for Phase 17's server validation or
the current inert API parser, whose allowlist is not extended here.

<a id="source-exl-academy-new-block-frontend-contracts-2-shared-output-states-and-accessibility"></a>
### 2. Shared output, states and accessibility

Each decorated root keeps its exact block class and gains `learning-block`,
`data-learning-state="ready"`, `role="region"` and a unique `aria-labelledby`.
Its H2 is in `.learning-header`; the block-specific body has `.learning-content`.
Items use `.learning-card`, H3 `.learning-card-title`, available `.learning-meta`,
text `.learning-description` and optional `.learning-actions`.
No entire decorative card becomes a control. Link accessible names combine the
supplied action label and item title without adding another tab stop.

- No rows, or an intro with no items: clear/hide the block, state `empty`; no sample
item, welcome, empty learning claim or zero-progress placeholder is inserted.
- Malformed supplied content: contain failure to that block, state `invalid`, log
a scoped validation warning and show a safe `role="alert"` message.
Do not silently drop bad rows or repair values. Unexpected programming errors propagate.
Authored-page startup completes that error decoration and continues valid neighbors;
strict detached staging still rejects invalid content, including previously decorated errors.
- Re-decorating the same node is a no-op, including no duplicate listeners/content.
AEM editor updates replace block nodes, as the existing editor-support code does.
- Images are the only optional per-item listener (one error handler). Native links
provide keyboard navigation; there are no unnecessary click handlers or custom keys.
- Native PROGRESS has max 100, the exact supplied value, a contextual accessible name
and visible percentage. No value means no bar. Assessed skills use METER, not course progress.
- States have words, not only colors. Focus uses a 3px dark-blue outline/white separation,
actions have 44px minimum height, long text wraps and nothing relies on animation.

The existing page owns its gutters. Blocks add no second horizontal page padding.
The isolated draft uses the `learning-block-demo` section style for the approved
16/24/32px gutters; normal My Hub/global section styles are unchanged.
Shared scoped tokens retain Roboto/Roboto Condensed, existing ink/blue, 12px cards
and restrained borders/shadows. Breakpoints are 600/900/1200px, plus 360px for compact grids.

<a id="source-exl-academy-new-block-frontend-contracts-3-learning-spotlight"></a>
### 3. `learning-spotlight`

**Logical item fields:**`kind`, `loId`, `title`, `description`, `category`,
`difficulty`, `durationMinutes`, `image`, `action`, `secondaryAction`.

Exactly one explicitly supplied feature; required kind is `course` or `learningProgram`,
with matching loId and title. Description/category/metadata are displayed only when supplied.
Actions are optional pairs because the current catalog provides no approved destinations;
the first supplied primary action gets the existing accent treatment, secondary an outline.
No CTA is manufactured to fill the design.

```text
Learning Spotlight
intro: H2 [+ supporting paragraphs]
[H3 React Component Composition + description] |
[Kind: course; Learning object ID: course:demo-v2-web-react-components;
 Category: Technology; Difficulty: Intermediate; Duration (minutes): 90] |
[optional picture] | [supplied primary anchor; optional secondary anchor]
```

**Output:** header + ARTICLE feature with visible course/program type, H3, available
metadata, text/actions and optional figure. At 900px, supplied media and text form a
shrinkable split; otherwise stack. Text-only features do not reserve an empty hero image.
Multiple features are invalid, not silently truncated. No feature uses the shared empty state.

<a id="source-exl-academy-new-block-frontend-contracts-4-learning-stats"></a>
### 4. `learning-stats`

**Item cells (4):**`metric`, `label`, `value`, `supporting`.

Required metric/label; value is a nonnegative finite number or null. Supported identities:
`enrolled-courses`, `started-courses`, `completed-courses`, `active-programs`,
`completed-programs`, `recorded-learning-hours`, `assessed-skills`.
All except recorded hours require integers. No duplicate metric identities.
ENROLLED retains its exact not-started meaning; "active programs" is an explicitly
supplied backend metric, not a frontend sum of states.

```text
recorded-learning-hours | Recorded learning hours | 5.83 | Seeded recorded sessions
recorded-learning-hours | Recorded learning hours |      | Unavailable session coverage
completed-courses      | Completed courses       | 0    |
```

The second and third lines demonstrate distinct separate test cases, not duplicate rows
in one block. **Output:** DL grid; each tile has DT label and DD value/supporting text.
Null displays `Unavailable`, never a numeric zero or sample icon. One column below
360px, two on mobile/tablet, four from 900px. Only supplied tiles render.

<a id="source-exl-academy-new-block-frontend-contracts-5-continue-learning"></a>
### 5. `continue-learning`

**Logical item fields:**`loId`, `title`, `description`, `category`, `difficulty`,
`durationMinutes`, `deliveryFormat`, `state`, `progressPercent`, `image`, `action`.

Required course-prefixed ID, title, explicit `STARTED`, and finite progress strictly
between 0 and 100. ENROLLED, COMPLETED, missing progress or contradictory percentages
are invalid here, not converted into active courses.
Other fields, including a real Resume action, are optional.

**Output:** UL of LI/ARTICLE course cards, visible "Course"/"In progress", exact percentage
and accessible PROGRESS, then any supplied action. No records are selected, filtered,
sorted, limited or inferred by the decorator. Grid 1/2/3 columns at base/600/900px.

<a id="source-exl-academy-new-block-frontend-contracts-6-recommended-learning"></a>
### 6. `recommended-learning`

**Logical item fields:**`kind`, `loId`, `title`, `description`, `category`,
`difficulty`, `durationMinutes`, `skills`, `deliveryFormat`, `reason`, `image`, `action`.

Required kind (`course`/`learningProgram`), matching ID and title. All recommendation
selection/order is supplied. Optional reason is shown verbatim with a context label;
absence does not generate an explanation. Optional skills are labels, not learner outcomes.

**Output:** UL/LI/ARTICLE cards, explicit type and supplied metadata/reason/skills/actions.
Grid 1/2/3 columns. No enrollment/progress widget, ranking, replacement recommendation,
new URL or page-size truncation is inferred. Preview selection is an explicit
**contract-test selection**, not a new recommendation source for any learner.

<a id="source-exl-academy-new-block-frontend-contracts-7-learning-path"></a>
### 7. `learning-path`

**Logical item fields:**`kind`, `loId`, `title`, `description`, `state`,
`progressPercent`, `access`, `prerequisites`, `action`.

- Optional first item `kind=summary`: associated program ID/name, optional supplied
overall progress/state/description. Program ID must have `learningProgram:` prefix.
At most one summary, before steps; it cannot substitute for an actual path.
- Remaining kinds: `course`, `module`, `milestone`. Title is required. A course requires
its actual course ID. A module may reference a course or omit loId; it does not
establish a new catalog learning-object type. Milestones have no catalog ID.
- Optional states: ENROLLED, STARTED, COMPLETED, UNAVAILABLE. Supplied progress is 0..100;
ENROLLED/STARTED/COMPLETED must agree with 0/(0,100)/100 when a percentage is supplied.
UNAVAILABLE cannot supply progress. A missing value is never inferred from state.
- Optional access: AVAILABLE, LOCKED, UNAVAILABLE. Missing access makes no access claim.
Only explicit LOCKED renders "Locked"; nonavailable steps cannot supply an enabled action.
Prerequisites are explicit supplied text/list/links, never resolved from positions/titles.

**Output:** optional program summary, followed by vertical OL/LI steps with H3, textual
state/access, supplied prerequisites and individually named progress/actions. Milestones
are explicitly labeled. Original row order is preserved; no alphabetical sort, average,
membership inference, generated milestone or automatic lock. Remains vertical at all widths.

<a id="source-exl-academy-new-block-frontend-contracts-8-skills-development"></a>
### 8. `skills-development`

**Logical item fields:**`skill`, `category`, `description`, `evidence`, `related`,
`score`, `scoreScale`, `assessedAt`, `practiceLabel`, `provenance`, `action`.

Required name and one or more exact evidence codes:
PROFILE_DECLARATION (declared), INTEREST, GOAL (learning target),
COURSE_COMPLETION, ASSESSMENT. Distinct chips show all supplied designations.
Category/description/related-learning rich text/action are optional and explicit.

An assessment result requires **all** of score, positive scale, date, supplied practice
label and `provenance=synthetic-demo`, with ASSESSMENT evidence. Score is finite 0..scale;
zero is evidence, not absence. All assessment fields blank means unavailable; no METER
or assessed label is shown. Partial/contradictory assessment fields are invalid.
Assessment fields without ASSESSMENT evidence are invalid.

**Output:** UL/LI skill cards, H3, evidence chips, related content, then either
"Not assessed"/"Assessment unavailable", or the exact practice label, score/scale,
timestamp and METER. No grading threshold mapping, completion-based proficiency or
official-exam claim is inferred.
One column below 900px, two above; no hidden skill truncation.

<a id="source-exl-academy-new-block-frontend-contracts-9-explore-categories"></a>
### 9. `explore-categories`

**Logical item fields:**`category`, `description`, `courseCount`, `subcategories`, `image`, `action`.

Required exact approved category. No duplicates. Optional nonnegative integer course count;
null omits the count, whereas supplied zero displays `0 courses`.
Subcategories/media/description/navigation are supplied only.
Original nineteen uncategorized records do not create an eighth category.

**Output:** UL/LI/ARTICLE tiles with H3 and optional square contained media.
Only a supplied valid action creates a link; no href/cursor/click handler is put on an
otherwise decorative tile. Grid 1 below 360px, 2 mobile/tablet, 4 from 900px.
No title-derived taxonomy, frontend count or random category artwork.

<a id="source-exl-academy-new-block-frontend-contracts-10-achievements"></a>
### 10. `achievements`

**Logical item fields:**`title`, `description`, `type`, `loId`, `relatedLearning`,
`state`, `awardedAt`, `certificateStatus`, `certificateId`, `provenance`, `image`, `action`.

Required explicit award title, type COURSE_COMPLETION/PROGRAM_COMPLETION, matching
learning-object ID, related learning name, COMPLETED state and `provenance=synthetic-demo`.
These rows are **award records**, not a request to create awards from completed courses.
Optional supplied award date, badge media and related-learning action.

Optional certificate status:
- Blank: no certificate availability claim.
- UNAVAILABLE: `Certificate unavailable`; certificateId must be blank.
- AVAILABLE: explicit certificateId required; label it an internal
record, not an official credential.

There is deliberately **no download field/button**: current Phase 15 records have no
downloadable asset or approved URL. A related-learning action is never a certificate
download. Actual downloadable/official credentials require a separately approved source
and contract; inventing a PDF route is not Phase 16 work.

**Output:** UL/LI/ARTICLE cards, type/state/provenance words, related learning, optional
TIME/certificate evidence and supplied action. Optional badge media is square/contained.
Grid 1/2/3 columns. Empty awards remain empty; no inferred trophy, badge or unearned tile.

<a id="source-exl-academy-new-block-frontend-contracts-11-local-assets-testing-and-phase-17-handoff"></a>
### 11. Local assets, testing and Phase 17 handoff

The frontend-only inventory prepares all eight module-relative JS/CSS assets and one
shared scoped stylesheet **before** the existing remote shell. It reuses the Phase 10
asset factory and retained references; already decorated blocks get loaded markers before
normal section loading, avoiding a second path-based CSS/JS request after codeBasePath changes.
Mixed authored sections keep normal EDS section lifecycle. Default My Hub and the existing
three-block consumer do not preload or accept the new blocks.

The isolated draft is `/learning-blocks`. It uses bounded snapshots of already approved
catalog/activity data, a visible test-only notice and preview-fragment actions.
No catalog record, learner record, image, recommendation algorithm or credential is created.
The optional-media tests use the existing local search asset only as a **media contract test**,
not as course/category/badge artwork. Remote shell assets, if used, must be labeled.

Validation includes source-model order/registration, safe field boundaries, all block
decorators, true empty/null/zero, malformed/status/ID/value/link cases, repetition,
instrumentation and loading. Native browser checks cover actual local modules/CSS, EDS
lifecycle, responsiveness, keyboard/focus, accessible names/status/progress and fallback.
Dependency-free Node DOM trees do not establish native accessibility or layout by themselves.

Phase 17 must supply eligible names only after approval; validate/prepare each field on
the backend; generate this raw section/block/row/cell grammar; extend its strict parsers
deliberately; and preserve original plan order, repetitions, omissions, provenance and cap.
No new backend DTO, selection rule, context calculation or API endpoint is introduced here.


---

<a id="source-exl-academy-personalized-hero-frontend-contract"></a>
<a id="source-exl-academy-personalized-hero-frontend-contract-personalized-hero-carousel---frontend-contract"></a>
## Personalized Hero Carousel - frontend contract

The historical block identifier remains `personalized-hero-carousel` for API
compatibility. Its current frontend presentation is a static personalized card grid,
not a carousel; the responsive and media rules below describe the current behavior.

Phase 25 pairs this contract with the
[Backend Hero implementation](../../exl-academy-backend/actions/eds-block-orchestrator/learning-handlers.js).
[See the Handover](exl-academy-demo-handover.md#source-exl-academy-demo-handover) for verification and shell
limitations and the location of the detailed historical integration report.

<a id="source-exl-academy-personalized-hero-frontend-contract-contract-ownership-and-raw-eds"></a>
### Contract ownership and raw EDS

`personalized-hero-carousel` is separate from the original CSS-only `hero` and
learning Spotlight. The page backend owns its sole mandatory first instance.
This runtime-generated block is not added as a new author-selectable CMS model.
Existing authoring models/four-cell contracts remain unchanged.

The dedicated raw contract is:

```html
<div>
  <div class="personalized-hero-carousel">
    <div>
      <div>
        <h1>Welcome, Developer</h1>
        <p>Backend-supplied supporting text when available.</p>
      </div>
      <div>
        <p><strong>Hero schema version:</strong> 1</p>
        <p><strong>Hero status:</strong> ready</p>
      </div>
    </div>
    <div>
      <div><h3>VILT A1 - Build Content Fragments</h3></div>
      <div>
        <p><strong>Slide ID:</strong> course:17048545</p>
        <p><strong>Kind:</strong> course</p>
        <p><strong>Learning object ID:</strong> course:17048545</p>
        <p><strong>State:</strong> STARTED</p>
        <p><strong>Progress (%):</strong> 40</p>
      </div>
      <div></div>
      <div></div>
    </div>
  </div>
</div>
```

The example uses an existing catalog course and its explicit 40% snapshot. Intro has
exactly two DIV cells; items exactly four. No trailing cell omission or arbitrary
heading level is permitted for this dedicated contract. Zero items is valid only
with explicit empty/unavailable status and a truthful supplied description.

The item content cell has one H3 and optional plain description paragraph.
Named facts use exact P/STRONG labels; order is not positional:

| Field | Label |
|---|---|
| id | Slide ID |
| kind | Kind |
| loId | Learning object ID |
| category | Category |
| durationMinutes | Duration (minutes) |
| state | State |
| progressPercent | Progress (%) |
| type | Award type |
| relatedLearning | Related learning |
| awardedAt | Awarded at |
| provenance | Source |

All kind-specific rules follow the backend contract. Course/program IDs retain exact
prefixes; explicit achievement IDs are distinct from their related LO. Empty/malformed
active progress is rejected rather than shown as zero. Awards do not acquire a progress
bar or certificate link from completion alone.

<a id="source-exl-academy-personalized-hero-frontend-contract-strict-parsing-and-reconstruction"></a>
### Strict parsing and reconstruction

The existing inert template parser recognizes this exact new name and grammar.
H1 is accepted only in the Hero intro, not in any of the existing eleven grammars.
Only plain DIV wrappers, fixed heading/paragraph/fact content, optional approved
PICTURE/IMG and supplied action anchors are reconstructed.

Unknown tags, fields, facts, duplicate keys/IDs, inline styles/handlers, arbitrary
attributes, unsafe URLs and contradictory status/values are errors. Optional images
require explicit alt; optional actions require descriptive labels and approved
destinations. An image/action's absence adds no replacement region/control.

The six-key version-2 page envelope has an explicit `optionalPlan` with at most five
names and the original indexed rendered/omitted lists. Final index zero is the
backend-owned Hero; optional index `i` corresponds to final `planIndex = i + 1`.
Exactly one Hero must be first and cannot be omitted; legacy Hero is forbidden in
this route's optional plan. No other old block grammar is weakened or removed.

Version-1 combined pages fail closed in this coordinated client. Standalone legacy
raw block parsing and non- consumers retain their original supported grammar.
The browser never constructs a missing Hero, selects its sources, fetches context
separately, calculates progress or sorts/filters the server plan.

<a id="source-exl-academy-personalized-hero-frontend-contract-eds-lifecycle-and-one-h1"></a>
### EDS lifecycle and one H1

The new JS/CSS joins the existing module-relative retained asset inventory before
the existing local header/footer loader starts. No second loading mechanism, global
code-base mutation, remote-shell override or duplicate asset listener is added.

All returned raw sections parse and decorate in the existing detached staging tree.
Hero readiness is verified specifically; its valid zero-card region is not hidden
by the eight older learning blocks' empty helper. Any malformed/failed Hero rejects
the whole staged page. No partially decorated neighbor is inserted.

Loading/error retains the controller's original H1, disclosure, live feedback
and Retry. Successful atomic insertion removes that temporary H1; the validated Hero
owns the sole ready H1; cards follow without a Your learning H2. A later load restores
the temporary heading while clearing old results. Sidebar code/URL behavior is retained.

Repeated decoration of the same block is a no-op.
New requests continue using retained module references after shell path changes.
The existing retained asset adapter also invokes optional module teardown when old
results or failed/stale detached stages are discarded. The static Hero registers no
resize observers, navigation listeners or pagination state.

<a id="source-exl-academy-personalized-hero-frontend-contract-carousel-interaction-and-responsive-rules"></a>
### Static personalized cards and responsive rules

Every backend-supplied Hero card remains visible in source order without truncation,
cloning or hidden pages. There are no carousel controls or carousel ARIA roles.
CSS provides wrapping 280px cards (320px from 1600px), 16px gaps, 50px thumbnails
and 16px/20px card padding, matching the reference's compact proportions. Cards do
not stretch across the dashboard or to equal row heights. They shrink on narrow
screens and grow naturally for complete titles or expanded disclosures.
Compact cards contain small thumbnails, wrapping source titles, explicit states and
native progress bars. Descriptions/metadata remain in native Learning details disclosures.
A companion snapshot tile counts only the STARTED, ENROLLED and achievement highlights
supplied to the Hero, not full learning-history totals or cohort-week completion. It
does not add an activity record or change the source-card count.
Greeting artwork and cards grow naturally with wrapping text.

The version-4 page always includes four mandatory default blocks: Hero,
suggested Cohorts, Recommended Learnings and Personalized Learning Paths.
`defaultPlan` is the inventory, not a fixed render sequence. The welcome Hero stays
first; AI personalizes `layoutPlan` by interleaving the other defaults with up to
five optional sections. `optionalPlan` retains only their ordered occurrences.
Backend/frontend validation requires defaults exactly once, no default omissions,
hero first and exact layout/index mapping. The frontend does not regroup defaults
or use CSS ordering, so visual and keyboard order agree. The same AI planning call
also orders defaults when no optional section is chosen; no separate fallback order is introduced.
Optional progress/catalog/award contracts remain unchanged.

AI-selected sections now use the same reference-inspired card surfaces, section
headings, typography, 8px corners, pill actions and automatic theme palette as the
default carousels. Existing local photography/abstract artwork is decorative only.
Continue Learning follows the supplied reference: bounded, image-first cards with
rounded landscape artwork and open text below. A lone item keeps the same compact
width as collection items instead of stretching its image across the section. Cards
wrap with available space and shrink for narrow containers. Source
images, complete wrapping titles, progress and supplied resume links are preserved.
Category filters and delivery badges use supplied values only; no personal name,
rating or bookmark behavior is added. Full descriptions use native **Course details**
Disclosures, also in authored Continue Learning blocks alongside the category filters.
Progress/actions remain outside disclosures and editing instrumentation is retained.
Suggested Cohorts uses compact bordered carousel tiles with the original decorative
learning navigation icon, visible source summaries, status badges and pill category
filters instead of tall placeholder artwork. A single filtered card does not expand
to fill the scroller. Native scrolling, reduced motion, focus controls, source order,
completed-cohort exclusions and honest empty states remain unchanged.
Metrics, skill evidence, awards, category counts and curriculum steps keep their
exact source values and accessible controls; no new course data or links are created.
The five optional AI slots remain separate (nine sections maximum). Recommendations
prefer existing trusted history ranking, falling back to positive profile-interest
catalog matches, with all activity IDs excluded and at most three suggestions.
Learning-path cards use only existing ENROLLED/STARTED learning programs and exact
source progress; completed programs are excluded. These cards are not newly authored
custom paths. Both new carousels preserve their headings and honest empty states.
They inherit automatic system themes, use local decorative reference artwork and
independent native scrolling/reduced-motion controls, and dispose observers/listeners.
No fake ratings/bookmarks or program routes are added. The legacy optional
`recommended-learning` alias is excluded from My Hub to prevent duplicate suggestions;
the separate optional `learning-path` curriculum contract is unchanged.

With Hero schema 2, two additional cards precede the original source highlights:
Cohort status/progress, then completed weeks and per-week indicators.
They use only the explicit backend `cohort` projection, with seven additional intro
facts: Cohort learner ID, Cohort ID, Cohort title, Cohort learner status, Cohort progress
(%), Cohort weekly progress (%) and Cohort source. Missing, extra, inconsistent or
non- metadata fails staging. Schema 1 remains supported unchanged.
Only 100% weeks count as completed; partial weeks remain partial circles. Overall
progress and status are not derived from those circles or dates. Both cards visibly
identify their source and do not alter original item counts or snapshot
totals. Forced colors displays numeric week percentages as well as native progress.

The small **Your learning** eyebrow sits above the existing welcome H1 (no redundant
h2). Since profiles lack personal names, the greeting remains role-based.
Layered reference artwork fades into the theme surface from left to right and top to
bottom. Container width bounds and shrinkable generic Cards columns address narrow
layouts without a blanket page-level overflow-hiding rule. After EDS decoration,
adjacent medium/compact AI-selected sections share fluid wrapping rows that grow to
fill the final row; default/wide sections separate runs and lone sections fill the
available width.
Inner card and curriculum-step
grids reflow within their actual available space rather than viewport-based column
counts. Content determines height; there are no fixed dashboard spans, forced card
heights, or fixed-width curriculum steps. Section/keyboard order remains unchanged.
Default learning-collection carousels retain their intentional internal scrolling.

Width requirements are ranked independently of the AI's content order:
**full** (all mandatory defaults), **wide** (Continue Learning, Learning Path,
Learning Spotlight and legacy Recommended Learning/hero), **medium** (Skills
development, Cards, Columns), and **compact** (Learning Stats, Achievements,
explore Categories). Full/wide sections always occupy their own row; only adjacent
medium/compact panels may share one. Their preferred bases are 34rem/22rem, clamped
to available space; these are not fixed widths. The central frontend map in
`scripts/mock-learner-page.js` sets `data-layout-width` before decoration, and grouping
happens afterward. Missing width definitions fail explicitly. Carousel card widths
are container-bounded rather than viewport-column counts, preserving readable cards
with the sidebar present. No backend plan, inventory or section order is changed.

The greeting labels the region; cards use semantic lists/articles and H3 titles.
Exact progress uses native labeled PROGRESS. Award dates use TIME and an explicit
/nonofficial notice; awards never gain progress bars. Forced colors retains
native progress and removes decorative backgrounds.
No autofocus, key interception, motion, resize
handlers or focus-hiding behavior is introduced.

<a id="source-exl-academy-personalized-hero-frontend-contract-failure-empty-and-media-behavior"></a>
### Failure, empty and media behavior

Valid empty/unavailable Hero retains its source greeting/message with zero cards and
no controls. Invalid raw content produces an explicit scoped error and fails strict
page staging, preserving safe page error/Retry and the temporary H1.

Optional media uses the existing safe helper: failed supplied media is removed with a
scoped warning and text retained. Generic approved reference artwork decorates cards
without supplied media; it is not asserted to depict that learning object or learner.
The greeting banner is also decorative. Asset provenance and local filenames are
[Listed in the README](../README.md#screenshot-inspired-dashboard-presentation).
Footer icon failures remain separately visible/reportable and are not hidden by this block.


---

<a id="source-exl-academy-cohort-course-outline-frontend-integration"></a>
<a id="source-exl-academy-cohort-course-outline-frontend-integration-cohort-course-outline---phase-29-frontend-integration"></a>
## Cohort Course Outline - Phase 29 frontend integration

**Frontend implementation and controlled local preview only.**
**Not live My Hub integration, Gemini selection or ALM connectivity.**

Backend implementation:
[Course Outline data handler](../../exl-academy-backend/actions/eds-block-orchestrator/course-outline.js).
[The Earlier frontend proposal](exl-academy-demo-handover.md#historical-sources)
is historical; Phase 28's Curriculum title/canonical-binding/header-preview rules win.
Interaction authority:
[My Hub design](exl-academy-demo-handover.md#historical-sources).

<a id="source-exl-academy-cohort-course-outline-frontend-integration-a-git-state-and-files"></a>
### A. Git state and files

| Repository | Initial HEAD | Branch |
| --- | --- | --- |
| Frontend | `0edd32488080e1c9be25a1254344cecf8d2d82a4` | /clean-baseline-2026-12-04 |
| Backend, reference only | `335f99bcb2344505fc81cb73187ab6f1ef79102c` | /clean-baseline-2026-12-04 |

Both started clean. No user changes were discarded. The final frontend commit/hash and
clean-tree checks are supplied in the handoff; resolve this document's commit using
`git log -1 --format=%H -- docs/exl-academy-cohort-course-outline-frontend-integration.md`.
No backend commit, reset/stash/clean/amend, recovery-branch change, push or deployment.

Seven new frontend files and one modified file:

| File | Purpose |
| --- | --- |
| [course-outline-contract.js](../scripts/course-outline-contract.js) | Exact raw DOM/fact/schema/identity/order/status/null reconstruction and validation |
| [cohort-course-outline.js](../blocks/cohort-course-outline/cohort-course-outline.js) | Native accessible accordion, exact supplied content, header states, scoped invalid/error handling |
| [cohort-course-outline.css](../blocks/cohort-course-outline/cohort-course-outline.css) | Scoped responsive hierarchy, controls, progress and focus |
| [course-outline-preview.js](../scripts/course-outline-preview.js) | Isolated local bootstrap using existing EDS registration and retained asset factory |
| [course-outline-preview.html](../drafts/course-outline-preview.html) | Four inert, exact backend-produced examples |
| [POC tests](../test/poc.test.mjs) | Includes focused source/parser/decorator/keyboard-state/error/preview-registration cases |
| This document | Full A-I implementation, preview, checks, boundaries and limits |
| [mock-learner-page-api.js](../scripts/mock-learner-page-api.js) | Small shared inert parser/copy extraction and a lazy preview-only entry point |

No authoring model, package/dependency, global CSS, sidebar, Hero, old decorator or
generated aggregate changes. Existing tests retain their coverage with updated display-copy expectations.

<a id="source-exl-academy-cohort-course-outline-frontend-integration-b-exact-contract-parsing"></a>
### B. Exact contract parsing

[readCourseOutline](../scripts/course-outline-contract.js#L306) reconstructs the exact
Phase 27/28 logical shape from named facts and source reference lists:

- One H2 header, H3 sections and H4 items; exactly four plain DIV cells on every row.
- Separate Context title and **Curriculum title**, not a title used as identity.
- Exact schema/source/version/provenance, canonical learner/program/instance
binding, section/item parent references, unique stable IDs and increasing explicit order.
- Nullable facts are required blank values, distinct from missing, zero or literal null.
- Numeric values must be finite and obey their source status/evidence rules. No
frontend means, inherited child completion, title-derived order or inferred enrollment.
- Known-empty child arrays and unavailable child detail remain distinct.
- Header-only empty/unavailable messages retain their exact supplied semantics.
- No actions/media are approved in Phase 29's actual source. Nonempty action cells,
anchors, images, videos, frames or other controls are rejected, not silently dropped.
The latent backend approved-action capability remains unchanged and needs later approval.

The raw response is one plain DIV containing the named block DIV. Its rows are:

| Exact Row kind fact | Cell 1 | Cell 2 | Cell 3 | Cell 4 in this approved mode |
| --- | --- | --- | --- | --- |
| header | H2, optional P message | Header/context/binding/curriculum P/STRONG facts | Section-ID UL/LI, or empty | Empty |
| section | H3, optional P description | Section/parent/order/state/evidence facts | Item-ID UL/LI, or empty | Empty |
| lesson | H4, optional P description | Item/parent/order/LO/access/state/evidence facts | Empty | Empty |

The exact wire spelling lesson applies to every item row. Item kind separately
preserves course/module/lesson/activity. The reconstructed root retains all eleven
fields: schemaVersion, source, demoOnly, status, reason, message, heading, provenance,
context, binding and curriculum. Enrollment ID remains the source-derived
`${learnerId}/${loId}` key, not a stored enrollment/cohort identifier.

The live synchronous parser remains restricted to its previous twelve names.
[parseCourseOutlineEdsSection](../scripts/mock-learner-page-api.js#L387) is a separate
async preview-only entry point, lazily importing the new reader. It shares the existing
inert-template parsing and safe node-copy path rather than another HTML framework.
Only inert template parsing uses innerHTML; active content is reconstructed with DOM
creation/text nodes after validation. No unvalidated active HTML insertion.

Raw tags/attributes, duplicate/unknown facts, incorrect headings/cells/parents/order,
unsafe content and inconsistent states fail closed. EDS-generated root registration/
Loading metadata is accepted only by the decorator path; incoming raw HTML has its
exact bare class and no predecorated attributes.

Four specimen raw strings and **every reconstructed logical field** were independently
compared to current Phase 28 backend outputs in a read-only in-process check. All matched.
Frontend cannot authenticate a provider or prove catalog ownership from a source marker;
the backend remains the source/relationship authority.

<a id="source-exl-academy-cohort-course-outline-frontend-integration-c-eds-integration-and-live-boundary"></a>
### C. EDS integration and live boundary

The new block exports the ordinary default EDS decorator and uses the existing
learning DOM/progress primitives. The preview calls core decorateSections/decorateBlocks
and the retained module-relative asset factory for one block name plus shared CSS.
No aem.js edit, alternate loader/framework, remote shell replacement or global code-base
mutation.

The authored eight-block inventory and live PAGE_BLOCKS twelve-name list are unchanged.
Neither live My Hub nor normal no-flag My Hub imports/decorates the new block assets.
The backend descriptor remains backend-owned, non-repeatable and planner-ineligible;
its historical frontend-readiness metadata is not rewritten in this frontend-only phase.

Each laboratory example comes from a separate one-block internal plan. The laboratory
is not one repeated-block learner composition and does not relax backend repeatability.
No learner picker, source selection API or live optionalPlan entry.

<a id="source-exl-academy-cohort-course-outline-frontend-integration-d-accordion-source-content-and-accessibility"></a>
### D. Accordion, source content and accessibility

[The decorator](../blocks/cohort-course-outline/cohort-course-outline.js#L36) implements
the approved multiple-open design, not screenshot-inferred behavior:

- All sections with known nonempty children initially collapsed.
- H3 contains a real native button with the exact source title, aria-expanded and a
unique instance-scoped aria-controls panel ID. H4 titles remain source-ordered.
- Native Enter/Space activation; no custom/global key handler, autofocus or focus trap.
- Collapsed panels use native hidden plus the shared hidden CSS; their contents are
neither visible nor in the ordinary focus sequence.
- Collapsing a controlled focused descendant restores focus to its button. Otherwise
activation focus remains undisturbed.
- Multiple sections stay open independently. Repeated toggles change no source data.
- First three sections visible initially; Show more reveals only actual remaining
sections. Show fewer preserves order/expansion and restores focus if necessary.
- Known empty children produce a static H3 row. Unavailable children produce a static
row with truthful unavailable text, not a fake expander or new request.
- Native labeled progress displays exact supplied numbers including zero; unknown
percentage has no bar and does not become 100 from Completed.
- Program title, curriculum title and block H2 stay distinct; no new Hero/page H1.
- Same-node decoration is a no-op. IDs/listeners/content are not duplicated.
- Invalid content is replaced by one scoped alert and logged warning; unsafe root
attributes are removed, the failure notice is visible and neighbors remain intact.

The module uses no timer, autoplay, animated scrolling or transition. Shared reduced-
Motion/forced-color styles and scoped visible focus remain applicable.

<a id="source-exl-academy-cohort-course-outline-frontend-integration-e-responsive-styling-and-controlled-preview"></a>
### E. Responsive styling and controlled preview

Scoped CSS uses existing Roboto/Condensed, learning ink/accent/status tokens, borders/
Radii and native progress. No Tailwind, new fonts/icons/artwork or dashboard redesign.
Mobile-first natural-width wrapping; 16px section padding, 20px from 600px, 24px from
900px. At desktop, title and state use shrinkable grid columns; smaller layouts stack.
Minimum 44px buttons, visible focus, intrinsic status chips and no text clamping.

Run using the existing frontend terminal:

```bash
aem up --no-open --no-stop-other --html-folder drafts --html-mount /
```

Open:
[Controlled preview](http://localhost:3000/course-outline-preview?rum=off).
The existing rum=off option avoids optional preview telemetry. No backend listener,
token, learner API or model request is needed to populate this static page.

Templates are generated from the unchanged escaped Phase 28 renderer at backend
commit `335f99bcb2344505fc81cb73187ab6f1ef79102c`:

| Independent example | Source outcome | Raw rows | Approved data |
| --- | --- | ---: | --- |
| Developer explicit web instance | ready | 10 | 57.5% program, 100/35/0/null sections and source items |
| New Joiner no program | empty | 1 | Exact no-program message |
| Developer no exact selection | unavailable | 1 | Exact selection-required message |
| HR child detail unavailable | ready | 10 | Existing 16.67% program and null detail on fourth section |

No records/titles/progress were authored for the preview. Templates remain inert until
validated, then only their safe block is mounted in the proper EDS section position.
Case containers stay hidden until registration/decoration succeeds. Readiness checks
require all expected blocks and verified output; no success-shaped unregistered state.

Native observations at the current integrated-browser viewport:

- Four actual decorated semantic regions and exact ready/empty/unavailable messages.
- Enter opens orientation; supplied H4 items preserve completed/100 and completed/null.
- Space opens guided exercises while orientation remains open; source 20/70 values.
- Space collapses only orientation and hides its items, retaining the other expansion.
- Enter/Space Show more/fewer reveals/hides the actual fourth static section.
- HR Show more exposes explicit unavailable child detail without a button/bar.
- Keyboard activating controls remain active; visible focus captured in a native crop.
- Reload restores the default collapsed state with the same static source.
- Native screenshots are attached in the chat; crops are not full-page/device acceptance.

The initial native check exposed incorrect EDS nesting: raw blocks were unregistered
despite a ready message. It was fixed at the bootstrap placement/readiness checks and
reproduced in a focused registration test. That initial result is not called a pass.

Exact 1440/768/390 or physical-device/native-overflow measurements were **not executed**:
Current browser tools do not expose viewport resize or permit arbitrary Playwright
execution. CSS/source checks and current-viewport observations are not substituted
for those measurements. Manual follow-up: resize the preview to desktop/tablet/mobile,
open multiple sections and inspect wrapping, focus and overflow before broader acceptance.

<a id="source-exl-academy-cohort-course-outline-frontend-integration-f-tests-lint-and-build"></a>
### F. Tests, lint and build

| Check | Executed result |
| --- | --- |
| Full frontend baseline npm test | 215 passed |
| Focused Outline tests | 36 passed |
| Final complete frontend npm test | 251 passed = 215 retained + 36 new |
| Failed/cancelled/skipped cases | 0 / 0 / 0 |
| Frontend npm run lint | Passed; pre-existing browser-mapping age advisory only |
| Existing npm run build:json | Passed; all three tracked aggregates byte-identical |
| Production bundle/build | Not available: repository has no production bundler/build script; EDS serves native JS/CSS |
| Source HTML and complete DTO parity | All four examples matched unchanged backend output |
| Native current-viewport interactions | Passed observations listed above, separate from unit tests |
| Exact three-width/device emulation | Not executed, unsupported by current browser tools |

Commands:

```bash
npm test
npm run lint
npm run build:json
```

Tests use the existing dependency-free test DOM, extended only inside the new suite
for inert-template construction/focus. They are not a browser layout/screen-reader engine.
Focused cases protect raw grammar/parents/order/title/null/provenance/escaping, malformed
content, independent expansion/collapse, hidden focus, disclosure, idempotence and EDS
registration/error isolation. Existing test files were not changed.

Initial new-code lint errors were corrected; no pre-existing test failure was found.
No package installation, backend regression execution or source/contract update.

<a id="source-exl-academy-cohort-course-outline-frontend-integration-g-preservation"></a>
### G. Preservation

Backend repository, Phase 27 dataset/projection/validation and Phase 28 contract remain
unchanged. Existing Hero, sidebar, global shell, old blocks/styles, live parser names/
Page API schema v2, one-plus-five/six-total planning, learner selection, old asset
inventories and normal My Hub behavior are preserved.

Only the existing raw parse/copy routine is shared with the new preview entry. Live
envelope/name validation and controller flow remain unchanged. No backend endpoint,
gemini descriptor/prompt/planner change, live curriculum request or new data.
The static HTML is an approved development example, not a raw ALM capture.

<a id="source-exl-academy-cohort-course-outline-frontend-integration-h-limitations"></a>
### H. Limitations

- Not live API/My Hub integration, ALM connectivity, real Gemini planning or production
deployment. Native network/provider counts were not independently instrumented.
- No approved navigation/media, so no actions/images/videos are created.
- Exact desktop/tablet/mobile viewport metrics, manual screen-reader/WCAG certification,
physical devices, other browser engines and full branded-shell acceptance are unverified.
- Production bundle command does not exist; authoring JSON build is not mislabeled as it.
- Earlier shell 403/backend-listener limits were neither tested nor worked around here.

<a id="source-exl-academy-cohort-course-outline-frontend-integration-i-next-recommendation"></a>
### I. Next recommendation

Review this frontend/controlled preview first. Recommend a separately approved Phase 30
for fixed-width/native accessibility acceptance and a coordinated source-gated live
composition decision. Review frontend/backend readiness, source ownership, nullable
states and exact raw compatibility before any planner/page activation; preserve Hero,
six-slot budget and normal My Hub.

**Phase 30 has not started. Nothing is pushed, deployed or published.**


---

<a id="historical-sources"></a>
## Historical source documents

Earlier reports, proposals, audits, wireframes, and roadmaps are preserved unchanged on
`demo/clean-baseline-2026-12-04` in this repository. For example:

```sh
git show demo/clean-baseline-2026-12-04:docs/exl-academy-cohort-course-outline-frontend-contract-proposal.md
```

Available historical documents:

- `docs/exl-academy-cohort-course-outline-frontend-contract-proposal.md`
- `docs/exl-academy-cohort-course-outline-live-integration-readiness.md`
- `docs/exl-academy-cohort-course-outline-roadmap.md`
- `docs/exl-academy-design-foundation.md`
- `docs/exl-academy-existing-block-audit.md`
- `docs/exl-academy-final-demo-validation.md`
- `docs/exl-academy-my-hub-block-roadmap.md`
- `docs/exl-academy-my-hub-redesign-spec.md`
- `docs/exl-academy-my-hub-wireframes.md`
- `docs/exl-academy-visual-composition.md`

## cohort and course detail pages

See the README sections of both repositories. Frontend: `blocks/cohort-detail`,
`blocks/course-detail`, `scripts/detail-pages.js`, `styles/detail-pages.css`. Backend:
`actions/mock-detail-pages`, `mocks/cohort-details.mock.json`, `mocks/course-details.mock.json`.
The backend must be restarted to serve the new routes. AEM Assets has no matching catalog
course, so no AEM Assets course or cohort is included.
