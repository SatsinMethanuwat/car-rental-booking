# Car Rental Booking

A full-stack web app for browsing car rental providers and managing bookings.

![Provider catalog](docs/catalog.png)

## Features

- Browse car rental providers and see their details
- Register, sign in, and create, edit or delete your own bookings (up to 3 at a time)
- Admins manage providers and see every booking
- API only, no page yet: each booking earns a point, 2 points buy a free rental, and users can file warranty requests

![Reservations page](docs/reservations.png)

## Tech stack

| Part | Built with |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, MUI, NextAuth |
| Backend | Node.js, Express, MongoDB with Mongoose, JWT |
| Quality | Node test runner, Supertest, GitHub Actions |

```mermaid
flowchart LR
    Browser --> Web[Next.js website]
    Browser -->|JWT| API[Express API]
    Web --> API
    API --> DB[(MongoDB)]
```

## Run it locally

You need Node.js 22 and MongoDB 4.4 or later.

**1. API**

```bash
cd backend
npm install
cp config/config.env.example config/config.env   # then fill in the values
npm run seed                                     # creates an admin and sample providers
npm run dev                                      # http://localhost:5000
```

**2. Website**, in a second terminal

```bash
cd frontend
npm install
cp .env.example .env.local                       # then fill in the values
npm run dev                                      # http://localhost:3000
```

**Tests**

```bash
cd backend && npm test
```

The tests download a temporary MongoDB the first time they run.

## API

All paths start with `/api/v1`.

| Method | Path | Who |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Anyone |
| GET | `/auth/me` | Signed in |
| GET | `/carproviders`, `/carproviders/:id` | Anyone |
| POST, PUT, DELETE | `/carproviders`, `/carproviders/:id` | Admin |
| GET | `/bookings` | Signed in (own bookings), admin (all) |
| POST | `/carproviders/:id/bookings` | Signed in |
| POST | `/carproviders/:id/bookings/free-rental` | Signed in, with 2 points |
| GET, PUT, DELETE | `/bookings/:id` | Owner or admin |
| GET, POST | `/warranties` | Signed in |

## What I fixed when I came back to it

This started as a course project in early 2025. In December 2026 I reviewed it, with AI assistance (Claude), and fixed problems such as:

- **Anyone could register as an admin.** The API trusted the `role` field in the request. It now ignores it, and a script creates the first admin.
- **Deleting one provider could delete every booking.** The filter used a field name that is not in the schema, so Mongoose dropped it and matched everything.
- **Any signed-in user could read any booking by its id.** Bookings are now visible only to their owner or an admin.
- **The page said "reservation completed" even when the request failed.** Pages now wait for the API and show its error.

The tests in [`backend/test`](backend/test/api.test.js) cover the first three.

## Known limits

- A booking is for a provider, not a specific car, so there is no availability check.
- The booking limit is not enforced against several requests sent at the same moment.

## Team

Course project at Chulalongkorn University by [Satsin Methanuwat](https://github.com/SatsinMethanuwat), Worawit Teanpisut and phak.

I worked on the frontend (landing page, car pages, sign-in, editing and deleting reservations) and the backend (cars, bookings, authentication, warranties, security middleware).

## Credits

Landing page photo by Albin Berlin on [Pexels](https://www.pexels.com/photo/photography-of-gray-sports-car-919073/).
