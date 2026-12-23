# Sweety – Blood glucose tracker

A small web app where a diabetes patient records up to 4 blood glucose readings a day and sees daily and monthly reports.

**Stack:** React (Vite), Node.js + Express, PostgreSQL. **Tests:** Vitest + Supertest.

![The logbook](docs/screenshots/2-logbook.png)

## What it does

- Sign up and log in. Passwords are hashed with bcrypt, and each user sees only their own readings.
- Add, view, edit and delete readings in a logbook: one row per day, one column per time slot.
- Clear messages for every validation rule, checked in the form and again in the API.
- Three reports for a selected date: daily, month-to-date and monthly (the whole previous month).
- **Bonus:** a line chart of the readings over the month (Recharts).

## Install

You need **Node.js 22 or newer** and **PostgreSQL 14 or newer**.

```bash
npm install
```

The server and the client share one `package.json`, so this installs both.

## Set up the database

Create a user and two databases, one for the app and one for the tests. Run this in `psql` as a PostgreSQL admin:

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

The tests call the real API with a real PostgreSQL database, because the most important rules (one reading per slot, each user's own data, the report figures) depend on it. They **empty the tables** of `TEST_DATABASE_URL`, never those of `DATABASE_URL`.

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
  pages/           Login, register, logbook, reports
  components/      Form, logbook table, chart
```

## API

All routes except register, login and logout need the login cookie. Errors look like `{ "message": "...", "fields": { "value": "..." } }`.

| Method | Path | What it does |
|---|---|---|
| POST | `/api/auth/register` | Create an account and log in |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | The logged-in user |
| GET | `/api/readings?month=2026-10` | The readings of a month |
| POST | `/api/readings` | Add a reading: `{ date, slot, value }` |
| PUT | `/api/readings/:id` | Change a reading |
| DELETE | `/api/readings/:id` | Delete a reading |
| GET | `/api/reports/daily?date=2026-10-15` | Also `month-to-date` and `monthly` |

`slot` is `morning`, `after_breakfast`, `after_lunch` or `after_dinner`.

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/1-login.png) | ![Validation message](docs/screenshots/3-validation.png) |
| ![Daily report](docs/screenshots/4-daily-report.png) | ![Monthly report with chart](docs/screenshots/5-monthly-report.png) |

<img src="docs/screenshots/6-phone.png" alt="The logbook on a phone" width="300">

## Notes

### Assumptions

- **PostgreSQL, not MongoDB.** The title says "MERN + PostgreSQL", but the M in MERN is MongoDB. The rest of the brief asks for PostgreSQL, so the app uses only that.
- **The "only 4 readings" message.** With 4 slots and one reading per slot, a fifth reading always breaks the one-per-slot rule too. When the day is full, the app shows "You can add only 4 readings per day."; otherwise it shows the message about the slot.
- **"Today" is the user's today.** The browser sends its time zone, so someone in India can add a reading just after midnight even though the server's clock (UTC) is still on the day before.
- **The monthly report is always the month before the selected date**, as in the brief's example.
- **The average is the average of all readings**, not of the daily averages.
- **Decimals such as 120.5 are refused**, not rounded, with their own message.

### Design choices

- **The database enforces the slot rule too**, with a `UNIQUE` constraint. A double click or two open tabs cannot save two readings for one slot.
- **Dates are stored as a plain `DATE`** and handled as `YYYY-MM-DD` text, so a time zone can never move a reading to another day.
- **The login token is in an httpOnly cookie**, which scripts in the page cannot read.
- **Plain SQL instead of an ORM.** There are only two tables, and each report is one short query.

### With more time

- Tests for the React form, and one end-to-end test in a browser.
- Password reset and email verification.
- Numbered migration files. `schema.sql` can only create tables, not change existing ones.
- A target range for each user, with readings outside it marked.
- Export of a report as PDF or CSV to share with a doctor.
