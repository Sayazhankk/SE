# Project memory

## Product intent & audience

- Expense Tracker: a small browser-based app to record, delete, and summarize personal expenses by category.
- Prototype-quality tool for quick local tracking; not production-grade and not for real financial data.

## Brand personality & voice

- Minimal, utilitarian, no marketing tone.
- README and UI copy should stay short and direct.

## Visual design & UX direction

- Plain HTML, no CSS framework; basic table-based expense list.
- Form inputs for title, amount, category; per-category totals and grand total displayed.
- Category dropdown: Food, Travel, Entertainment, Other.
- No animations or styling beyond simple defaults.

## Decisions, constraints & rationale

- Stack: vanilla HTML + JavaScript; Node.js only for tests/lint/serve.
- No external services, no secrets/API keys, no real data; storage via browser `localStorage` only.
- File structure: `index.html`, `src/calculator.js` (business logic), `src/app.js` (UI), `src/storage.js` (localStorage), `tests/calculator.test.js`, `package.json`, `README.md`.
- Category adjustments use a plain if/else chain in `calculator.js`; no design patterns, minimal validation — quick prototype style.
- Adjustments: Food +5% tax, Travel +10% tax, Entertainment -10% discount, Other +7% tax.
- Tooling: Jest for tests (8 tests), ESLint 9 flat config, `npm start` serves at localhost:3000.
- Commands: `npm test`, `npm run lint`, `npm start`; all documented in README.
- Target project size: 150–300 lines.

## Open questions & assumptions

- Assumed category list and adjustment rates are final unless user requests changes.
- No persistence sync or export assumed; data is browser-local only.
- Accessibility and responsive behavior not yet addressed.