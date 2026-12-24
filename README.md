<div align="center">

# 🚜 Smart Tractor — Tractor Management System

**A digital work and accounting platform for tractor owners, drivers, and farmers.**

Manage agricultural jobs, track working hours, calculate bills, record payments, monitor expenses, and maintain farmer accounts in one responsive application.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20App-059669?style=for-the-badge&logo=vercel)](https://tractor-management.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-Source%20Code-181717?style=for-the-badge&logo=github)](https://github.com/Gulzar-OP/Tractor_Management)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

[Live Application](https://tractor-management.vercel.app) · [Features](#features) · [Architecture](#system-architecture) · [Installation](#getting-started)

</div>

---

## Overview

Smart Tractor is a full-stack MERN application built to help agricultural service businesses replace paper-based records with a centralized digital workflow. Tractor owners can manage their drivers and farmers, configure work rates, record completed jobs, reconcile payments and advances, and keep track of financial activity.

The platform uses role-based authentication and owner-scoped data access to organize business records. Its Hindi-friendly, responsive interface is designed for use in the field as well as on desktop devices.

## Live demo

- **Web application:** [tractor-management.vercel.app](https://tractor-management.vercel.app)
- **Source code:** [Gulzar-OP/Tractor_Management](https://github.com/Gulzar-OP/Tractor_Management)
- **Backend service:** [tractor-management-y501.onrender.com](https://tractor-management-y501.onrender.com)

> Account access is required to view operational dashboards and private business records. New owner accounts require administrator approval.

## Application screenshots

Screenshots of the application interface.

### Sign-in interface

<p align="center">
  <img src="docs/screenshots/login.jpg" alt="Smart Tractor sign-in screen" width="600" />
</p>

### Owner registration

<p align="center">
  <img src="docs/screenshots/register.jpg" alt="Smart Tractor owner registration screen" width="600" />
</p>

### Dashboard entry 

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Smart Tractor dashboard" width="600" />
</p>

### All Farmers List

<p align="center">
  <img src="docs/screenshots/farmers.png" alt="Smart Tractor all farmers" width="600" />
</p>

### Farmer Details

<p align="center">
  <img src="docs/screenshots/farmer_details.png" alt="Smart Tractor farmer details" width="600" />
</p>

### Reports

<p align="center">
  <img src="docs/screenshots/report.png" alt="Smart Tractor Reports daily/monthly" width="600" />
</p>


## Features

### 👨‍🌾 Farmer management

- Create and manage farmer profiles, village details, and contact information.
- Search farmers by name, village, or phone number.
- Hindi voice-assisted search on supported browsers.
- Maintain individual work, invoice, payment, due, and advance histories.
- Generate and share farmer statements in PDF format.

### ⏱️ Work and billing

- Start and stop agricultural jobs using time-based work tracking.
- Associate work with a farmer, driver, machine, and configured hourly rate.
- Calculate job duration and billing amounts from completed work.
- Manage work history and track unpaid, partially paid, and fully paid jobs.
- Settle multiple outstanding work records in a payment workflow.

### 💰 Payments and farmer advances

- Record payments against work records and maintain payment history.
- Track total billed, collected, and outstanding amounts.
- Store farmer advances and apply available advance amounts to unpaid jobs.
- Maintain an advance ledger, advance lots, and their allocations to work records.
- Review and reconcile balances; support settlement workflows for outstanding dues.

### 🚜 Business operations

- Manage tractor and machine records.
- Configure work rates for different agricultural operations.
- Manage driver accounts under a tractor owner.
- Track income, expenses, daily work, and outstanding balances.
- Review business reports and announcements.

### 🔐 Authentication and access control

- Owner registration with administrator approval.
- Dedicated owner, driver, and administrator roles.
- Owner-managed driver account creation.
- Password hashing with bcrypt and JWT-based authentication using HTTP-only cookies.
- Session refresh and expiry, password reset, and login rate-limiting logic.
- Owner-scoped records and role-based authorization on protected endpoints.

### 📱 User experience

- Responsive desktop and mobile interface.
- Hindi-friendly terminology for field use.
- Dashboard summaries and data visualization.
- PDF statements and device-supported sharing.
- Loading states, notifications, and application changelog.

## User roles

| Role | Responsibilities |
| --- | --- |
| **Owner** | Manages drivers, farmers, tractors, machines, rates, work records, payments, expenses, and reports for the business. |
| **Driver** | Performs assigned operational tasks, records field work, and accesses permitted farmer and work records. |
| **Admin** | Reviews owner registrations, manages platform-level administration, and publishes announcements. |

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4 |
| State management | Redux Toolkit, React Redux |
| Routing and UI | React Router, Lucide React, React Icons, Framer Motion |
| Charts and reporting | Recharts, jsPDF, jsPDF AutoTable |
| Voice search | React Speech Recognition / browser speech recognition |
| API client | Axios, REST APIs |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt, Cookie Parser |
| Email | Nodemailer (SMTP) |
| Deployment | Vercel (frontend), Render (backend) |

## System architecture

```mermaid
flowchart LR
    A[Owner / Driver / Admin] --> B[React application]
    B -->|REST API + HTTP-only cookie| C[Express backend]
    C --> D[Authentication and role middleware]
    D --> E[Business controllers]
    E --> F[(MongoDB)]
    E --> G[SMTP email service]
    B --> H[PDF statements and charts]
```

The frontend manages navigation, dashboards, and user interactions. The Express API applies authentication, authorization, input processing, and business logic before interacting with MongoDB. Email delivery is handled by Nodemailer, while the browser generates PDF statements for sharing.

## How it works

```mermaid
flowchart TD
    A[Owner registers] --> B[Admin approves owner]
    B --> C[Owner signs in]
    C --> D[Add tractor, machine, driver and farmer]
    D --> E[Configure hourly work rate]
    E --> F[Start agricultural work]
    F --> G[Complete work and calculate bill]
    G --> H[Apply available advance if applicable]
    H --> I[Record full or partial payment]
    I --> J[Update farmer balance and reports]
    J --> K[Generate farmer statement]
```

### Example: time-based billing

The following example illustrates the accounting workflow; it uses sample values, not live farmer data.

| Item | Value |
| --- | ---: |
| Hourly work rate | ₹1,000 |
| Working time | 90 minutes |
| Gross bill | ₹1,500 |
| Advance applied | ₹300 |
| Additional payment received | ₹500 |
| Remaining due | ₹700 |

```text
Bill = (Total working minutes ÷ 60) × Hourly rate
Due  = Bill − Advance applied − Additional payment
```

Advance allocation and settlement are handled by the application's accounting logic. Available advance balances are represented through ledger entries and lots, with corresponding allocations to work records.

## Data model overview

```mermaid
erDiagram
    USER ||--o{ FARMER : manages
    USER ||--o{ WORK_LOG : records
    FARMER ||--o{ WORK_LOG : receives
    WORK_RATE ||--o{ WORK_LOG : prices
    FARMER ||--o{ PAYMENT : makes
    FARMER ||--o{ ADVANCE_LOT : owns
    FARMER ||--o{ ADVANCE_LEDGER : tracks
    ADVANCE_LOT ||--o{ ADVANCE_ALLOCATION : funds
    WORK_LOG ||--o{ ADVANCE_ALLOCATION : receives
```

This is a conceptual view of the core business entities; consult the Mongoose schemas in `backend/models/` for the complete fields and relationships.

## Repository structure

```text
Tractor_Management/
├── backend/
│   ├── config/              # MongoDB configuration
│   ├── controllers/         # Business and API logic
│   ├── middleware/          # Authentication and authorization
│   ├── models/              # Mongoose schemas
│   ├── routes/              # Express route groups
│   ├── scripts/             # Admin setup and migrations
│   ├── utils/               # Tokens, email, accounting and search
│   ├── package.json
│   └── server.js            # Express server entry point
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Home/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── data/
│   │   ├── features/
│   │   ├── layout/
│   │   ├── page/
│   │   ├── redux/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
├── scripts/
├── docs/
│   └── screenshots/
└── README.md
```

## Getting started

### Prerequisites

- Git
- Node.js 22 LTS (recommended) and npm
- MongoDB Atlas account or a local MongoDB installation
- SMTP credentials, only if email functionality is needed

### 1. Clone the repository

```bash
git clone https://github.com/Gulzar-OP/Tractor_Management.git
cd Tractor_Management
```

### 2. Configure the backend

```bash
cd backend
npm ci
```

Create a `backend/.env` file:

```dotenv
PORT=4000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/tractor_management
JWT_SECRET=replace_with_a_long_random_secret
API_Frontend=http://localhost:5173
```

Generate a unique JWT secret using `openssl rand -hex 32`. For MongoDB Atlas, replace `MONGO_URI` with your own connection string.

For email and password-reset delivery, configure the optional SMTP variables:

```dotenv
SMTP_HOST=smtp.example.com
SMTP_PORT=465
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
MAIL_FROM=Tractor Manager <no-reply@example.com>
```

Use your email provider's SMTP settings. **Never commit real credentials or `.env` files.**

Start the backend:

```bash
node server.js
```

Backend: `http://localhost:4000`

To verify it is running, open `http://localhost:4000/` or use:

```bash
curl http://localhost:4000/
```

### 3. Configure the frontend

Open a second terminal at the repository root:

```bash
cd frontend
npm ci
```

Create `frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:4000
```

The frontend builds API paths by appending `/api/...` to the base URL, so this value should not include `/api`.

Start the frontend:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### 4. Initial administrator setup

Owner registration creates an account pending administrator approval. To initialize a new local database, use the repository's admin bootstrap script **from the backend directory**:

```bash
node scripts/createAdmin.js "Local Admin" admin@example.com "REPLACE_WITH_A_UNIQUE_PASSWORD"
```

Replace the example values with your own local test credentials. Do not reuse a production password or expose it in documentation or shell history.

Sign in as the local administrator, approve a newly registered owner account, and then sign in as the owner to configure the initial business records. Drivers are created by owners rather than through public registration.

## API overview

The backend mounts the following REST API route groups under `/api`.

| Base route | Purpose |
| --- | --- |
| `/api/auth` | Registration, login, session, password reset |
| `/api/farmer` | Farmer management and account details |
| `/api/work` | Agricultural work and duration tracking |
| `/api/payment` | Payments and settlement |
| `/api/driver` | Driver management |
| `/api/tractor` | Tractor records |
| `/api/machine` | Machine records |
| `/api/rate` | Work rates |
| `/api/expenses` | Expenses |
| `/api/earning`, `/api/today`, `/api/dues` | Financial and work summaries |
| `/api/report` | Reports |
| `/api/announcements` | Application announcements |
| `/api/admin` | Platform administration |

For individual paths, methods, and required roles, refer to [backend/routes](https://github.com/Gulzar-OP/Tractor_Management/tree/main/backend/routes).

## Deployment

| Component | Hosting |
| --- | --- |
| React frontend | Vercel |
| Express API | Render |
| Data storage | MongoDB |

For production:

1. Configure the frontend root as `frontend/`, build with `npm run build`, and publish the `dist/` directory.
2. Configure the backend root as `backend/`, install dependencies, and use `node server.js` as the start command.
3. Set backend environment variables on the hosting service, including `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, and `API_Frontend` (the exact deployed frontend origin).
4. Set `VITE_API_BASE_URL` to the deployed API origin without the `/api` suffix.
5. Use HTTPS and verify cross-origin cookie authentication. Configure SMTP if password-reset email delivery is required.

## Development and quality checks

The frontend provides lint and production build scripts:

```bash
cd frontend
npm run lint
npm run build
```

Check backend entry-point syntax:

```bash
cd backend
node --check server.js
```

> These commands are development checks, not a complete test suite. The current backend package contains a placeholder test script; automated unit and integration tests are recommended.

Recommended future work:

- Automated integration tests for authorization, payment settlement, and advance allocation.
- CI checks for linting, builds, and API tests.
- Additional mobile usability and accessibility testing.
- Offline-friendly field workflows and stronger monitoring.

## Author

**Gulzar Hussain** — B.Tech CSE (AI & ML), Haldia Institute of Technology

- [Portfolio](https://portfolio-zeta-eosin-38.vercel.app/)
- [GitHub](https://github.com/Gulzar-OP)
- [LinkedIn](https://www.linkedin.com/in/gulzar-hussain-283285329)

---

<div align="center">

If you find this project useful, consider giving the repository a star.

**Built for smarter agricultural operations.**

</div>
