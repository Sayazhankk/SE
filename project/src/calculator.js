const ADJUSTMENT_RATES = {
  food: 0.05, // 5% tax
  travel: 0.1, // 10% tax
  entertainment: -0.1, // 10% discount
  other: 0.07 // 7% tax
};

function applyCategoryAdjustment(category, amount) {
  const rate = Object.prototype.hasOwnProperty.call(ADJUSTMENT_RATES, category)
    ? ADJUSTMENT_RATES[category]
    : 0;
  return Math.round((amount + amount * rate) * 100) / 100;
}
function totalsPerCategory(expenses) {
  const totals = {};
  for (const e of expenses) {
    const adjusted = applyCategoryAdjustment(e.category, e.amount);
    if (!totals[e.category]) totals[e.category] = 0;
    totals[e.category] = Math.round((totals[e.category] + adjusted) * 100) / 100;
  }
  return totals;
}

function grandTotal(expenses) {
  let total = 0;
  for (const e of expenses) {
    total += applyCategoryAdjustment(e.category, e.amount);
  }
  return Math.round(total * 100) / 100;
}

function addExpense(expenses, expense) {
  return expenses.concat([expense]);
}

function deleteExpense(expenses, id) {
  return expenses.filter((e) => e.id !== id);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    applyCategoryAdjustment,
    totalsPerCategory,
    grandTotal,
    addExpense,
    deleteExpense
  };
}
