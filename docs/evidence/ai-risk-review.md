# Task 04 - Read-only Risk Review

Project: Expense Tracker (plain HTML + JavaScript, Jest, ESLint)
Baseline: commit `cfbb393`, tag `baseline`
Author: <YOUR SURNAME AND NAME>
Date of review: 21 November 2026

## 1. How the review was done

| Item | Value |
|---|---|
| AI assistant and model | <FILL IN: name and model of the assistant that produced the review> |
| Date | 21 November 2026 |
| Context given to the assistant | `AGENTS.md` and the source files (`index.js`, `index.html`, `src/*.js`, `tests/calculator.test.js`, `README.md`, `package.json`), combined in `docs/evidence/code-for-ai.txt` |
| How AGENTS.md was provided | <FILL IN: pasted manually into the prompt / loaded automatically by the tool> |
| Files modified by the assistant | None (read-only review) |

### Prompt used

```
Read AGENTS.md and the code below. Act as a read-only reviewer: do NOT modify files
or write patches. List at least 8 candidate risks across these categories:
correctness, maintainability, security, dependency, agent operations.
For each: ID, category, cause -> event -> consequence, affected file, and how I could
verify it. Mark which claims you are unsure about.
```

The assistant returned 12 candidate findings (R1-R12). I did not accept any of them
on trust. Each one was checked by reading the code, running a command, or
reproducing the behavior in the browser. The raw AI answer is kept in
`docs/evidence/ai-risk-review-raw.md`.

Status definitions:
- **Confirmed**: I reproduced it or have direct command/code evidence.
- **Plausible / unverified**: the mechanism is believable but I have not reproduced it.
- **Unsupported**: my check contradicted the claim, or the claim rests on a wrong assumption.

## 2. Summary

12 AI findings evaluated, plus 1 finding I added myself.

| Status | Count | IDs |
|---|---|---|
| Confirmed | 6 | R1, R2, R5, R7, R8, R9 |
| Plausible / unverified | 3 | R3, R6, R12 |
| Unsupported | 3 | R4, R10, R11 |
| Human-found (confirmed) | 1 | H1 |

Categories covered: correctness, maintainability, security, dependency, agent operations (all five).

## 3. Findings and verification

### R1 - Duplicate ids can delete two expenses at once
- Category: correctness
- Component: `src/app.js` (`id: Date.now().toString()`), `src/calculator.js` (`deleteExpense`)
- AI claim: two expenses created in the same millisecond share an id, and deleting one removes both.
- My check (in `project/`):
  - `node -e "const a=Date.now().toString(),b=Date.now().toString();console.log('same id:',a===b)"` printed `same id: true`.
  - `node -e "...deleteExpense(l,'1').length..."` with two expenses sharing id `'1'` printed `left: 0`.
- Status: **Confirmed (mechanism)**.
- Limitation: I showed that equal ids are deleted together. I did not reproduce two UI submissions in the same millisecond, so real-world likelihood stays low.

### R2 - Negative amounts are accepted
- Category: correctness
- Component: `index.html` (amount input has no `min`), `src/app.js` (only `parseFloat`)
- AI claim: a negative amount is stored and makes totals negative.
- My check: entered `-50` in the browser. The row showed `$-50.00`, adjusted `$-52.50`, and both the category total and grand total were `-52.50`.
- Evidence: `docs/evidence/negative-amount.png`
- Status: **Confirmed**.

### R3 - NaN amount may be stored and corrupt data
- Category: correctness
- Component: `src/app.js`
- AI claim: an empty or non-numeric amount produces `NaN`, which propagates into totals and is saved to localStorage.
- My check: not completed. The reproduction suggested by the assistant (forcing the form submit) is questionable, because a normal form submit runs browser validation. The `required` attribute and `type="number"` make this hard to trigger by hand.
- Status: **Plausible / unverified**.
- Next step if time allows: in the browser console, write a record with a non-numeric amount to localStorage and reload.

### R4 - Rounding makes grand total differ from category totals
- Category: correctness
- Component: `src/calculator.js`
- AI claim: totals rounded at different stages can disagree.
- My check: ran 100,000 random expense sets (1-8 items, random categories and amounts) and compared the sum of `totalsPerCategory` with `grandTotal`. Result: `mismatches: 0`.
- Status: **Unsupported** (for this comparison).
- Limitation: I compared category sum vs. grand total only, not the sum of the displayed per-row values.

### R5 - README states the wrong number of tests
- Category: maintainability (documentation)
- Component: `project/README.md`
- AI claim: README says 7 tests, the suite has 8.
- My check: `npm test` reported `Tests: 8 passed, 8 total`. README, section "Testing", says "7 tests".
- Evidence: `docs/evidence/baseline-test.txt`
- Status: **Confirmed**.

