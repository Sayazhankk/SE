# Task 05 - Risk Register

Project: Expense Tracker | Baseline: commit `cfbb393`, tag `baseline`
Author: <YOUR SURNAME AND NAME> | Date: 21 November 2026

Scoring: likelihood (L) 1-3 and impact (I) 1-3, score = L x I (1-9).
- Likelihood: 1 = unlikely, 2 = possible in normal use or by a deliberate user, 3 = likely in normal use.
- Impact: 1 = cosmetic or documentation, 2 = wrong results or lost data for one user, 3 = arbitrary code execution or exposure of files.

Only findings marked **Confirmed** in `docs/evidence/ai-risk-review.md` are in this register.
The scores below are my own judgment and the reasons are given in each row.
"Residual risk" is the expected value after the mitigation. It will be updated in Task 07
only with scores supported by real before/after test evidence.

## 1. Register (summary)

| ID | Category | Risk | Component | L | I | Score | Rank |
|---|---|---|---|---|---|---|---|
| RR-01 | Security | Stored XSS through `innerHTML` | `src/app.js` | 2 | 3 | **6** | **1** |
| RR-02 | Security | Path traversal and dotfile serving | `index.js` | 2 | 3 | **6** | **2** |
| RR-03 | Testing | `storage.js`, `app.js`, `index.js` have no tests | `tests/` | 2 | 2 | 4 | 3 |
| RR-04 | Correctness | Negative amounts accepted | `index.html`, `src/app.js` | 2 | 2 | 4 | 4 |
| RR-05 | Documentation | README says 7 tests, suite has 8 | `README.md` | 3 | 1 | 3 | 5 |
| RR-06 | Correctness | Duplicate ids make delete remove several rows | `src/app.js`, `src/calculator.js` | 1 | 2 | 2 | 6 |
| RR-07 | Testing | `other` (+7%) branch not covered by a test | `tests/calculator.test.js` | 2 | 1 | 2 | 7 |

Categories covered: security, correctness, testing/maintainability, documentation.

The two risks selected for corrective action are **RR-01** and **RR-02**. They share the
highest score and the highest impact, both are reproduced by me, and both have small fixes.

## 2. Register (detail)

### RR-01 - Stored XSS through `innerHTML` (AI finding R8)
- Cause -> event -> consequence: `render` builds table rows by concatenating `e.title` into `innerHTML` -> a user enters HTML such as `<img src=x onerror=alert(1)>` as the title -> the script runs on every page load, because the record is saved in localStorage.
- Affected component: `src/app.js`, function `render`.
- Evidence: `docs/evidence/xss-broken-image.png`, `docs/evidence/xss-alert.png`. The dialog with the text `1` appeared after reloading the page.
- Score: L2 (local single-user app, but nothing stops the input), I3 (script execution) = **6**.
- Mitigation: build cells with `textContent` instead of `innerHTML`.
- Owner: <YOUR NAME> (developer).
- Verification plan: re-enter the same title and reload; no dialog must appear and the title must show as plain text. Run `npm test` and `npm run lint`.
- Expected residual risk: low. Other inputs (category, amount) are not user-typed strings, but this will be rechecked in Task 07.

### RR-02 - Path traversal and dotfile serving (AI finding R9)
- Cause -> event -> consequence: `index.js` joins `req.url` to the project folder without checking the result -> a client requests `/../file` or `/.gitignore` -> files outside the project folder or hidden files are returned.
- Affected component: `index.js`.
- Evidence: `curl --path-as-is http://localhost:3000/../outside.txt` returned `SECRET-OUTSIDE-ROOT` (file in the repository root, outside `project/`); `curl -i http://localhost:3000/.gitignore` returned `200 OK` and the file content. Saved in `docs/evidence/path-traversal.txt`.
- Score: L2 (needs a deliberate request, local server), I3 (reads files outside the project) = **6**.
- Mitigation: resolve the requested path, serve it only if it stays inside the project folder, and refuse dotfiles and non-public files.
- Owner: <YOUR NAME> (developer).
- Verification plan: repeat both `curl` commands (expect 403 or 404), add an automated test that starts the exported server on a free port and requests `/../` and `/.gitignore`, and confirm `/` still returns 200.
- Expected residual risk: low. The server remains a minimal prototype server and should not be exposed to a network.

### RR-03 - No tests for `storage.js`, `app.js`, `index.js` (AI finding R7)
- Cause -> event -> consequence: tests exist only for `calculator.js` -> a regression in storage, rendering or the server -> `npm test` stays green while the app is broken.
- Evidence: `docs/evidence/baseline-coverage.txt` lists only `calculator.js`.
- Score: L2, I2 = 4.
- Mitigation: add the server tests from RR-02; storage tests are optional.
- Owner: <YOUR NAME>.
- Verification plan: `npx jest --coverage` after the change must list `index.js`.
- Expected residual risk: medium (UI and storage still untested).

### RR-04 - Negative amounts accepted (AI finding R2)
- Cause -> event -> consequence: no `min` on the amount input and no check in `app.js` -> user enters `-50` -> totals become negative.
- Evidence: `docs/evidence/negative-amount.png` (`$-50.00`, adjusted `$-52.50`, total `-52.50`).
- Score: L2, I2 = 4.
- Mitigation: add `min="0.01"` to the input and reject non-positive or non-finite amounts in `app.js`.
- Owner: <YOUR NAME>.
- Verification plan: submit `-50` and `0`; neither may be stored.
- Expected residual risk: low.

### RR-05 - README test count is wrong (AI finding R5)
- Cause -> event -> consequence: README was not updated after a test was added -> a reader or agent trusts the number -> false expectation, or a test deleted to match the document.
- Evidence: `npm test` printed `Tests: 8 passed`; README says 7.
- Score: L3, I1 = 3.
- Mitigation: correct the README (or avoid a hard-coded number).
- Owner: <YOUR NAME>.
- Verification plan: compare README with `npm test` output.
- Expected residual risk: very low.

### RR-06 - Duplicate ids (AI finding R1)
- Cause -> event -> consequence: `Date.now().toString()` as id -> two rows created in the same millisecond share an id -> deleting one removes both.
- Evidence: `same id: true` and `left: 0` from my `node -e` checks.
- Score: L1 (hard to hit by hand), I2 = 2.
- Mitigation: not planned in this assignment; accepted and documented.
- Owner: <YOUR NAME>.
- Verification plan: n/a.
- Expected residual risk: unchanged (accepted).

### RR-07 - `other` (+7%) rule has no test (my own finding H1)
- Cause -> event -> consequence: no test for the `other` branch -> someone changes the rate or the branch -> no test fails.
- Evidence: `baseline-coverage.txt` reports uncovered line 11 in `calculator.js`.
- Score: L2, I1 = 2.
- Mitigation: add one test for `other` returning +7%.
- Owner: <YOUR NAME>.
- Verification plan: `npx jest --coverage` must show line 11 covered.
- Expected residual risk: very low.

## 3. Findings not in the register

Not confirmed, so not scored: R3 (NaN amount), R6 (script order), R12 (agent behavior).
Unsupported by my checks: R4 (rounding), R10 (`globals` version), R11 (missing `project/` folder).
See `docs/evidence/ai-risk-review.md`.
