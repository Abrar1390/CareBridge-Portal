# CareBridge

> A full-stack portal for coordinating community volunteers, opportunities, and in-kind donations.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

CareBridge helps nonprofit teams run community programs from one place. Volunteers can discover opportunities, submit applications, manage their donation pledges, and follow progress. Coordinators manage opportunities and operational workflows, while administrators get an organization-wide view of participation and donations.

## Highlights

- Role-based experiences for volunteers, coordinators, and administrators
- Public opportunity directory with search and filters for location, skills, date, and status
- Capacity-aware application workflow with duplicate-application protection
- Transaction-safe approval flow that prevents overbooking and automatically marks full opportunities
- In-kind donation tracking with an auditable status history
- Dedicated live dashboards for each role
- Protected REST API with JWT authentication, request validation, security headers, CORS controls, and rate limiting

## Built With

| Area | Technologies |
| --- | --- |
| Client | React 18, Vite, React Router, Axios, Context API, Lucide React, CSS |
| Server | Node.js, Express, PostgreSQL (`pg`) |
| Security | JWT, bcrypt, Helmet, CORS, express-rate-limit, Zod |
| Quality | Node.js test runner, Supertest |

## Roles and Capabilities

| Role | Capabilities |
| --- | --- |
| Volunteer | Browse opportunities, apply, cancel pending applications, make donation pledges, track pledges, and manage their profile |
| Coordinator | Create and manage their own opportunities, review applications, and process donation collection and distribution statuses |
| Administrator | View organization-wide dashboard data and manage all opportunities, applications, and donations |

## Core Workflows

### Volunteer applications

1. A volunteer explores open opportunities and submits an application.
2. A coordinator reviews the application and approves or rejects it with optional remarks.
3. Approval is handled in a PostgreSQL transaction. The service locks the opportunity, checks its capacity, and updates the opportunity to `Full` when its last seat is filled.

### Donation lifecycle

Donation pledges follow a controlled workflow, with every change retained in the donation status history:

```text
Pledged -> Confirmed -> Collection Scheduled -> Collected -> Distributed
    \----------------------------------------------------------> Cancelled
```

Invalid status jumps are rejected by the API.

## Architecture

```text
React + Vite client
        |  HTTP / JSON
        v
Express REST API -- JWT + RBAC + Zod validation
        |
        v
PostgreSQL -- users, opportunities, applications, donations, history
```

## Project Structure

```text
final-project/
|-- client/                         # React + Vite single-page application
|   |-- src/
|   |   |-- components/             # Reusable UI and layout components
|   |   |-- context/                # Authentication and toast state
|   |   |-- pages/                  # Public and role-specific screens
|   |   `-- services/               # Axios API client
|   `-- .env.example
|-- server/                         # Express REST API
|   |-- database/
|   |   |-- schema.sql              # Tables, constraints, triggers, indexes
|   |   |-- initDb.js               # Database/schema initializer
|   |   `-- seed.js                 # Demo data seeder
|   |-- src/
|   |   |-- controllers/            # Request handlers
|   |   |-- middleware/             # Auth, RBAC, validation, error handling
|   |   |-- services/               # Transactional domain logic
|   |   |-- validators/             # Zod request schemas
|   |   `-- routes/                 # API route definitions
|   |-- tests/api.test.js
|   `-- .env.example
`-- README.md
```

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- PostgreSQL 14 or later, with a local database user that can create databases

### 1. Clone and install dependencies

```bash
git clone https://github.com/Abrar1390/CareBridge-Portal.git
cd CareBridge-Portal

cd server
npm install

cd ../client
npm install
```

### 2. Configure environment variables

Create local environment files from the supplied templates.

```bash
# From the project root
copy server\.env.example server\.env
copy client\.env.example client\.env
```

On macOS or Linux, use `cp` instead of `copy`.

Update `server/.env` with your PostgreSQL credentials and a long, unique `JWT_SECRET`:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=community_volunteer_portal
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=use_a_long_random_secret_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

The client template uses the local API by default:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Initialize and seed the database

```bash
cd server
npm run db:init
npm run db:seed
```

`db:init` creates the database if needed and applies the schema. It resets the application tables, and `db:seed` clears and replaces data with the demo dataset—do not run either command against production data.

### 4. Run the application

Start the API in one terminal:

```bash
cd server
npm run dev
```

Start the client in a second terminal:

```bash
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API health endpoint is available at [http://localhost:5000/api/health](http://localhost:5000/api/health).

## Demo Accounts

After running the seed script, use the following development-only accounts:

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@portal.org` | `Admin@123` |
| Coordinator | `jawad@portal.org` | `Coord@123` |
| Coordinator | `amama@portal.org` | `Coord@123` |
| Volunteer | `laraib@portal.org` | `Volunteer@123` |

> These are seeded demo credentials. Never use them in a deployed environment.

## API Overview

All API responses are JSON and routes are prefixed with `/api`. Protected routes expect an `Authorization: Bearer <token>` header.

| Resource | Endpoints |
| --- | --- |
| Health | `GET /health` |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Profile | `GET /users/me`, `PUT /users/me` |
| Opportunities | `GET /opportunities`, `GET /opportunities/:id`, `POST /opportunities`, `PUT /opportunities/:id`, `DELETE /opportunities/:id` |
| Applications | `POST /applications`, `GET /applications/my`, `GET /applications`, `PATCH /applications/:id/status`, `PATCH /applications/:id/cancel` |
| Donations | `POST /donations`, `GET /donations/my`, `GET /donations`, `GET /donations/:id`, `PATCH /donations/:id/status` |
| Dashboards | `GET /dashboard/volunteer`, `GET /dashboard/coordinator`, `GET /dashboard/admin` |

For example, create a volunteer account with:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"full_name\":\"Jane Volunteer\",\"email\":\"jane@example.com\",\"password\":\"SecurePass123!\",\"phone\":\"+92-300-0000000\",\"address\":\"Islamabad\",\"skills\":\"Teaching\"}"
```

## Security and Data Integrity

- Passwords are hashed with bcrypt; password hashes are not returned by the API.
- JWT authentication and server-side role-based authorization guard protected operations.
- Public registration always creates a volunteer account—privileged roles cannot be self-assigned.
- Zod validates incoming request bodies before controllers process them.
- Helmet, CORS allowlisting, a 1 MB JSON payload limit, and route-level rate limiting reduce common API risks.
- Parameterized SQL queries help protect against injection.
- Database constraints, indexes, unique application rules, and update timestamp triggers keep data consistent.
- Transactional application approvals and donation status updates protect concurrent workflows and preserve audit history.

## Testing and Production Build

Run API integration tests after configuring and seeding PostgreSQL:

```bash
cd server
npm test
```

Create a production client build:

```bash
cd client
npm run build
```

The integration suite checks health status, authentication, registration role restrictions, profile access, RBAC, capacity enforcement, duplicate applications, donation status transitions, and dashboard statistics.

## Team

- Abrar Hussain
- Jawad Ali
- Amama Abbasi
- Laraib Sabir

## License

This project was developed for an academic Web Engineering project. Add a license file before using or distributing it beyond that context.
