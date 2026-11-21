const {
  applyCategoryAdjustment,
  totalsPerCategory,
  grandTotal,
  addExpense,
  deleteExpense
} = require('../src/calculator');

describe('applyCategoryAdjustment', () => {
  test('food applies 5% tax', () => {
    expect(applyCategoryAdjustment('food', 100)).toBe(105);
  });

  test('travel applies 10% tax', () => {
    expect(applyCategoryAdjustment('travel', 100)).toBe(110);
  });

  test('entertainment applies 10% discount', () => {
    expect(applyCategoryAdjustment('entertainment', 100)).toBe(90);
  });

  test('unknown category returns amount unchanged', () => {
    expect(applyCategoryAdjustment('unknown', 100)).toBe(100);
  });
    test('other applies 7% tax', () => {
    expect(applyCategoryAdjustment('other', 100)).toBe(107);
  });

  test('inherited object keys are not treated as categories', () => {
    expect(applyCategoryAdjustment('constructor', 100)).toBe(100);
  });
});

describe('totalsPerCategory', () => {
  test('groups adjusted amounts by category', () => {
    const expenses = [
      { id: '1', title: 'a', amount: 100, category: 'food' },
      { id: '2', title: 'b', amount: 200, category: 'travel' },
      { id: '3', title: 'c', amount: 100, category: 'food' }
    ];
    expect(totalsPerCategory(expenses)).toEqual({ food: 210, travel: 220 });
  });
});

describe('grandTotal', () => {
  test('sums adjusted amounts across all categories', () => {
    const expenses = [
      { id: '1', title: 'a', amount: 100, category: 'food' },
      { id: '2', title: 'b', amount: 100, category: 'entertainment' }
    ];
    expect(grandTotal(expenses)).toBe(195);
  });
});

describe('addExpense', () => {
  test('appends an expense without mutating the original list', () => {
    const expenses = [{ id: '1', title: 'a', amount: 10, category: 'food' }];
    const next = addExpense(expenses, { id: '2', title: 'b', amount: 20, category: 'travel' });
    expect(next).toHaveLength(2);
    expect(expenses).toHaveLength(1);
  });
});

describe('deleteExpense', () => {
  test('removes the expense with the given id', () => {
    const expenses = [
      { id: '1', title: 'a', amount: 10, category: 'food' },
      { id: '2', title: 'b', amount: 20, category: 'travel' }
    ];
    expect(deleteExpense(expenses, '1')).toEqual([
      { id: '2', title: 'b', amount: 20, category: 'travel' }
    ]);
  });
});
