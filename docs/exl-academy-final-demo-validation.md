# EXL Academy - Final Demo Validation

**Phase 20: validation-only. Final decision: CONDITIONALLY READY, pending remote-shell
access and the user's review/acceptance.**

**Phase 22 operating update:** the visible learner selector is removed. Supply an explicit
valid `learner` URL parameter; missing IDs no longer default to Developer. Section 10's
selector interaction results remain historical Phase 20 evidence, not current controls.
The runbook below now uses URL-only navigation. See the
[current block audit and testing procedure](exl-academy-existing-block-audit.md).

**Shell recovery update - December 4, 2026:** the canonical development header/footer
modules now return HTTP200 with cross-origin access allowed. A fresh native browser
document rendered the actual header/navigation/footer on normal My Hub and alongside
all eight ready authored learning blocks. The menu opened and closed successfully.
No application code, environment mapping, alternate origin or replacement shell was used.
Reload existing tabs to retry their previously failed module imports. The Phase20
HTTP403 observations below remain the historical validation record; the module-access
blocker is no longer reproduced in this follow-up. User acceptance and the previously
documented certification limits remain pending.

The local synthetic learning pipeline passed fresh validation. Remote EXL header/footer
module imports returned HTTP403 in both native headless and integrated browser checks,
so the full branded walkthrough must not be treated as accepted yet.

Status vocabulary: **PASS**, **FAIL**, **NOT VERIFIED**, **BLOCKED**.
The companion Phase 20 report contains the detailed JSON/PNG evidence and exact paths.

## 1. Final system architecture - PASS

The existing loopback synthetic experience is:

`selected learner ID -> validated local context -> backend availability -> real Gemini
names/order -> semantic handlers -> typed JSON -> escaped raw HTML -> strict inert
frontend parser -> detached local EDS decoration -> atomic ordered composition`.

Source references:
[DOM contract](exl-academy-new-block-frontend-contracts.md),
[visual composition](exl-academy-visual-composition.md),
[backend integration](../../exl-academy-backend/docs/exl-academy-backend-block-integration.md)
and [personalization](../../exl-academy-backend/docs/exl-academy-gemini-personalization.md).
No application behavior was changed during validation.

## 2. Ten learner profile summary - PASS

All live context responses matched the current selected-only fixture context, including
persona, interests and source evidence. The roster remains:

| ID | Role | Merged activity | Recorded hours |
| --- | --- | ---: | ---: |
| DEMO_USER_001 | Developer | 10 | 5.83 |
| DEMO_USER_002 | Business | 9 | 7.58 |
| DEMO_USER_003 | Manager | 9 | 2.42 |
| DEMO_USER_004 | Data Scientist | 9 | 8.17 |
| DEMO_USER_005 | UX Designer | 9 | 4 |
| DEMO_USER_006 | Marketing Specialist | 9 | 3.58 |
| DEMO_USER_007 | Project Manager | 9 | 9.58 |
| DEMO_USER_008 | HR Professional | 7 | null |
| DEMO_USER_009 | Cloud Engineer | 8 | 4.58 |
| DEMO_USER_010 | New Joiner | 2 | 0.25 |

These are fictional URL-selected profiles, not authenticated users. The original
Business baseline still has no activity; its merged history comes from the approved
Phase15 supplement.

## 3. Catalog and activity integrity - PASS; supplied count label corrected

Fresh existing validators and check commands confirmed:

- 300 courses/30 programs; 281/21 additions and original19/9 preserved.
- Unique exact IDs,126 program-course references, valid ordered membership/prerequisites
  and no prerequisite cycle.
- Technology70, Business42, Leadership33, Data & AI52, Design & UX28, Marketing28,
  Project Management28; original19 remain unclassified.
- 77 supplemental enrollment records,23 goals,39 skills,10 fictional assessments,
  335 events,84 sessions,4 explicit awards and2 internal synthetic completion records.
- Nine enrolled-program progress projections agree with existing `deriveProgramProgress`;
  one original legacy program retains null membership.
- Recorded sessions total2,760 minutes/46 hours; HR time remains null. Rounded individual
  hour summaries are not substituted for raw recorded minutes.

