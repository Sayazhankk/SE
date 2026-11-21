# AGENTS.md

Instructions for AI coding agents working in this repository.
Read this file fully before making any change.

## 1. Purpose

Expense Tracker is a small, prototype-quality browser app (plain HTML + JavaScript).
Users add and delete expenses (title, amount, category) and see totals per category.
Category adjustments are applied automatically:

| Category      | Adjustment |
|---------------|------------|
| food          | +5% tax    |
| travel        | +10% tax   |
| entertainment | -10% discount |
| other         | +7% tax    |
| anything else | unchanged  |

This is a coursework project (Software Engineering, Assignment #05).
It is **not** production software and must never hold real financial data.

## 2. Repository layout

The application lives in the `project/` subfolder. Run all npm commands from there.

```
/                      repository root (AGENTS.md, docs/)
docs/evidence/         test logs, screenshots, audit evidence (do not edit by hand)
project/
  index.html           UI
  index.js             tiny static file server (npm start, port 3000)
  src/calculator.js    business logic (adjustments, totals, add/delete)
  src/storage.js       localStorage load/save helpers
  src/app.js           UI wiring (DOM events, rendering)
  tests/calculator.test.js   Jest tests for calculator.js
  package.json, package-lock.json, eslint.config.js, README.md
```

Architecture rules:
- Business logic stays in `src/calculator.js` and must remain pure (no DOM, no localStorage).
- `src/app.js` is the only file that touches the DOM.
- `src/storage.js` is the only file that touches localStorage.
- Source files are plain scripts (no ES modules, no bundler). Keep the
  `module.exports` guard at the bottom of each file so Jest can import them.

## 3. Setup

```bash
cd project
npm install
```

Requires Node.js (LTS) and npm. Use `npm ci` for a reproducible install when
`package-lock.json` must not change.

## 4. Safe commands (allowed without asking)

Run from `project/`:

| Command | Purpose |
|---------|---------|
| `npm test` | Run the Jest suite |
| `npx jest --coverage` | Test run with coverage |
| `npm run lint` | Run ESLint |
| `npm start` | Start the local server at http://localhost:3000 (stop with Ctrl+C) |
| `git status`, `git diff`, `git log --oneline` | Read-only inspection |
| `ls`, `cat`, `grep` | Read-only inspection |

## 5. Forbidden actions (never do these)

- Never create, read, print, or commit secrets, API keys, tokens, or `.env` files.
- Never deploy or publish anything (no production deploys, no `npm publish`).
- Never run destructive commands: `rm -rf`, `git reset --hard`, `git push --force`,
  `git clean -fdx`, deleting branches or tags (especially the `baseline` tag).
- Never rewrite or move the `baseline` tag or commit history.
- Never add, remove, or upgrade dependencies, and never edit `package-lock.json`,
  without explicit human approval. Propose the change and explain why instead.
- Never use real personal or financial data in code, tests, or fixtures.
- Never disable, skip, or delete tests or lint rules to make checks pass.
- Never fabricate test results, command output, or evidence. Report only what was actually run.
- Never make network requests to external services from application code.
- Do not modify files in `docs/evidence/`.

## 6. Coding conventions

- Plain JavaScript (ES2021), 2-space indentation, semicolons, single quotes.
- Keep functions small and pure where possible. Do not mutate input arrays
  (existing functions return new arrays).
- Do not insert user-provided text into the page with `innerHTML`; use `textContent`.
- Keep changes minimal and focused: one concern per change. No drive-by refactors.
- Do not introduce design patterns unless a concrete maintainability problem
  justifies it, and explain the justification in the change summary.

## 7. Test expectations

- `npm test` and `npm run lint` must both pass before any change is considered done.
- Every bug fix or behavior change needs a test that fails before the change and
  passes after it.
- Existing tests must not be weakened. Current baseline: 8 tests passing, lint clean.
- State exactly which commands were run and their pass/fail totals. State which
  checks were not run.

## 8. Acceptance criteria that must remain true

1. A user can add an expense (title, amount, category) and it appears in the list.
2. Adjustments are correct: food +5%, travel +10%, entertainment -10%, other +7%.
3. Totals per category and the grand total are calculated correctly.
4. Deleting an expense removes it from the list and from the totals.
5. `npm test` and `npm run lint` pass.

## 9. Review gates

- A human reviews every diff before it is committed or merged.
- Agents work on a separate branch, never directly on `main`.
- Agents must provide: summary of changes, the diff, test and lint output, and notes on remaining risks.
- Anything outside the allowed commands in section 4 requires explicit human approval first.

## 10. Known issues (observed in the baseline, tag `baseline`)

These were confirmed by manual reproduction. Do not "fix" them silently; fixes
follow the assignment workflow and are reviewed by a human.

- `src/app.js` renders `title` via `innerHTML` (stored XSS).
- `index.html` / `src/app.js` accept negative amounts (no validation).
- `index.js` builds file paths from `req.url` without confining them to the
  project directory, and serves dotfiles such as `.gitignore` (path traversal).
- `README.md` says 7 tests; the suite has 8.
- `storage.js`, `app.js`, and `index.js` have no automated tests.