### R6 - Script order and implicit globals can break the whole UI
- Category: maintainability
- Component: `project/index.html`, `src/app.js`
- AI claim: `app.js` depends on globals from the other scripts; reordering the script tags causes a `ReferenceError`.
- My check: not done. I did not swap the script tags and reload the page.
- Status: **Plausible / unverified**. The dependency on globals is visible in the `/* global ... */` line at the top of `src/app.js`, but the failure itself is not reproduced.

### R7 - Missing automated tests for most files
- Category: maintainability / testing
- Component: `src/storage.js`, `src/app.js`, `index.js`
- AI claim: only `calculator.js` has tests, so the suite cannot catch UI, storage or server regressions.
- My check: `npx jest --coverage` listed only `calculator.js` (96.29% statements, 85.71% branches, 100% functions). `storage.js`, `app.js` and `index.js` do not appear in the report.
- Evidence: `docs/evidence/baseline-coverage.txt`
- Status: **Confirmed**.

### R8 - Stored XSS through `innerHTML`
- Category: security
- Component: `src/app.js`, function `render` (`tr.innerHTML = '<td>' + e.title + ...`)
- AI claim: a title containing HTML executes script on every page load.
- My check: entered the title `<img src=x onerror=alert(1)>`. A broken-image icon appeared in the table. After reloading the page (F5), a browser dialog with the text `1` appeared, so the script ran. Because the record is saved in localStorage, it runs on every visit.
- Evidence: `docs/evidence/xss-broken-image.png`, `docs/evidence/xss-alert.png`
- Status: **Confirmed**.

### R9 - Path traversal and dotfile serving in the static server
- Category: security
- Component: `index.js` (`path.join(__dirname, urlPath)` with no check)
- AI claim: the server returns files outside the project folder and dotfiles.
- My check (server running with `npm start`):
  - Created `outside.txt` in the repository root (outside `project/`). `curl --path-as-is http://localhost:3000/../outside.txt` returned `SECRET-OUTSIDE-ROOT`.
  - `curl -i http://localhost:3000/.gitignore` returned `HTTP/1.1 200 OK` and the file content (`node_modules`, `.env`).
  - I deleted `outside.txt` afterwards.
- Evidence: terminal output saved in `docs/evidence/path-traversal.txt`
- Status: **Confirmed**.
- Note: the assistant also suggested `/%2e%2e/package.json`. I did not test that variant and make no claim about it.

### R10 - Caret version ranges and a doubtful `globals` version
- Category: dependency
- Component: `project/package.json`
- AI claim: ranges such as `^9.0.0` make installs non-reproducible, and `globals ^17.14.0` may not exist.
- My check: `npm install` succeeded and `npm ls globals` showed `globals@17.14.0`, so the version exists. `npm install` also printed a deprecation warning for `eslint@9.39.5`. A `package-lock.json` is present.
- Evidence: `docs/evidence/baseline-install.txt`
- Status: **Unsupported** for the "version does not exist" claim. The general point about caret ranges is only partly valid because a lockfile exists.

### R11 - AGENTS.md describes a `project/` folder that does not exist
- Category: agent operations
- Component: `AGENTS.md`
- AI claim: the repository has no `project/` subfolder, so the commands in AGENTS.md would fail.
- My check: `ls` in the repository root showed `AGENTS.md  docs/  package-lock.json  project/`. The folder exists and `package.json` is inside it.
- Status: **Unsupported**. The assistant inferred the layout from the pasted text instead of the real directory.

### R12 - An agent may silently "fix" known issues
- Category: agent operations
- Component: `AGENTS.md` sections 9 and 10
- AI claim: an agent asked to "improve the app" could patch known bugs and bypass the review gate.
- My check: this describes agent behavior and cannot be verified with a command here.
- Status: **Plausible / unverified**.

### H1 - Human-found: the +7% "other" rule is not covered by a test
- Category: maintainability / testing
- Component: `src/calculator.js` line 11, `tests/calculator.test.js`
- Source: my own reading of the coverage report, not the AI review.
- My check: `baseline-coverage.txt` shows `Uncovered Line #s: 11` for `calculator.js`. That line is the `other` branch (+7%), which the README documents. The test file has tests for food, travel, entertainment and unknown, but none for `other`.
- Status: **Confirmed**.

## 4. Where the AI was wrong or weak

1. **R11** was wrong. It assumed a repository layout from the pasted text. My `ls` disproved it.
2. **R10** raised a false doubt about the `globals` version. `npm ls globals` disproved it.
3. **R3** gave a weak reproduction step, so the finding stays unverified.
4. **R4** sounded plausible but my 100,000-case test found no mismatch.

## 5. Findings selected for the risk register (Task 05)

Confirmed findings from at least three categories: security (R8, R9), correctness (R1, R2),
maintainability/testing (R5, R7, H1). Candidates for corrective action in Task 07: R8 and R9.
