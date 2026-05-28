# Support Ticket Application

Full-stack support ticket tracker with an Express + SQLite API, React + Vite frontend, seed data, and Jest/Supertest API coverage.

## Setup

```bash
npm run install:all
npm run seed
npm run dev
```

The API runs on `http://localhost:3001` and the Vite app runs on `http://localhost:5173`.

## Scripts

```bash
npm run dev          # start API and frontend together
npm run seed         # reset and seed the SQLite database
npm test             # run backend API tests
npm run build --prefix client
```

## API

Base URL: `http://localhost:3001/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/tickets` | Create a ticket |
| `GET` | `/tickets` | List tickets, optionally `?status=Open` |
| `GET` | `/tickets/:id` | Get one ticket |
| `PUT` | `/tickets/:id` | Update one or more ticket fields |
| `DELETE` | `/tickets/:id` | Delete a ticket |

Ticket fields:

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

Allowed statuses are `Open`, `In Progress`, `Resolved`, and `Closed`. Priority must be an integer from `1` to `5`.

## Project Structure

```text
.
├── client
│   ├── src
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   └── tailwind.config.js
├── server
│   ├── __tests__
│   │   └── tickets.test.js
│   ├── scripts
│   │   └── seed.js
│   ├── src
│   │   ├── routes
│   │   │   └── tickets.js
│   │   ├── app.js
│   │   ├── db.js
│   │   ├── errors.js
│   │   ├── server.js
│   │   ├── ticketsRepository.js
│   │   └── validation.js
│   └── package.json
├── package.json
└── README.md
```
