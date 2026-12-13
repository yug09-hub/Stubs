# Stubs — Event Ticket Booking System

A full-stack event ticket booking app built for the Incubyte TDD kata. People can browse and search upcoming
events, book tickets, and cancel bookings. Admins can add, edit and delete events and add seats.

- **Backend:** Node.js, TypeScript, Express 5, Prisma, PostgreSQL, JWT, Zod, Jest + Supertest
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, React Router, Vitest

## Screenshots

<!-- TODO: add your screenshots to docs/screenshots/ and keep these lines in sync -->
| Home | Event page | Checkout |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Event](docs/screenshots/event.png) | ![Checkout](docs/screenshots/checkout.png) |

| My bookings | Admin | Login |
|---|---|---|
| ![Bookings](docs/screenshots/bookings.png) | ![Admin](docs/screenshots/admin.png) | ![Login](docs/screenshots/login.png) |

## Features

- Register and log in (JWT, passwords hashed with bcrypt)
- Home page with upcoming events, category tiles, "selling fast" row, name/venue/date/price filters
- Event page with a ticket stepper; **Book is disabled when the event is sold out or has started**
- Demo checkout (UPI, card, netbanking). Nothing is charged and no payment details are stored or sent
- My Bookings with totals and a **Cancel** button on bookings that can still be cancelled
- Admin area to add, edit and delete events and to add seats

## Business rules (all enforced and tested on the backend)

- Event codes are unique, on create and on update
- Tickets must be a whole number of at least 1 and no more than the seats available; seats never change on a rejected request
- Past events cannot be booked
- A booking stores user, event, tickets, total price (price at booking time × tickets), booking time and status
- Only the person who booked can cancel, only before the event starts, and never twice. Cancelling returns the seats
- Booking and cancelling are single database transactions, so two people can never take the last seat

## Run it locally

### Prerequisites
Node.js 20+, and a PostgreSQL database (local install, or Docker: `docker run --name stubs-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=event_tickets -p 5432:5432 -d postgres:16`).

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env        # then edit JWT_SECRET (and the admin login if you like)
npx npx prisma db push
npm run dev                 # http://localhost:4000
```
On startup the server creates the admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` if it does not exist yet.
Check it works: `curl http://localhost:4000/health`

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:4000
npm run dev                 # http://localhost:5173
```
Log in as the admin (default `admin@example.com` / `admin123`) to open **Manage**, or sign up as a normal user.
In checkout use the demo card `4111 1111 1111 1111`, any future expiry, any CVV.

## API

All routes except `/health` and `/api/auth/*` need `Authorization: Bearer <token>`.

| Method | Route | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public | Sign up, get a token |
| GET | `/api/events` | user | Upcoming events, soonest first |
| GET | `/api/events/search` | user | Filter by `q`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| POST | `/api/events` | admin | Add an event |
| PUT / DELETE | `/api/events/:id` | admin | Update / delete |
| POST | `/api/events/:id/add-seats` | admin | `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | user | `{ "tickets": 2 }` |
| GET | `/api/bookings/me` | user | My bookings, each with its event details |
| POST | `/api/bookings/:id/cancel` | owner | Cancel a booking |

Errors always look like `{ "error": "message" }`.

## Architecture

```
routes  →  controllers  →  services  →  repository interfaces  →  Prisma (real) / in-memory (tests)
(URLs)     (HTTP only)     (rules)      (storage contract)
```
Services depend on repository *interfaces*, not on Prisma (dependency inversion), and receive a clock function, so
rules about "past events" are tested without waiting. Controllers do no business logic.

## Tests

```bash
cd backend && npm test          # Jest. Add -- --coverage for coverage
cd frontend && npm test         # Vitest
```
Full results: [docs/test-report.md](docs/test-report.md). Backend: 88 tests, about 96% statement coverage.
Backend work followed red → green → refactor: tests for each behaviour were written first and watched failing.

## Known limitations
- Payment is a demo: nothing is charged and no details are stored.
- Deleting an event that already has bookings is not supported yet.
- No deployment or CI pipeline.

## My AI Usage

**Tools used:** Claude (Anthropic), through two separate Claude accounts/sessions. <!-- add any other tool you used, e.g. Copilot, ChatGPT -->

**How I used them**
## My AI Usage

**Tool used:** Claude (Anthropic), across two Claude accounts. I used no other AI tools. [Delete this sentence if you also used Copilot, ChatGPT or similar, and name them.]

**How I used it**
 I used Claude to help build the first versions of the backend (auth, event and booking services, repositories, Prisma schema, validation) and the React frontend with its design system. [Add a line or two in your own words about what you decided or directed, e.g. the Stubs name, the design, the booking rules.]
the backend did not compile, so we wrote failing tests first for the missing event and booking endpoints and for admin seeding, then implemented them. It also generated the test report, moved and compressed the event photos, and drafted this README.
- **What I did myself:** I ran and tested the app in the browser, set up the Neon database and environment, debugged the backend not picking up the new code.I brought Claude the existing project to continue it. It found that event search was half-finished

**Reflection**
AI made the boilerplate and the test writing much faster, and writing the tests first gave me a clear target. But it was wrong in practical ways I had to catch: it assumed my backend was not running when the real problem was an old copy still serving the old code, and its Prisma code could not be checked until I ran it against a real database. That taught me to test AI output end to end rather than trust that it compiles. It also changed my work from typing code to reviewing it and deciding which approach to keep, which is the part I want to be good at.

Full, unedited chat history is in [`prompts/`](prompts/).

## Project layout
```
backend/   src/{routes,controllers,services,repositories,validators,middleware,errors,domain,bootstrap}  tests/  prisma/
frontend/  src/{pages,components,context,api,utils}  public/events/
docs/      test-report.md, screenshots/
prompts/   AI chat history
```
