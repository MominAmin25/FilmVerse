# FilmVerse Insert-Only App

This mini Express application satisfies Deliverable 2 for the DB Lab project by demonstrating validated **Create** flows into the MySQL FilmVerse schema.

## Features

- Express 5 + EJS rendered forms
- `express-validator` for server-side validation and friendly inline feedback
- `mysql2/promise` prepared statements and pooled connections
- Password hashing via `bcryptjs`
- Modular `routes/` + `views/` + `db.js` structure
- `.env.example` describing the minimal secrets needed to connect to MySQL

## Getting Started

```bash
cp .env.example .env  # update credentials for your local MySQL server
npm install
npm run dev
# open http://localhost:4000
```

Before starting the app ensure you have executed `01_schema.sql` and `02_seed.sql` inside MySQL so that lookup data (directors, theaters, etc.) exists for the dropdowns.

## Folder Structure

```
node-app/
 ├── db.js                # mysql2 connection pool
 ├── routes/forms.js      # all GET/POST handlers
 ├── views/               # EJS templates for each form + layout partials
 ├── public/css           # Minimal styling for screenshots
 ├── scripts/check-env.js # helper lint script used by npm run lint
 └── server.js            # Express bootstrap
```

## Validation Notes

- The forms are all pure Create flows; there are no listing or analytics endpoints.
- Composite uniqueness (e.g., `showtimes.theater_id + show_date + show_time`) is enforced at the database layer, with error messaging surfaced in the UI when violations occur.
- Reviews enforce a single review per user per movie.

## Screenshots

Place raw PNG/JPEG captures under `screenshots/` at the project root so they can be embedded inside the D2 report.
