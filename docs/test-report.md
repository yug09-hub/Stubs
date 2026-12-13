# Test report

Generated 2026-12-13.

| Part | Runner | Result |
|---|---|---|
| Backend | Jest + ts-jest + supertest | Test Suites: 8 passed, 8 total · Tests:       88 passed, 88 total |
| Frontend | Vitest | Test Files  4 passed (4) · Tests  34 passed (34) |

Backend tests run against in-memory repositories (no database needed). They cover the services,
the business rules and every HTTP endpoint end to end through the Express app.

Reproduce: `cd backend && npm test` and `cd frontend && npm test`.

## Backend (Jest)

```
PASS tests/integration/eventsApi.test.ts (13.672 s)
  Events API
    ✓ GET /health answers without a token (366 ms)
    ✓ rejects requests without a token (401) (348 ms)
    POST /api/events
      ✓ lets an admin create an event (201) (324 ms)
      ✓ blocks a normal user (403) (312 ms)
      ✓ rejects a duplicate event code (409) (278 ms)
      ✓ rejects a malformed body (400) (279 ms)
      ✓ rejects a negative price (400) (291 ms)
    GET /api/events
      ✓ lists only upcoming events, soonest first (293 ms)
    GET /api/events/search
      ✓ searches by name, ignoring case (286 ms)
      ✓ filters by category and by venue (285 ms)
      ✓ filters by price range (274 ms)
      ✓ filters by date range (275 ms)
      ✓ rejects an invalid date (400) (275 ms)
    PUT, DELETE and add-seats (admin only)
      ✓ updates an event (290 ms)
      ✓ rejects changing the code to one already in use (409) (291 ms)
      ✓ returns 404 when updating a missing event (305 ms)
      ✓ blocks a normal user from updating (403) (309 ms)
      ✓ deletes an event (204) (311 ms)
      ✓ blocks a normal user from deleting (403) (315 ms)
      ✓ adds seats (312 ms)
      ✓ rejects invalid seat counts (400) (318 ms)
      ✓ blocks a normal user from adding seats (403) (312 ms)

PASS tests/integration/bookingsApi.test.ts
  Bookings API
    POST /api/events/:id/book
      ✓ books tickets (201), stores the total price and reduces seats (344 ms)
      ✓ rejects 0 tickets (400) and leaves seats unchanged (296 ms)
      ✓ rejects -1 tickets (400) and leaves seats unchanged (299 ms)
      ✓ rejects 1.5 tickets (400) and leaves seats unchanged (283 ms)
      ✓ rejects a non-numeric ticket count (400) (284 ms)
      ✓ rejects more tickets than seats (400) (278 ms)
      ✓ rejects an event that already started (400) (273 ms)
      ✓ returns 404 for a missing event (276 ms)
      ✓ requires a token (401) (266 ms)
    GET /api/bookings/me
      ✓ lists only my bookings, each with its event details (273 ms)
    POST /api/bookings/:id/cancel
      ✓ cancels a booking and returns the seats (268 ms)
      ✓ rejects cancelling someone else's booking (403) (272 ms)
      ✓ rejects cancelling twice (409) (270 ms)
      ✓ returns 404 for a missing booking (277 ms)

PASS tests/integration/authApi.test.ts
  Auth API
    ✓ POST /api/auth/register creates a user (201) without exposing the hash (129 ms)
    ✓ POST /api/auth/register rejects a duplicate email (409) (86 ms)
    ✓ POST /api/auth/register rejects a malformed body (400) (9 ms)
    ✓ POST /api/auth/login returns a token (200) (165 ms)
    ✓ POST /api/auth/login rejects a wrong password (401) (162 ms)

PASS tests/unit/authService.test.ts
  AuthService
    ✓ registers a user and never returns the password hash (119 ms)
    ✓ rejects a duplicate email (82 ms)
    ✓ rejects a short password (2 ms)
    ✓ logs in with correct credentials and returns a token (155 ms)
    ✓ rejects a wrong password (155 ms)

PASS tests/unit/ensureAdmin.test.ts
  ensureAdmin
    ✓ creates an admin with a hashed password when none exists (173 ms)
    ✓ does nothing when the account already exists, so restarts are safe (83 ms)

PASS tests/unit/bookingService.test.ts
  BookingService
    book
      ✓ books tickets, stores total price and reduces seats (1 ms)
      ✓ rejects 0 tickets and leaves seats unchanged (1 ms)
      ✓ rejects -1 tickets and leaves seats unchanged (1 ms)
      ✓ rejects 1.5 tickets and leaves seats unchanged (1 ms)
      ✓ rejects NaN tickets and leaves seats unchanged (1 ms)
      ✓ rejects more tickets than seats available (1 ms)
      ✓ rejects booking a past event (1 ms)
      ✓ throws NotFound for a missing event
      ✓ keeps the old price on a booking after the event price changes
    cancel
      ✓ cancels a booking and returns the seats (1 ms)
      ✓ rejects cancelling someone else’s booking (1 ms)
      ✓ rejects cancelling twice (1 ms)
      ✓ rejects cancelling after the event has started (1 ms)
      ✓ throws NotFound for a missing booking (1 ms)
    listMine
      ✓ returns only the user’s own bookings (1 ms)

PASS tests/unit/eventService.test.ts
  EventService
    create
      ✓ creates an event (2 ms)
      ✓ rejects a duplicate event code (2 ms)
      ✓ rejects negative price (1 ms)
      ✓ rejects fractional seats (1 ms)
      ✓ rejects negative seats (1 ms)
      ✓ rejects empty name
      ✓ rejects invalid date (15 ms)
    update
      ✓ updates an event (1 ms)
      ✓ allows an event to keep its own code (1 ms)
      ✓ rejects a code already used by another event
      ✓ throws NotFound for a missing event (1 ms)
    remove
      ✓ deletes an event
      ✓ throws NotFound for a missing event (1 ms)
    listUpcoming
      ✓ returns only future events, soonest first (1 ms)
    addSeats
      ✓ adds seats to an event
      ✓ rejects 0 seats (1 ms)
      ✓ rejects -5 seats
      ✓ rejects 1.5 seats
  EventService.search
    ✓ returns only upcoming events that match the filters

PASS tests/unit/ticketCount.test.ts
  validateTicketCount
    ✓ accepts a whole number between 1 and seats available (1 ms)
    ✓ rejects invalid count 0 (3 ms)
    ✓ rejects invalid count -3
    ✓ rejects invalid count 1.5 (1 ms)
    ✓ rejects invalid count NaN
    ✓ rejects more tickets than seats available (1 ms)

-------------------------------|---------|----------|---------|---------|-------------------
File                           | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------------------|---------|----------|---------|---------|-------------------
All files                      |   96.08 |    90.74 |   96.59 |   97.26 |                   
 src                           |     100 |      100 |     100 |     100 |                   
  app.ts                       |     100 |      100 |     100 |     100 |                   
 src/bootstrap                 |     100 |      100 |     100 |     100 |                   
  ensureAdmin.ts               |     100 |      100 |     100 |     100 |                   
 src/controllers               |   95.45 |      100 |     100 |   95.31 |                   
  AuthController.ts            |     100 |      100 |     100 |     100 |                   
  BookingController.ts         |   94.44 |      100 |     100 |   94.44 | 24                
  EventController.ts           |   93.33 |      100 |     100 |   93.33 | 19,52             
  params.ts                    |     100 |      100 |     100 |     100 |                   
 src/domain                    |     100 |      100 |     100 |     100 |                   
  ticketCount.ts               |     100 |      100 |     100 |     100 |                   
 src/errors                    |     100 |      100 |     100 |     100 |                   
  AppError.ts                  |     100 |      100 |     100 |     100 |                   
 src/middleware                |   81.48 |    66.66 |     100 |   81.48 |                   
  auth.ts                      |   93.75 |      100 |     100 |   93.75 | 28                
  errorHandler.ts              |   63.63 |       50 |     100 |   63.63 | 13-17             
 src/routes                    |     100 |      100 |     100 |     100 |                   
  authRoutes.ts                |     100 |      100 |     100 |     100 |                   
  bookingRoutes.ts             |     100 |      100 |     100 |     100 |                   
  eventRoutes.ts               |     100 |      100 |     100 |     100 |                   
 src/services                  |   95.65 |     93.1 |   88.88 |     100 |                   
  AuthService.ts               |     100 |      100 |     100 |     100 |                   
  BookingService.ts            |   90.32 |    82.35 |      80 |     100 | 10,30,41          
  EventService.ts              |   97.56 |    96.96 |      90 |     100 | 9                 
 src/validators                |     100 |      100 |     100 |     100 |                   
  authSchemas.ts               |     100 |      100 |     100 |     100 |                   
  eventSchemas.ts              |     100 |      100 |     100 |     100 |                   
 tests/helpers                 |   97.59 |    93.33 |   97.36 |    98.5 |                   
  InMemoryBookingRepository.ts |      96 |    83.33 |     100 |     100 | 12                
  InMemoryEventRepository.ts   |   95.45 |    94.73 |   93.75 |   94.44 | 51                
  InMemoryUserRepository.ts    |     100 |      100 |     100 |     100 |                   
  buildTestApp.ts              |     100 |      100 |     100 |     100 |                   
-------------------------------|---------|----------|---------|---------|-------------------
Test Suites: 8 passed, 8 total
Tests:       88 passed, 88 total
Snapshots:   0 total
Time:        21.477 s
Ran all test suites.
```

