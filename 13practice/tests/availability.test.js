const test = require('node:test');
const assert = require('node:assert');
const { checkAvailability } = require('../src/availability');
const { bookings, blockedRooms } = require('../src/data');

const now = new Date('2026-12-01T08:00:00');

function check(room, start, minutes) {
  return checkAvailability({ room, start, durationMinutes: minutes }, bookings, blockedRooms, now);
}

test('T1 start time in the past is invalid', () => {
  const r = check('A101', '2026-11-30T10:00:00', 30);
  assert.strictEqual(r.available, false);
  assert.strictEqual(r.reason, 'INVALID');
});

test('T2 duration 0 is invalid', () => {
  const r = check('A101', '2026-12-10T15:00:00', 0);
  assert.strictEqual(r.available, false);
  assert.strictEqual(r.reason, 'INVALID');
});

test('T3 duration 120 on a free slot is available', () => {
  const r = check('A101', '2026-12-10T15:00:00', 120);
  assert.strictEqual(r.available, true);
});

// Added for Issue #2 (regression test)
test('T4 duration 121 is invalid with a clear message', () => {
  const r = check('A101', '2026-12-10T15:00:00', 121);
  assert.strictEqual(r.available, false);
  assert.strictEqual(r.reason, 'INVALID');
  assert.ok(r.messages[0].includes('too long'));
  assert.ok(r.messages[0].includes('120'));
});

test('T5 overlapping booking is unavailable', () => {
  const r = check('A101', '2026-12-10T10:30:00', 30);
  assert.strictEqual(r.available, false);
  assert.strictEqual(r.reason, 'OVERLAP');
});

test('T6 blocked room is unavailable', () => {
  const r = check('C303', '2026-12-10T15:00:00', 30);
  assert.strictEqual(r.available, false);
  assert.strictEqual(r.reason, 'BLOCKED');
});

test('T7 adjacent interval right after a booking is available', () => {
  const r = check('A101', '2026-12-10T11:00:00', 60);
  assert.strictEqual(r.available, true);
});

test('T8 adjacent interval right before a booking is available', () => {
  const r = check('A101', '2026-12-10T12:00:00', 60);
  assert.strictEqual(r.available, true);
});

test('T9 bookings stay unchanged after checks', () => {
  const before = JSON.stringify(bookings);
  check('A101', '2026-12-10T10:30:00', 30);
  check('A101', '2026-12-10T15:00:00', 121);
  assert.strictEqual(JSON.stringify(bookings), before);
});

test('T10 duration that is not a number is invalid', () => {
  const r = check('A101', '2026-12-10T15:00:00', 'abc');
  assert.strictEqual(r.available, false);
  assert.strictEqual(r.reason, 'INVALID');
});

test('T11 duration 120.5 is invalid with a clear message', () => {
  const r = check('A101', '2026-12-10T15:00:00', 120.5);
  assert.strictEqual(r.available, false);
  assert.strictEqual(r.reason, 'INVALID');
  assert.ok(r.messages[0].includes('too long'));
});