**FAIL - supplied label only:** “77 new course enrollments” is not the actual dataset.
The unchanged supplement contains **68 courses +9 programs =77 enrollment records**.
No data was changed to fit that label.

## 4. Gemini personalization behavior - PASS

Ten fresh initial page requests used the default real backend provider. Each actual
browser response was captured and validated; no fake client, API interception, old
Terminal body or fixed composition was used for live acceptance.

Plans contain only names/order, remain one to six occurrences, and are validated
against current availability and registry repeatability. Different valid calls may
produce different orders and subsets.

Invalid/unknown/unavailable names, legacy blocks, malformed JSON, extra content/HTML,
wrong schema and over-limit/repetition violations passed fresh controlled regression
tests. The model was not manipulated to generate unsafe output.

## 5. Dynamic availability rules - PASS

All eleven implemented names are statically approved, but only ready names reach Gemini.
All current learners have usable Hero, Columns, Cards, Stats, Skills and Categories.

| Learner | Continue | Path | Achievements |
| --- | --- | --- | --- |
| 001 | ready | blocked: explicit choice needed for multiple programs | ready |
| 002 | ready | ready | empty |
| 003 | empty | ready | ready |
| 004 | ready | ready | ready |
| 005 | ready | ready | empty |
| 006 | ready | ready | empty |
| 007 | empty | ready | ready |
| 008 | empty | ready | empty |
| 009 | ready | ready | empty |
| 010 | ready | empty: no enrolled program | empty |

Spotlight and Recommendations are blocked for all ten without approved providers.
No first/random/highest-progress choice or interest-derived recommendation is inserted.
Null active-program metrics do not block Stats or become zero.

## 6. Eight EDS block status - PASS with distinct source gates

| Block | Validation |
| --- | --- |
| Spotlight | Fresh controlled backend-to-native contract; absent from ordinary plans |
| Stats | Live counts/decimals/zero/null; controlled full contract |
| Continue | Live exact STARTED courses only |
| Recommended | Fresh controlled contract; absent from ordinary plans |
| Path | Live explicit program sequence/progress and controlled disambiguated Developer path |
| Skills | Live evidence-backed scores/labels and unassessed data |
| Categories | Real seven-category counts and source taxonomy |
| Achievements | Explicit awards, related completion/date and internal-record availability |

All eight, plus original Hero/Cards/Columns, passed a fresh backend-generated controlled
payload through the strict native parser and actual local decorators. Same-node repeated
decoration was identical, exact call counts matched and code-base mutation was restored.
Controlled contracts are not real Gemini selections.

## 7. Backend-to-frontend data flow - PASS

The backend owns all content. Gemini does not select IDs, generate descriptions/URLs/
HTML, infer progress/proficiency or create awards. Source fields and type prefixes
remain exact.

The frontend sends only the selected learner ID to the existing page API. Availability
and minimal signals were recorded from each actual context with the current resolver.
Those projections are not claimed as intercepted Google wire payloads.

## 8. API and HTML contracts - PASS

Fresh valid contexts:10 HTTP200. Fresh initial combined pages:10 HTTP200.
Unknown context/page:the existing safe HTTP404 and `Unknown demo learner ID.` error.

Each complete page body matched existing backend-owned output, the unchanged schema1
synthetic envelope, indexes/order, names, escaped HTML and omission contract.

Fresh controlled tests covered four-cell direct-DIV structure, H2/H3, named facts,
empty interior/trailing cells, escaping, supplied internal links/images and rejection
of unsafe/malformed content. No validator was weakened.

## 9. Ten-learner end-to-end results - PASS

Returned order exactly matched the native rendered order for each response:

| ID | Actual selected/rendered order |
| --- | --- |
| 001 | Hero, Continue, Skills, Achievements, Categories |
| 002 | Hero, Continue, Path, Skills, Categories |
| 003 | Hero, Path, Skills, Stats, Achievements |
| 004 | Hero, Continue, Skills, Stats, Categories |
| 005 | Hero, Continue, Path, Skills, Stats |
| 006 | Continue, Path, Skills, Stats, Categories |
| 007 | Hero, Achievements, Categories |
| 008 | Hero, Path, Skills, Stats, Categories |
| 009 | Continue, Path, Skills, Stats |
| 010 | Hero, Continue, Skills, Categories |

