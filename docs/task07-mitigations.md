# Task 07 - Mitigation and Verification

Project: Expense Tracker | Baseline: commit `cfbb393`, tag `baseline`
Author: <YOUR SURNAME AND NAME> | Date: 21 November 2026

Two confirmed risks from the register (`docs/risk-register.md`) were selected because they
share the highest score (6) and the highest impact (3): **RR-01** (stored XSS) and
**RR-02** (path traversal and dotfile serving).

Review process: the code changes below were written with AI assistance. I read each diff
before accepting it, ran the tests myself, and repeated the manual reproductions that
originally confirmed the risks. <FILL IN: which assistant proposed the code, and whether you changed anything in it>

## 1. Mitigation record: RR-02 - Path traversal and dotfile serving

| Item | Value |
|---|---|
| Risk | RR-02 (AI finding R9) |
| Component | `project/index.js` |
| Commit | `05df106` (code and tests); evidence re-run committed afterwards |
| Change | Added `resolveRequestPath(rawUrl, root)`: strips the query string, decodes the URL, resolves the path against the project folder, refuses any path that leaves the folder, and refuses any path segment that starts with a dot. The server answers `403 Forbidden` for refused requests. `index.js` now exports `{ server, resolveRequestPath }`. |
| Tests added | New file `project/tests/server.test.js` (9 tests): path mapping, query string, `../` traversal, encoded traversal (`%2e%2e`, `..%2f`), dotfiles, and three HTTP checks against a real server started on a free port. |

### Evidence

| Check | Before | After |
|---|---|---|
| Manual: `curl --path-as-is /../outside.txt` | Returned `SECRET-OUTSIDE-ROOT` (baseline reproduction, `docs/evidence/path-traversal.txt`) | `HTTP/1.1 403 Forbidden` |
| Manual: `curl /.gitignore` | `200 OK` with file content | `HTTP/1.1 403 Forbidden` |
| Manual: `curl /` | 200 | `root: 200` |
| `npm test` | New test file run against the old `index.js`: 9 failed, 10 passed (19 total). The failures were `resolveRequestPath is not a function` and `server` undefined, so they show the function did not exist, not that they caught the hole. | 19 passed, 2 suites |
| `npm run lint` | clean | clean |

Files: `task07a-before-test.txt`, `task07a-after-test.txt`, `task07a-after-lint.txt`,
`task07a-after-coverage.txt`, `task07a-after-curl.txt`.

Note on a first attempt: my first manual `curl` run after the change returned `200 OK`,
because the local server had been started before the edit and was still running the old
code. I restarted the server and repeated the check. The file `task07a-after-curl.txt`
contains the second run (timestamp 05:29:49), which shows the two `403` responses and
`root: 200`.

Coverage after the change: `index.js` 82.05% statements, 80.95% branches; uncovered lines
20, 46-48 and 57-58 (malformed URL handling, the 404 response and the `npm start` entry).

### Remaining limitations
- Non-hidden files inside the project folder are still served (`package.json`, `README.md`,
  files in `tests/` and `node_modules/`).
- Symbolic links were not tested.
- The 404 and malformed-URL paths are not covered by tests.
- The server is a prototype and must not be exposed to a network.

## 2. Mitigation record: RR-01 - Stored XSS through `innerHTML`

| Item | Value |
|---|---|
| Risk | RR-01 (AI finding R8) |
| Component | `project/src/app.js`, function `render` |
| Commit | `859a480` |
| Change | The four table cells of an expense row are now created with `document.createElement('td')` and filled with `textContent`, instead of concatenating the title into an `innerHTML` string. |
| Tests added | None. `app.js` depends on the DOM, and a DOM test would need `jsdom`, a new dependency. `AGENTS.md` forbids dependency changes without human approval, so the check is manual. |

### Evidence

| Check | Before | After |
|---|---|---|
| Manual: title `<img src=x onerror=alert(1)>`, page reloaded | Broken-image icon in the table, then a dialog with the text `1` after reload (`xss-broken-image.png`, `xss-alert.png`) | The title is shown as plain text, no dialog appeared (`xss-after-fix.png`). The same record was still in localStorage. |
| `npm test` | 19 passed | 19 passed |
| `npm run lint` | clean | clean |

Files: `task07b-after-test.txt`, `task07b-after-lint.txt`, `xss-after-fix.png`.

### Remaining limitations
- No automated test covers this fix. It was verified by one manual reproduction with one payload.
- Only the `render` row cells were changed. Other places that write to the DOM were not
  re-audited in depth; `totalsList` already used `textContent` in the baseline code.

## 3. Baseline vs final checks

| Check | Baseline (`cfbb393`) | Final (after `859a480`) |
|---|---|---|
| `npm test` | 8 passed, 1 suite | 19 passed, 2 suites |
| `npm run lint` | clean | clean |
| Coverage | `calculator.js` only: 96.29% statements | `calculator.js` 100% statements; `index.js` 82.05% (measured after Task 07A) |

Tests and checks **not executed**:
- No automated test for `src/app.js` or `src/storage.js`.
- Coverage was not re-run after the Task 07B change (it does not affect covered files).
- The full UI was not re-tested manually (adding and deleting expenses, all four categories)
  after the Task 03 and Task 07 changes. <ADD a manual check result here if you do one>

## 4. Updated risk scores

Scores are my judgment, based on the evidence above.

| ID | Risk | Before (L x I) | After (L x I) | Status and reason |
|---|---|---|---|---|
| RR-01 | Stored XSS | 2 x 3 = 6 | 1 x 3 = 3 | Mitigated. The reproduced payload no longer runs. Residual: one manual check only, no automated test. |
| RR-02 | Path traversal and dotfiles | 2 x 3 = 6 | 1 x 2 = 2 | Mitigated. Both reproductions now return 403 and automated tests cover them. Residual: other project files are still served, symlinks untested. |
| RR-07 | `other` (+7%) branch had no test | 2 x 1 = 2 | 1 x 1 = 1 | Resolved in Task 03 by the test `other applies 7% tax`. |
| RR-03 | Missing tests for `storage.js`, `app.js`, `index.js` | 2 x 2 = 4 | 2 x 2 = 4 | Partly reduced: `index.js` now has tests. `app.js` and `storage.js` still have none, so the score is unchanged. |
| RR-04 | Negative amounts accepted | 2 x 2 = 4 | 2 x 2 = 4 | Open. Not in scope for this assignment. |
| RR-05 | README says 7 tests | 3 x 1 = 3 | 3 x 1 = 3 | Open. The suite now has 19 tests, so the README is further out of date. |
| RR-06 | Duplicate ids | 1 x 2 = 2 | 1 x 2 = 2 | Open. Accepted risk. |

## 5. Trade-offs

- Two mitigations were chosen on purpose, as the assignment asks. Open risks (RR-03 to RR-06)
  are documented, not hidden, and are considered in the release decision.
- Adding `jsdom` would allow an automated XSS test, but it would change dependencies, which
  needs human approval under `AGENTS.md`.
