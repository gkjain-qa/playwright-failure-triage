# Playwright failure triage

A small prototype that reads a Playwright test report and sorts each failure into a likely cause, so a person can see at a glance what to look at first.

**Status:** early prototype. Rule-based triage works on the demo failures below. An AI-assisted step for the failures the rules can't place is planned and not built yet.

## What it does

When a CI run has failing tests, the usual questions are: is this a real bug, a flaky test, or a problem with the environment? This project reads the JSON report from a Playwright run and labels each failure:

| Category | Typical sign |
|---|---|
| environment | network errors, connection resets, `page.goto` timeouts |
| test-data-drift | count or data assertions that no longer match |
| product-bug | the page loaded but the text or value is wrong |
| locator-drift | timeout while waiting for an element that isn't there |
| unknown | anything the rules don't recognise |

## Demo site

The tests run against the public Playwright practice app: https://demo.playwright.dev/todomvc

No private or company applications, data or code are used anywhere in this repo.

## What's in the repo

- `tests/todo.spec.ts`: 3 normal tests (add, complete, count).
- `tests/planted-failures.spec.ts`: 4 deliberately failing tests, each labelled with the cause it should be triaged as. Skipped unless `PLANTED` is set.
- `scripts/triage.ts`: reads the JSON report, applies the rules, prints each failure with its category, and for the planted tests compares against the expected label.
- `.github/workflows/playwright.yml`: runs the normal tests in GitHub Actions.

## Run it

```bash
npm install
npx playwright install chromium

# normal tests
npx playwright test

# planted failures (PowerShell)
$env:PLANTED=1; npx playwright test --workers=1
# planted failures (macOS/Linux)
PLANTED=1 npx playwright test --workers=1

# triage the planted report
npx tsx scripts/triage.ts reports/planted-report.json
```

Reports are written to `reports/` and are not committed, because they contain local file paths.

## Honest limits

- The rules and the planted failures were written together, so matching all four planted failures is the easy case. Real failures are messier.
- The demo site is a shared public app, so a failure caused by a network blip is a genuine "environment" case, not a bug in the rules.
- Rules look at the error message only. They don't yet use run history, so they can't tell a flaky test from a real bug.

## Planned

- An AI step that only sees failures the rules mark as unknown, and returns a category, a reason and a confidence level. It explains. It does not decide.
- Flaky-test detection from retries and pass/fail history.
- More varied failures: timing, authentication, unknown.
- A sample report generated in GitHub Actions.

Built with help from AI coding tools; I review and run everything myself.

## About

Maintained by Gaurav Jain, a test automation engineer working with Playwright and TypeScript. I help teams migrate Tosca or Selenium suites to Playwright and set up CI.
