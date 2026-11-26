# Support Ticket Management System

A full-stack mini helpdesk application. Customers can register, create and track support tickets, and exchange comments with support staff. Administrators can view all tickets, filter them, update status/priority, and review activity history.

## Technology
- Frontend: React 18, Vite, React Router, Axios
- Backend: Node.js, Express.js
- Database: PostgreSQL
- Authentication: JWT
- Password hashing: bcryptjs
- Validation: express-validator
- Event handling: Node.js EventEmitter + PostgreSQL activity log

## Requirements
- Node.js 18 or newer
- PostgreSQL 14 or newer
- npm

## 1. Create the database
Open PostgreSQL (pgAdmin or psql) and create a database named `support_ticket_db`.

Then run `database/schema.sql` against that database. In pgAdmin: select the database, open Query Tool, open the schema file, and execute it.

## 2. Configure backend
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and update:
- `DATABASE_URL` with your PostgreSQL username/password and database name
- `JWT_SECRET` with a long random secret
- `ADMIN_PASSWORD` with a strong admin password

Example local URL:
`postgresql://postgres:your_password@localhost:5432/support_ticket_db`

Create the admin account:

```bash
npm run seed:admin
```

Start the API:

```bash
npm run dev
```

API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

## 3. Configure frontend
Open a second terminal in `frontend`:

```bash
npm install
```

Copy `.env.example` to `.env` (default API URL is correct for local development).

Start React:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Login
- Register a normal customer account from the Register page.
- Admin credentials are the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values you set in `backend/.env`.
- Do not publish real credentials or commit `.env` files.

## Main API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Logged in | Current user |
| POST | `/api/tickets` | User | Create ticket |
| GET | `/api/tickets/my` | User | List own tickets; supports status, priority, search, page, limit |
| GET | `/api/tickets/:id` | Owner/Admin | Ticket, comments and activity |
| PUT | `/api/tickets/:id` | Owner | Edit own Open ticket |
| DELETE | `/api/tickets/:id` | Owner | Delete own Open ticket |
| POST | `/api/comments/:ticketId` | Owner/Admin | Add comment |
| GET | `/api/admin/tickets` | Admin | List/filter all tickets |
| PATCH | `/api/admin/tickets/:id` | Admin | Update status and priority |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |

For protected endpoints, send:
`Authorization: Bearer YOUR_JWT_TOKEN`

## Database design
- `users`: account identity, password hash and role
- `tickets`: support request, owner, category, priority and status
- `comments`: messages attached to a ticket and author
- `activity_logs`: audit trail for ticket creation, edits, status changes, comments and resolution

Relationships:
- One user can create many tickets.
- One ticket can have many comments.
- One user can write many comments.
- One ticket can have many activity log entries.

## Event handling
Controllers publish named ticket events through a Node.js EventEmitter. A central listener writes each event into `activity_logs`. The ticket detail page displays the activity history.

## Access control and validation
- Public registration always creates a `user`; role cannot be selected by the client.
- Admin account is created through a server-side seed script.
- JWT middleware verifies identity.
- Role middleware restricts admin routes.
- Ticket owner checks prevent users from viewing, editing, deleting or commenting on other users' tickets.
- Users can edit/delete only tickets still in `Open` status.
- SQL uses parameterized queries.
- Passwords are hashed with bcrypt.

## Notes / production hardening
This is a learning/technical-assignment implementation. For production, use HTTPS, secure HttpOnly cookies instead of localStorage tokens, rate limiting, stricter security headers, email verification/password reset, structured logging, automated tests, and a durable job queue for event processing. The event listener is intentionally lightweight for this assignment; a production event pipeline should handle retries and transaction consistency.

## Deployment
Deploy the backend to a Node-compatible host and PostgreSQL to a managed PostgreSQL provider. Set the backend environment variables (`DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, admin variables) in the host dashboard. Deploy the frontend as a static Vite site and set `VITE_API_URL` to the deployed backend URL plus `/api`. Configure CORS `CLIENT_URL` to the exact frontend origin. Run `database/schema.sql` against the production database and run `npm run seed:admin` once in the backend environment.

## Project structure
See the `frontend/` and `backend/` directories. Controllers contain request logic, routes map URLs, middleware handles identity/roles/errors, and services handle event logging.