This is measured output, not a future expected layout. There were46 initial sections,
ten distinct compositions and no selected omissions. Three/four/five-section valid
plans were not padded to six.

## 10. Dynamic learner switching - PASS

Native keyboard traversal covered001 through010 and back to001, then four
representative revisits. Each selection matched its URL/current context.
Unrelated query parameter and fragment survived, history length remained stable
with the existing replaceState behavior, and no old sections accumulated.

## 11. Responsive results - PASS

All ten profiles were tested at1440px. Developer, Manager, Data Scientist and New
Joiner each retained their actual response across320,360,390,430,600,768,1024,1200,1440px.

All36 representative observations passed exact widths, no horizontal overflow,
vertical card containment, full text, complete paths, null/zero distinction, section
sequence, correct gutters and no missing-block placeholders.
These are native CSS viewport emulations at DPR1, not physical devices.

## 12. Accessibility results - PASS; certification NOT VERIFIED

Fresh native checks covered one H1, H2/H3/regions, keyboard selection, visible focus,
native progress/meter names/values, no duplicate IDs/positive tabindex, supplied-alt
rules, readable unavailable/evidence text and minimum44px selector targets.

806 computed opaque text contrast pairs had zero threshold failures. Reduced-motion
controls and forced-color mode were exercised. No manual screen-reader, Safari,
physical-device or complete WCAG certification was performed.

## 13. EDS asset loading - PASS

Initial24 registered assets (11 JavaScript,13 block/theme/control stylesheets) finished
before local shell-module loading. Captured asset body hashes matched current checkout
bytes, proving current frontend source was served.

All subsequent in-page selections/revisits loaded zero additional registered assets.
Each selected JavaScript decorator executed once per occurrence; Hero is CSS-only.
Controlled same-node repetition and retained references after code-base mutation passed.

## 14. Loading, error and Retry - PASS

The user paused the identified backend in its owning terminal. The actual Manager
request failed with `net::ERR_CONNECTION_REFUSED`, safe error/Retry appeared and old
results were empty. After user restoration, actual Retry returned the correct ready
Manager page and preserved URL parameters.

Loading/aria-busy and old-content clearing passed a controlled native latency test.
The earlier Business request was aborted; New Joiner stayed selected and ready.
Existing fresh controlled tests also cover delayed stale responses.

An initial outage coordination miss and a rapid native type-ahead test-input issue
were retained as diagnostic evidence. Only validation scripts were corrected; no
controller, cancellation or provider behavior changed.

## 15. Normal My Hub preservation - PASS; shell access BLOCKED

Fresh native normal-page checks observed no selector/mock state, zero synthetic API
requests and zero new registered JavaScript/CSS assets. Singleton shell containers
and the closed normal ALM/Runtime boundary are preserved.

**BLOCKED:** remote `experienceleague-dev.adobe.com` header/footer module requests
returned403, including a fresh integrated-browser normal-page check. Empty shell
containers are not proof of successful remote decoration. No workaround, replacement
header/footer or access bypass was attempted.

## 16. Performance measurements - PASS; provider-only timing NOT VERIFIED

Ten actual primary samples:

| Metric | Minimum | Maximum | Average |
| --- | ---: | ---: | ---: |
| Context HTTP | 10.80ms | 16.60ms | 13.76ms |
| Combined page HTTP | 902.25ms | 3571.36ms | 1699.24ms |
| Browser observed ready | 931.01ms | 3675.81ms | 1768.85ms |
| Context JSON bytes | 234857 | 261541 | 251698.4 |
| Page JSON bytes | 3090 | 9930 | 7034.8 |

Page timing includes context/provider/data/population/rendering; browser timing includes
navigation/assets/staging and polling resolution. Test pacing is excluded.
**NOT VERIFIED:** separate Gemini transport latency, because the endpoint exposes no
such timer. Local CPU timing is not substituted.

The full context catalog stays backend/browser-side; minimal planner inputs exclude
catalog/history/IDs/HTML/credentials. Existing controlled planner tests verify this.

## 17. Automated regressions - PASS

