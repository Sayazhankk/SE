const { validateRequest } = require('./validator');

function checkAvailability(request, bookings, blockedRooms, now = new Date()) {
  const errors = validateRequest(request, now);
  if (errors.length > 0) {
    return { available: false, reason: 'INVALID', messages: errors };
  }

  if (blockedRooms.includes(request.room)) {
    return { available: false, reason: 'BLOCKED', messages: [`Room ${request.room} is blocked.`] };
  }

  const start = new Date(request.start);
  const end = new Date(start.getTime() + request.durationMinutes * 60000);

  const overlaps = bookings.some(
    (b) => b.room === request.room && start < new Date(b.end) && end > new Date(b.start)
  );

  if (overlaps) {
    return { available: false, reason: 'OVERLAP', messages: [`Room ${request.room} is already booked at this time.`] };
  }

  return { available: true, reason: 'FREE', messages: [`Room ${request.room} is available.`] };
}

module.exports = { checkAvailability };
