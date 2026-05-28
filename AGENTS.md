# AGENTS.md

## App Overview

This repository contains a full-stack support ticket application. It lets users create, view, filter, edit, close, and delete support tickets. Each ticket has:

- `id`
- `title`
- `description`
- `priority` from `1` to `5`
- `status`: `Open`, `In Progress`, `Resolved`, or `Closed`
- `created_at`
- `updated_at`

The backend exposes a REST API backed by SQLite. The frontend is a React/Vite single-page app that calls the API directly.

## Project Structure

```text
.
├── client
│   ├── src
│   │   ├── main.jsx          # React app, API client, forms, list/detail UI
│   │   └── styles.css        # Tailwind layers and reusable component classes
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   └── tailwind.config.js
├── server
│   ├── __tests__
│   │   └── tickets.test.js   # Jest/Supertest API coverage
│   ├── scripts
│   │   └── seed.js           # SQLite seed script
│   ├── src
│   │   ├── routes
│   │   │   └── tickets.js    # REST route handlers
│   │   ├── app.js            # Express app setup and middleware wiring
│   │   ├── db.js             # SQLite connection, schema, query helpers
│   │   ├── errors.js         # AppError, 404, centralized error handler
│   │   ├── server.js         # API process entry point
│   │   ├── ticketsRepository.js # Ticket persistence/business operations
│   │   └── validation.js     # Request validation middleware
│   └── package.json
├── package.json              # Root scripts for install/dev/test/seed
├── README.md
└── AGENTS.md
```

Generated files and local runtime data are ignored by git:

- `node_modules/`
- `client/dist/`
- `server/data/`
- logs and `.DS_Store`

## Tech Stack

Backend:

- Node.js
- Express
- SQLite via `sqlite3`
- CommonJS modules
- Jest + Supertest for API tests

Frontend:

- React 18
- Vite
- Tailwind CSS
- `lucide-react` icons
- ES modules

Tooling:

- `concurrently` at the root to run frontend and backend together
- `nodemon` for backend development

## How Backend And Frontend Connect

The API is mounted under:

```text
http://localhost:3001/api
```

The React app uses this default API base URL in `client/src/main.jsx`:

```js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
```

Set `VITE_API_URL` when the frontend should call a different backend URL.

Main frontend API flow:

- `GET /api/tickets` loads the ticket list.
- `GET /api/tickets?status=Resolved` filters tickets by status.
- `GET /api/tickets/:id` loads the selected ticket detail.
- `POST /api/tickets` creates a ticket.
- `PUT /api/tickets/:id` updates a ticket or closes it.
- `DELETE /api/tickets/:id` deletes a ticket.

The backend enables CORS in `server/src/app.js`, so the Vite dev server can call the API during local development.

## Running The App

Install all dependencies:

```bash
npm run install:all
npm install
```

Seed the SQLite database:

```bash
npm run seed
```

Start backend and frontend together:

```bash
npm run dev
```

Default local URLs:

- Frontend: `http://localhost:5173/`
- Backend: `http://localhost:3001`
- Health check: `http://localhost:3001/health`

Backend-only:

```bash
npm run dev --prefix server
npm start --prefix server
```

Frontend-only:

```bash
npm run dev --prefix client
npm run build --prefix client
```

## Testing

Run the backend API test suite from the repository root:

```bash
npm test
```

This delegates to:

```bash
npm test --prefix server
```

The test environment uses an in-memory SQLite database through `NODE_ENV=test`. Tests reset the schema before each test.

The existing test suite covers:

- Creating tickets
- Rejecting invalid input
- Listing all tickets
- Filtering by status
- Rejecting invalid status filters
- Fetching by id
- 404 handling for missing tickets
- Partial updates
- Rejecting empty updates
- Deleting tickets

When running under restricted sandboxes, Jest/Supertest may need permission to bind a local ephemeral HTTP listener.

## Main Business Logic

Primary backend ticket behavior lives in:

- `server/src/ticketsRepository.js`

This file owns:

- Listing tickets
- Filtering tickets by status
- Fetching one ticket by id
- Creating UUIDs
- Setting `created_at` and `updated_at`
- Applying partial updates
- Deleting tickets

Request validation lives in:

- `server/src/validation.js`

This file owns:

- Allowed statuses
- Required create fields
- Partial update validation
- Unknown-field rejection
- Priority range validation
- Status filter validation

HTTP routing lives in:

- `server/src/routes/tickets.js`

This file should stay thin: validate input, call repository functions, translate missing records to `404`, and return the correct HTTP response.

Database setup lives in:

- `server/src/db.js`

This file owns:

- SQLite path selection
- Test database selection with `:memory:`
- `tickets` table schema
- Promise wrappers for `run`, `get`, and `all`
- Schema reset helpers for tests

Frontend UI and client-side workflows live in:

- `client/src/main.jsx`

This file currently contains the React app, reusable form, client-side validation, API helper, ticket list, detail view, edit flow, delete flow, and status filtering.

## Coding Conventions

Backend conventions:

- Use CommonJS `require`/`module.exports`.
- Keep route handlers thin and put database operations in `ticketsRepository.js`.
- Use async route handlers with `try/catch` and `next(error)`.
- Use `AppError` for expected HTTP errors.
- Return API payloads as `{ data: ... }` for successful JSON responses.
- Return errors as `{ error: { message, details } }`.
- Use parameterized SQL queries only.
- Preserve ISO timestamp strings for `created_at` and `updated_at`.
- Keep validation middleware reusable and explicit.

Frontend conventions:

- Use React function components and hooks.
- Keep API calls centralized through `apiRequest`.
- Keep ticket form validation mirrored with backend constraints where practical.
- Use Tailwind utility classes and shared component classes from `styles.css`.
- Use `lucide-react` icons for buttons and controls.
- Keep UI state local unless the app grows enough to justify extraction.

General conventions:

- Do not modify tests unless the requested behavior changes.
- Prefer focused fixes over broad refactors.
- Run `npm test` after backend behavior changes.
- Run `npm run build --prefix client` after frontend changes.
- Avoid committing generated artifacts such as `node_modules`, `client/dist`, or `server/data`.

## API Contract

Ticket object:

```json
{
  "id": "uuid",
  "title": "Cannot reset password",
  "description": "Reset link expires immediately.",
  "priority": 4,
  "status": "Open",
  "created_at": "2026-05-28T14:00:00.000Z",
  "updated_at": "2026-05-28T14:00:00.000Z"
}
```

Successful JSON responses:

```json
{
  "data": {}
}
```

Successful delete response:

```text
204 No Content
```

Validation or expected error response:

```json
{
  "error": {
    "message": "Validation failed",
    "details": ["title is required"]
  }
}
```

## Notes For Future Agents

- The repository may be untracked or dirty; inspect `git status --short` before editing.
- If tests fail with `listen EPERM` under a sandbox, rerun with permission to allow Supertest to bind a local listener.
- If the frontend cannot start under a sandbox because Vite binds `0.0.0.0`, rerun with appropriate local-server permissions.
- The seed script deletes existing rows and recreates sample data, but does not drop the schema.
- `server/data/tickets.sqlite` is local runtime state and should not be treated as source.