Fresh commands, not prior phase counts:

- 955 backend tests in16 selected relevant suites; zero failed/skipped.
- 180 complete frontend tests; zero failed/skipped.
- Full frontend lint and backend lint (63 files, zero errors/warnings).
- Existing catalog/activity check commands.
- Actual authoring JSON build; aggregates remained byte-identical.

Invalid provider/parser/data, empty/null, unavailable blocks, original components,
authoring, retained assets, selection, races/Retry and closed normal behavior were
covered. No install, manifest change or test weakening.

## 18. Visual evidence - PASS for learning surfaces; shell BLOCKED

The companion report links six actual learner full-page extents and eight authored
block crops. Dimensions were checked against PNG capture extents.

Representative names: `DEMO_USER_001-desktop-full.png`, `DEMO_USER_001-mobile390-full.png`,
`DEMO_USER_003-desktop-full.png`, `DEMO_USER_003-tablet768-full.png`,
`DEMO_USER_004-desktop-full.png`, `DEMO_USER_010-desktop-full.png`.

The remote403 leaves branding/navigation/footer absent in these checks. Do not call
the captures complete branded-shell acceptance. Authored crops are controlled fixtures,
not real recommendation/feature selections.

## 19. Remaining limitations

- **BLOCKED:** remote EXL shell module access403; restore authorized access/environment
  availability before a full branded demonstration.
- **NOT VERIFIED:** separate provider timing/wire-payload measurement, manual screen
  reader, Safari, physical devices and full WCAG certification.
- Intentional gates: no Spotlight/recommendation provider, active-program aggregate,
  approved artwork/navigation or downloadable credentials.
- Dirty accumulated worktrees are not published/self-contained application releases.
- URL profiles are synthetic demo selection, not authentication.

No application fix or additional feature was introduced to hide these limitations.

## 20. Final demo-readiness decision

**CONDITIONALLY READY.** The supervised local synthetic learning pipeline is validated.
Do not treat the full branded EXL walkthrough as accepted until the remote shell modules
load successfully and the user explicitly reviews/accepts the evidence.

Phase20 changed no existing application/data/contract/policy file. Only this requested
documentation and session validation evidence were created. No commit/push or additional
development phase.

## Demo runbook

### Prerequisites

Use the existing Node/npm dependencies and AEM CLI; do not install packages for this
handoff. The backend's private existing `GEMINI_API_KEY` and optional `GEMINI_MODEL`
configuration must be valid. Never place a key in browser code or paste secrets.
No ALM token is needed for the synthetic demo.

The full shell also needs authorized browser access to the remote EXL module origin.
Check its availability before demonstrating branding/navigation.

### Startup

From the workspace parent, in separate owning terminals:

```sh
cd exl-academy-backend
npm run start:mock-for-you
```

```sh
cd exl-academy
aem up --no-open --no-stop-other --html-folder drafts --html-mount /
```

Expected frontend `http://localhost:3000`, backend `http://127.0.0.1:9081`.
Do not start a duplicate process or stop an unidentified listener.

### Learner URLs

- [Developer](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_001)
- [Business](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_002)
- [Manager](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_003)
- [Data Scientist](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_004)
- [UX Designer](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_005)
- [Marketing Specialist](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_006)
- [Project Manager](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_007)
- [HR Professional](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_008)
- [Cloud Engineer](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_009)
- [New Joiner](http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_010)

Manually enter a complete learner URL and navigate. Expect the URL and returned profile
to agree; wait for ready feedback. Reload preserves that learner, and browser Back/Forward
uses ordinary document history. There is no learner-switching UI or default learner.
Valid Gemini plans may differ between calls.
Do not add `mockForYou=1`, which takes precedence and opens a different demo.

Spotlight/Recommendations are normally absent because sources are unavailable, not
broken renderers. Unavailable metrics and Not assessed are truthful data states.
The persistent synthetic disclaimer and nonofficial award notices distinguish this
from a signed-in learner experience.

Use Retry for a recoverable error after restoring the backend. Do not expose provider
configuration or force a fallback page. [Normal My Hub](http://localhost:3000/my-hub)
must remain separate and closed to synthetic data.
