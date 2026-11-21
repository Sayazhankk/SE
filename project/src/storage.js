function loadExpenses() {
  const raw = localStorage.getItem('expenses');
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveExpenses(expenses) {
  localStorage.setItem('expenses', JSON.stringify(expenses));
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { loadExpenses, saveExpenses };
}
