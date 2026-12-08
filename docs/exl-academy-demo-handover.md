# EXL Academy - synthetic demo handover

The POC is conditionally ready for an internal synthetic demonstration, not production
or a signed-in learner experience. Start both services and use the ten learner URLs in
the [demo runbook](exl-academy-mock-poc-demo-runbook.md).

## Architecture and boundaries

The local opt-in My Hub page requests a backend-generated schema-v2 EDS page for the
URL-selected fictional learner. The backend owns learner data and block content; Gemini
selects only eligible optional block names and order. The personalized Hero is first,
followed by at most five optional sections. The frontend validates and decorates the
response. No actual enrollment or progress is inferred.

Course Outline is available only in the isolated synthetic preview. It is not eligible
for the planner or included in live My Hub. Its authoritative contracts are the
[backend contract](../../exl-academy-backend/docs/exl-academy-cohort-course-outline-backend-contract.md)
and [frontend integration](exl-academy-cohort-course-outline-frontend-integration.md).
The [live-integration readiness assessment](exl-academy-cohort-course-outline-live-integration-readiness.md)
remains blocked on source and authorization decisions.

## Historical verification and limitations

On 2026-12-08 the prior sign-off recorded ten learner pages and four Outline examples
checked in a native browser, 258 frontend tests and 546 focused backend tests passing.
In an authorized user terminal, all seven listener tests and all 1,322 backend tests
passed under Node v20.20.2. These are historical results, not a claim that the
demo-ready branch has been independently revalidated.

Exact viewport sizes, automated accessibility scanning, measured contrast, 200% zoom,
enabled reduced motion and a real screen-reader session remain unverified. No live ALM,
production deployment or verified provider transport is claimed. Four public Adobe
shell resources returned HTTP 200 in the final checks after an earlier 403; CSP and
IMS CORS warnings remained without a confirmed cause or assigned external owner.
The [runbook](exl-academy-mock-poc-demo-runbook.md) contains optional verification
and recovery steps.

## Previous phase records

The original detailed phase reports remain in the preserved frontend baseline branch,
`demo/clean-baseline-2026-12-04`, at commit
`ccac1b8f79588e394a1296e3a5549cb2ad70709b`. For example:

```sh
git show demo/clean-baseline-2026-12-04:docs/exl-academy-phase34-final-signoff.md
```

The earlier Course Outline proposal is retained as historical design context; the
implemented backend contract takes precedence wherever it differs.
