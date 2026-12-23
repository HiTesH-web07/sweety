# Sweety – Blood glucose tracker

A small web app where a diabetes patient records up to 4 blood glucose readings a day and sees daily and monthly reports.

**Stack:** React (Vite), Node.js + Express, PostgreSQL. **Tests:** Vitest, Supertest and React Testing Library.

**Live app:** https://sweety-glucose.embarko.app (demo login: **demo@sweety.app** / **Demo@1234**)

![The dashboard](docs/screenshots/3-dashboard.png)

## What it does

- Sign up and log in. Passwords are hashed with bcrypt, and each user sees only their own readings.
- **Dashboard:** the 4 time slots of a day, each with its value and status, or a button to log it.
- **Readings:** every reading, newest first, to edit or delete.
- **Reports** for a selected date: daily, month-to-date and monthly (the whole previous month).
- Clear messages for every validation rule, checked in the form and again in the API.

Each reading gets a status:

| Status | mg/dl |
|---|---|
| Low | below 70 |
| In range | 70 to 140 |
| Slightly elevated | 141 to 180 |
| High | above 180 |

Bonus tasks done:

- **Chart:** a line chart of each day's average reading over the month (Recharts).
- **Pagination:** `GET /api/readings?page=1&limit=20`, used by the Readings page.
- **Docker:** `docker-compose.yml` starts PostgreSQL and the app.
- **Frontend tests:** the reading form, with React Testing Library.

## Quick start with Docker

Create your settings file and put a long random value in `JWT_SECRET`:

```bash
cp .env.example .env
```

Start PostgreSQL and the app, with the demo user already created:

```bash
docker compose up --build
```

Open http://localhost:4000 and log in with **demo@sweety.app** / **Demo@1234**.

The rest of this README is for running it without Docker.

## Install

You need **Node.js 22 or newer** and **PostgreSQL 14 or newer**.

```bash
npm install
```

The server and the client share one `package.json`, so this installs both.

## Set up the database

If you have Docker, this starts a PostgreSQL with both databases ready:

```bash
docker compose up -d db
```

Otherwise, create a user and two databases, one for the app and one for the tests. Run this in `psql` as a PostgreSQL admin:

```sql
CREATE ROLE sweety LOGIN PASSWORD 'sweety';
CREATE DATABASE sweety OWNER sweety;
CREATE DATABASE sweety_test OWNER sweety;
```

Create your settings file, then put a long random value in `JWT_SECRET`:

```bash
cp .env.example .env
```

Create the tables, a demo user and about 75 days of sample readings:

```bash
npm run seed
```

Log in with **demo@sweety.app** / **Demo@1234**. Running the seed again resets the demo user.

The server also creates the tables when it starts, so the seed is optional.

## Run

Server and client together, with live reload, at http://localhost:5173:

```bash
npm run dev
```

Or each in its own terminal:

```bash
npm run dev:server
```

```bash
npm run dev:client
```

To run it as in production, build the client and let Express serve it at http://localhost:4000:

```bash
npm run build
```

```bash
npm start
```

## Test

```bash
npm test
```

This runs the API tests and the React form tests. The API tests use a real PostgreSQL database, because the most important rules (one reading per slot, each user's own data, the report figures) depend on it. They **empty the tables** of `TEST_DATABASE_URL`, never those of `DATABASE_URL`.

## Project structure

```
shared/            Rules used by both sides: reading rules, sign-up rules, dates
server/
  db/              Connection and schema.sql
  routes/          Reads the request, validates it, sends the response
  services/        SQL and business rules
  middleware/      Login check and error handling
  scripts/seed.js  Creates the demo user
  tests/
client/src/
  pages/           Home, log in and sign up, dashboard, readings, reports
  components/      The parts the pages are made of, and the form tests
  styles/          base.css is the design system: colours, buttons, fields, badges
  ReadingActions.jsx  Opens the Add, Edit and Delete modals from any page
```

## API

All routes except register, login and logout need the login cookie. Errors look like `{ "message": "...", "fields": { "value": "..." } }`.

| Method | Path | What it does |
|---|---|---|
| POST | `/api/auth/register` | Create an account and log in |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | The logged-in user |
| GET | `/api/readings?page=1&limit=20` | One page of readings, newest first |
| POST | `/api/readings` | Add a reading: `{ date, slot, value }` |
| PUT | `/api/readings/:id` | Change a reading |
| DELETE | `/api/readings/:id` | Delete a reading |
| GET | `/api/reports/daily?date=2026-10-15` | Also `month-to-date` and `monthly` |

`slot` is `morning`, `after_breakfast`, `after_lunch` or `after_dinner`.

## Screenshots

| | |
|---|---|
| ![Home](docs/screenshots/1-home.png) | ![Log in](docs/screenshots/2-login.png) |
| ![Add a reading](docs/screenshots/4-add-reading.png) | ![Readings](docs/screenshots/5-readings.png) |
| ![Reports](docs/screenshots/6-reports.png) | <img src="docs/screenshots/7-phone.png" alt="The dashboard on a phone" width="260"> |

## Notes

### Assumptions

- **PostgreSQL, not MongoDB.** The title says "MERN + PostgreSQL", but the M in MERN is MongoDB. The rest of the brief asks for PostgreSQL, so the app uses only that.
- **The "only 4 readings" message.** With 4 slots and one reading per slot, a fifth reading always breaks the one-per-slot rule too. When the day is full, the app shows "You can add only 4 readings per day."; otherwise it shows the message about the slot.
- **"Today" is the user's today.** The browser sends its time zone, so someone in India can add a reading just after midnight even though the server's clock (UTC) is still on the day before.
- **The monthly report is always the month before the selected date**, as in the brief's example.
- **The average is the average of all readings**, not of the daily averages.
- **The status uses the same limits for all 4 slots.** Real targets differ per person, and between fasting and after a meal, so it is a guide and not medical advice.
- **Decimals such as 120.5 are refused**, not rounded, with their own message.

### Design choices

- **The database enforces the slot rule too**, with a `UNIQUE` constraint. A double click or two open tabs cannot save two readings for one slot.
- **Dates are stored as a plain `DATE`** and handled as `YYYY-MM-DD` text, so a time zone can never move a reading to another day.
- **The login token is in an httpOnly cookie**, which scripts in the page cannot read.
- **Plain SQL instead of an ORM.** There are only two tables, and each report is one short query.

### With more time

- An end-to-end test in a real browser.
- Password reset and email verification.
- Numbered migration files. `schema.sql` can only create tables, not change existing ones.
- Status limits that each user can set, with separate ones for fasting.
- Export of a report as PDF or CSV to share with a doctor.
