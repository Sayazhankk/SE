const bookings = [
  { room: 'A101', start: '2026-12-10T10:00:00', end: '2026-12-10T11:00:00' },
  { room: 'A101', start: '2026-12-10T13:00:00', end: '2026-12-10T14:00:00' },
  { room: 'B202', start: '2026-12-10T09:00:00', end: '2026-12-10T10:30:00' }
];

const blockedRooms = ['C303'];

module.exports = { bookings, blockedRooms };
