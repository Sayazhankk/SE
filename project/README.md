# Expense Tracker

A small Expense Tracker app built with plain HTML and JavaScript. Expenses are stored in the browser's `localStorage` — no server, no database, no external services.

## Features

- Add an expense (title, amount, category)
- Delete an expense
- View totals per category
- Per-category adjustments applied automatically:
  - **Food**: +5% tax
  - **Travel**: +10% tax
  - **Entertainment**: -10% discount
  - **Other**: +7% tax

## Project structure

```
index.html          UI
index.js            tiny static file server
src/calculator.js   business logic (adjustments, totals, add/delete)
src/storage.js      localStorage load/save helpers
src/app.js          UI wiring (DOM events, rendering)
tests/calculator.test.js   Jest tests for calculator.js
package.json
README.md
```

## Commands

| Command         | What it does                              |
|-----------------|-------------------------------------------|
| `npm install`   | Install dependencies (Jest, ESLint)       |
| `npm start`     | Start the local server on port 3000       |
| `npm test`      | Run the Jest test suite                   |
| `npm run lint`  | Run ESLint over the project               |

## Running it

1. `npm install`
2. `npm start`
3. Open <http://localhost:3000> in your browser.

## Testing

`npm test` runs the Jest tests in `tests/`. There are 7 tests covering
per-category adjustments, totals per category, grand total, adding and
deleting expenses.

## Notes

This is a quick prototype: no input validation or extra protection beyond
what the browser form attributes provide. No real data is stored or sent
anywhere.
