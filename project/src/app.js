/* global loadExpenses, saveExpenses, applyCategoryAdjustment, totalsPerCategory, grandTotal, addExpense, deleteExpense */
(function () {
  const form = document.getElementById('expense-form');
  const list = document.getElementById('expense-list');
  const totalsList = document.getElementById('totals-list');
  const grandEl = document.getElementById('grand-total');

  let expenses = loadExpenses();

  function render() {
    list.innerHTML = '';
    for (const e of expenses) {
      const adjusted = applyCategoryAdjustment(e.category, e.amount);

      const tr = document.createElement('tr');
      const cells = [
        e.title,
        e.category,
        '$' + e.amount.toFixed(2),
        '$' + adjusted.toFixed(2)
      ];
      for (const text of cells) {
        const td = document.createElement('td');
        td.textContent = text;
        tr.appendChild(td);
      }
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.className = 'danger';
      del.addEventListener('click', function () {
        expenses = deleteExpense(expenses, e.id);
        saveExpenses(expenses);
        render();
      });

      const td = document.createElement('td');
      td.appendChild(del);
      tr.appendChild(td);
      list.appendChild(tr);
    }

    const totals = totalsPerCategory(expenses);
    totalsList.innerHTML = '';
    for (const cat in totals) {
      const li = document.createElement('li');
      li.textContent = cat + ': $' + totals[cat].toFixed(2);
      totalsList.appendChild(li);
    }

    grandEl.textContent = grandTotal(expenses).toFixed(2);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const title = document.getElementById('title').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;

    const expense = {
      id: Date.now().toString(),
      title: title,
      amount: amount,
      category: category
    };

    expenses = addExpense(expenses, expense);
    saveExpenses(expenses);
    form.reset();
    render();
  });

  render();
})();
