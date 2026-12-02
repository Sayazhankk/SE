const { checkAvailability } = require('./availability');
const { bookings, blockedRooms } = require('./data');

const request = { room: 'A101', start: '2026-12-10T15:00:00', durationMinutes: 121 };
const result = checkAvailability(request, bookings, blockedRooms);

console.log(result.available ? 'AVAILABLE' : 'NOT AVAILABLE');
result.messages.forEach((m) => console.log('- ' + m));
