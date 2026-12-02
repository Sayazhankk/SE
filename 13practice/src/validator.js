const MAX_DURATION_MINUTES = 120;

function validateRequest(request, now = new Date()) {
  const errors = [];
  const start = new Date(request.start);

  if (Number.isNaN(start.getTime())) {
    errors.push('Start time is not a valid date.');
  } else if (start <= now) {
    errors.push('Start time must be in the future.');
  }

  const duration = request.durationMinutes;
  if (typeof duration !== 'number' || Number.isNaN(duration)) {
    errors.push('Duration must be a number of minutes.');
  } else if (duration <= 0) {
    errors.push('Duration must be greater than 0 minutes.');
  } else if (duration > MAX_DURATION_MINUTES) {
    errors.push(
      `Duration ${duration} minutes is too long. The maximum is ${MAX_DURATION_MINUTES} minutes. Please choose ${MAX_DURATION_MINUTES} minutes or less.`
    );
  }

  return errors;
}

module.exports = { validateRequest, MAX_DURATION_MINUTES };
