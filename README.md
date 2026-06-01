# VendorHub

B2B vendor and contract management platform — a production-style full-stack portfolio project.

## Overview

VendorHub is a SaaS-style platform where companies manage vendors, contracts, invoices, documents, renewal reminders, vendor risk levels, team members, activity logs, and notifications. Built as a monorepo with Django REST Framework backend and React + TypeScript frontend.

## Features

- JWT authentication with workspace-based multi-tenancy
- Role-based access control (Owner, Admin, Finance, Legal, Viewer)
- Vendor management with risk levels and archiving
- Contract lifecycle (renew, terminate, expiring soon detection)
- Invoice management (mark paid, cancel, overdue detection)
- Document uploads via MinIO (S3-compatible)
- Dashboard analytics with Recharts
- Activity logs and notifications
- Celery background jobs for contract/invoice monitoring

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Backend | Django 5, DRF, SimpleJWT, PostgreSQL, Redis, Celery |
| Frontend | React, TypeScript, Vite, TanStack Query, Tailwind CSS, Recharts |
| Infrastructure | Docker, Docker Compose, MinIO, Mailhog, GitHub Actions |

## Architecture

- **Backend:** service/selector pattern — views handle HTTP, services perform business logic, selectors handle queries
- **Frontend:** feature-based structure with shared components, TanStack Query for server state
- **Multi-tenancy:** workspace scoping via `X-Workspace-ID` header
- **API-first:** OpenAPI docs at `/api/docs/`

## Screenshots

### Dashboard

Summary metrics, contract/invoice charts, and vendor risk breakdown.

![VendorHub dashboard](docs/screenshots/dashboard.png)

### Vendors

Searchable vendor list with status and risk filters.

![VendorHub vendors](docs/screenshots/vendors.png)

### Contracts

Contract tracking with status badges, end dates, and values.

![VendorHub contracts](docs/screenshots/contracts.png)

## Backend API

Base URL: `http://localhost:8000/api/v1/`

| Endpoint group | Examples |
|----------------|----------|
| Auth | `POST /auth/register/`, `/auth/login/`, `/auth/me/` |
| Workspaces | `GET /workspaces/`, `/workspaces/{id}/members/` |
| Vendors | `GET /vendors/?search=aws&risk_level=HIGH` |
| Contracts | `POST /contracts/{id}/renew/`, `GET /contracts/expiring/` |
| Invoices | `POST /invoices/{id}/mark-paid/`, `GET /invoices/overdue/` |
| Documents | `POST /documents/` (multipart or JSON metadata) |
| Dashboard | `GET /dashboard/summary/` |
| Notifications | `GET /notifications/`, `POST /notifications/mark-all-read/` |

Full docs: [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/)

## Frontend App

| Route | Description |
|-------|-------------|
| `/login`, `/register` | Authentication |
| `/app/dashboard` | Analytics dashboard |
| `/app/vendors` | Vendor CRUD |
| `/app/contracts` | Contract management |
| `/app/invoices` | Invoice management |
| `/app/documents` | Document uploads |
| `/app/settings` | Workspace & members |

## Local Development

### Prerequisites

- Docker Desktop (or Docker Engine + Compose v2)

### Quick start

```bash
cp .env.example .env
make build
make up
make seed
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api/v1/ |
| API docs | http://localhost:8000/api/docs/ |
| Mailhog | http://localhost:8025 |
| MinIO console | http://localhost:9001 |

### Makefile commands

```bash
make up / down / build / logs
make migrate / makemigrations / seed / test / lint / format
make backend-shell / frontend-shell
```

## Environment Variables

See [`.env.example`](.env.example) for all variables. Key ones:

- `DATABASE_URL`, `CELERY_BROKER_URL`, `CORS_ALLOWED_ORIGINS`
- `AWS_*` for MinIO storage
- `VITE_API_BASE_URL` for frontend

## Docker Services

| Service | Port |
|---------|------|
| backend | 8000 |
| frontend | 5173 |
| PostgreSQL | 5432 |
| Redis | 6379 |
| Mailhog | 8025 |
| MinIO | 9000, 9001 |

## Demo Users

After `make seed`:

| Email | Password | Role |
|-------|----------|------|
| owner@vendorhub.local | password123 | Owner |
| admin@vendorhub.local | password123 | Admin |
| finance@vendorhub.local | password123 | Finance |
| legal@vendorhub.local | password123 | Legal |
| viewer@vendorhub.local | password123 | Viewer |

## Running Tests

```bash
make test          # 22 backend pytest tests
make lint          # ruff check
make format        # ruff format
```

CI runs on push via GitHub Actions (`.github/workflows/ci.yml`).

## Background Jobs

| Task | Schedule | Purpose |
|------|----------|---------|
| `check_expiring_contracts` | Daily | Mark contracts expiring within 30 days |
| `check_overdue_invoices` | Daily | Mark pending invoices past due date |

## Project Structure

```
vendorhub/
├── backend/apps/     # Django domain apps
├── frontend/src/     # React feature modules
├── docker/           # Entrypoint scripts
├── .github/workflows/
└── docker-compose.yml
```

## Design Decisions

- **Django REST Framework** — mature API toolkit with OpenAPI via drf-spectacular
- **React + TypeScript** — typed SPA with component reuse and strong DX via Vite
- **Workspace multi-tenancy** — realistic SaaS data isolation pattern
- **Service/selector architecture** — keeps views thin and business logic testable
- **Celery** — scheduled contract/invoice monitoring without cron
- **MinIO** — local S3-compatible storage without cloud dependencies
- **TanStack Query** — declarative server state with caching and invalidation
- **PostgreSQL** — relational integrity for vendors, contracts, and invoices

## Future Improvements

- Email invitation flow for workspace members
- Audit log export
- Contract PDF parsing and invoice OCR
- Production S3 storage
- Advanced analytics and multi-currency reporting
- Billing/subscription system
- Slack/email notification integrations
- Advanced vendor risk scoring
