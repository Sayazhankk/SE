# Smart Campus Room Availability Checker

Checks if a room can be booked. Uses fictional data only.

## Rules
- Start time is in the future.
- Duration is more than 0 and at most 120 minutes.
- Overlapping bookings are unavailable.
- Blocked rooms are unavailable.
- Bookings are never changed by a check.

## Setup
Install Node.js 18 or newer. No other packages are needed.

## Run tests
npm test

## Run demo
node src/index.js
