# EventHive – Event & Ticket Booking Platform

A modular, layered TypeScript & Express 5 REST API for managing community events, ticket reservations with transactional seat inventory, and role-based access control backed by PostgreSQL (`pg`).

- **Live Deployment URL:** https://eventhive-five.vercel.app/
- **Interview Video Links:**
  - **JWT Authentication Flow:** https://drive.google.com/file/d/1Pea_3CbfyigOeq5tlclO0L6ACCZDjSJJ/view?usp=sharing
  - **SQL Injection & Parameterized Queries:** https://drive.google.com/file/d/1P1E9ERCV65vp3tSsQShDb_DOIhCQh9l8/view?usp=drive_link

---

## Tech Stack

- **Runtime:** Node.js (LTS 22.x / 24.x)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5.x
- **Database:** PostgreSQL using native `pg` (`Pool`) with parameterized raw SQL queries (no ORM)
- **Validation:** Zod
- **Authentication:** `bcrypt` + `jsonwebtoken` (JWT)

---

## Project Structure

```text
├── README.md
├── .env.example
├── package.json
├── tsconfig.json
├── tests/
│   └── api.test.ts
└── src/
    ├── app.ts
    ├── server.ts
    ├── types/
    │   └── express.d.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate.middleware.ts
    ├── utils/
    │   └── appError.ts
    └── modules/
        ├── auth/
        │   ├── auth.controller.ts
        │   ├── auth.route.ts
        │   ├── auth.schema.ts
        │   └── auth.service.ts
        ├── event/
        │   ├── event.controller.ts
        │   ├── event.route.ts
        │   ├── event.schema.ts
        │   └── event.service.ts
        └── booking/
            ├── booking.controller.ts
            ├── booking.route.ts
            ├── booking.schema.ts
            └── booking.service.ts
```

---

## Setup Instructions

1. **Install dependencies:**
   ```bash
   pnpm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   Variables:
   - `DATABASE_URL`: PostgreSQL connection string
   - `JWT_SECRET`: Secret key for signing JWT tokens
   - `JWT_EXPIRES_IN`: Token lifetime (e.g. `7d`)
   - `PORT`: HTTP server port (default `5000`)

3. **Run in development:**
   ```bash
   pnpm dev
   ```
   On startup, `initDb()` automatically ensures the `users`, `events`, and `bookings` tables and constraints exist.

4. **Type-check, build, and run production output:**
   ```bash
   pnpm typecheck
   pnpm build
   pnpm start
   ```

5. **Run integration tests:**
   ```bash
   pnpm test
   ```

---

## API Endpoints

All protected endpoints accept either `Authorization: Bearer <JWT_TOKEN>` or `Authorization: <JWT_TOKEN>`.

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`attendee` default or `organizer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT + user summary |

### Events
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/events` | `organizer` | Create an event (`available_seats` initialized to `total_seats`) |
| `GET` | `/api/v1/events` | Public | List events newest first, optional `?search=` (`ILIKE` on title/description) |
| `GET` | `/api/v1/events/:id` | Public | Get single event with `organizer` details |
| `PATCH` | `/api/v1/events/:id` | Owner `organizer` | Partial update; recalculates `available_seats` when `total_seats` changes |
| `DELETE` | `/api/v1/events/:id` | Owner `organizer` | Delete event if no `confirmed` bookings exist (cascades `cancelled` bookings) |

### Bookings
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets transactionally (blocks own events, past events, insufficient seats) |
| `GET` | `/api/v1/bookings` | Authenticated | Get logged-in user's bookings with nested `event` details, newest first |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking Owner | Cancel booking and restore `available_seats` (blocks already cancelled or past events) |