## Frontend (Vitest)

```
RUN  v2.1.9 /home/claude/fe

 ✓ src/utils/payment.test.ts > isValidUpiId > accepts a normal UPI id
 ✓ src/utils/payment.test.ts > isValidUpiId > rejects text without a handle
 ✓ src/utils/payment.test.ts > isValidCardNumber > accepts the standard 16 digit test card
 ✓ src/utils/payment.test.ts > isValidCardNumber > rejects a number that fails the checksum
 ✓ src/utils/payment.test.ts > isValidCardNumber > rejects letters and short numbers
 ✓ src/utils/payment.test.ts > formatCardNumber > groups digits in fours and drops other characters
 ✓ src/utils/payment.test.ts > formatCardNumber > stops at 16 digits
 ✓ src/utils/payment.test.ts > expiry > formats digits as MM/YY
 ✓ src/utils/payment.test.ts > expiry > accepts a future date and the current month
 ✓ src/utils/payment.test.ts > expiry > rejects an expired card and impossible months
 ✓ src/utils/payment.test.ts > isValidCvv > accepts 3 or 4 digits only
 ✓ src/utils/eventDisplay.test.ts > paletteFor > returns the concert palette regardless of letter case
 ✓ src/utils/eventDisplay.test.ts > paletteFor > gives different categories different colours
 ✓ src/utils/eventDisplay.test.ts > paletteFor > falls back to a default palette for unknown categories
 ✓ src/utils/eventDisplay.test.ts > hashString > is stable for the same text
 ✓ src/utils/eventDisplay.test.ts > hashString > differs for different text
 ✓ src/utils/eventDisplay.test.ts > seededRandom > repeats the same sequence for the same seed
 ✓ src/utils/eventDisplay.test.ts > seededRandom > stays between 0 and 1
 ✓ src/utils/eventDisplay.test.ts > isSellingFast > is true when 10 or fewer seats remain
 ✓ src/utils/eventDisplay.test.ts > isSellingFast > is false with plenty of seats
 ✓ src/utils/eventDisplay.test.ts > isSellingFast > is false when sold out, because that is a different state
 ✓ src/utils/eventStatus.test.ts > canBook > allows booking an upcoming event with seats
 ✓ src/utils/eventStatus.test.ts > canBook > blocks a sold-out event
 ✓ src/utils/eventStatus.test.ts > canBook > blocks an event that has started
 ✓ src/utils/eventStatus.test.ts > canCancel > allows cancelling a confirmed booking before the event
 ✓ src/utils/eventStatus.test.ts > canCancel > blocks an already cancelled booking
 ✓ src/utils/eventStatus.test.ts > canCancel > blocks cancelling after the event started
 ✓ src/utils/eventStatus.test.ts > toQueryString > skips empty fields and trims values
 ✓ src/utils/eventStatus.test.ts > toQueryString > converts date inputs to ISO timestamps
 ✓ src/utils/ticket.test.ts > bookingRef > builds a short upper-case reference from the id
 ✓ src/utils/ticket.test.ts > qrCells > is a 21 by 21 grid
 ✓ src/utils/ticket.test.ts > qrCells > is the same for the same booking
 ✓ src/utils/ticket.test.ts > qrCells > always draws the corner marker
 ✓ src/utils/ticket.test.ts > bookingStats > counts upcoming, past and cancelled, and totals only confirmed spending

 Test Files  4 passed (4)
      Tests  34 passed (34)
   Start at  15:00:06
   Duration  1.56s (transform 140ms, setup 0ms, collect 164ms, tests 28ms, environment 1ms, prepare 331ms)
```
