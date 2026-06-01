# VendorHub

B2B vendor and contract management platform — a production-style full-stack portfolio project.

## Overview

VendorHub is a SaaS-style platform where companies manage vendors, contracts, invoices, documents, renewal reminders, vendor risk levels, team members, activity logs, and notifications. This repository is a monorepo with a Django REST API backend and a React + TypeScript frontend.

**Current status: Milestone 1 (Foundation)** — infrastructure and project skeleton only. Domain features (auth, vendors, contracts, etc.) arrive in later milestones.

## Features (planned)

- Workspace-based multi-tenancy with role-based access control
- Vendor, contract, and invoice lifecycle management
- Document uploads via S3-compatible storage (MinIO locally)
- Dashboard analytics and notifications
- Background jobs with Celery and Celery Beat

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Backend | Django 5, DRF, SimpleJWT, PostgreSQL, Redis, Celery |
| Frontend | React, TypeScript, Vite, TanStack Query, Tailwind CSS |
| Infrastructure | Docker, Docker Compose, MinIO, Mailhog |

## Local Development

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose v2)
- Git

### Quick start

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Build and start all services
make build
make up

# 3. Verify backend health
curl http://localhost:8000/api/v1/health/
```

Open the frontend at [http://localhost:5173](http://localhost:5173) — you should see the API health status card.

### Service URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api/v1/ |
| API docs (Swagger) | http://localhost:8000/api/docs/ |
| API docs (ReDoc) | http://localhost:8000/api/redoc/ |
| Django admin | http://localhost:8000/admin/ |
| Mailhog UI | http://localhost:8025 |
| MinIO console | http://localhost:9001 (user: `minio`, password: `miniosecret`) |

### Makefile commands

```bash
make up              # Start all services
make down            # Stop all services
make build           # Build images
make logs            # Follow logs
make migrate         # Run Django migrations
make makemigrations  # Create migrations
make test            # Run backend pytest
make lint            # Run ruff check
make format          # Run ruff format
make backend-shell   # Shell into backend container
make frontend-shell  # Shell into frontend container
```

## Environment Variables

Copy `.env.example` to `.env` and adjust as needed. Key variables:

- `DATABASE_URL` — PostgreSQL connection (use host `db` inside Docker)
- `CELERY_BROKER_URL` / `CELERY_RESULT_BACKEND` — Redis
- `CORS_ALLOWED_ORIGINS` — frontend origin for CORS
- `AWS_*` — MinIO/S3 storage settings
- `VITE_API_BASE_URL` — frontend API base URL

## Docker Services

| Service | Port | Description |
|---------|------|-------------|
| backend | 8000 | Django REST API |
| frontend | 5173 | Vite dev server |
| db | 5432 | PostgreSQL 16 |
| redis | 6379 | Redis 7 |
| celery_worker | — | Celery worker |
| celery_beat | — | Celery Beat scheduler |
| mailhog | 8025, 1025 | Email testing UI and SMTP |
| minio | 9000, 9001 | S3-compatible object storage |

## Running Tests

```bash
make test
```

## Smoke Test Checklist

After `make up`, verify:

```bash
curl http://localhost:8000/api/v1/health/          # {"status":"ok"}
curl http://localhost:8000/api/docs/               # Swagger UI
# Open http://localhost:5173 — health card should show green
# Open http://localhost:8025 — Mailhog UI
# Open http://localhost:9001 — MinIO console (minio / miniosecret)
docker compose logs celery_worker celery_beat      # workers ready
make test                                          # pytest passes
```

## Background Jobs

Celery worker and beat run automatically via Docker Compose. Scheduled business tasks (contract expiry, overdue invoices) will be added in Milestones 4–5.

## Project Structure

```
vendorhub/
├── backend/          # Django + DRF
├── frontend/         # React + Vite + TypeScript
├── docker/           # Init scripts
├── docs/
├── docker-compose.yml
└── Makefile
```

## Design Decisions

- **Django REST Framework** — API-first backend with OpenAPI documentation via drf-spectacular
- **React + TypeScript** — typed SPA with Vite for fast development
- **Docker Compose** — reproducible local stack matching production patterns
- **Service/selector architecture** — business logic separated from views (domain apps in later milestones)
- **MinIO** — local S3-compatible storage without cloud dependencies

## Future Improvements

- Email invitation flow for workspace members
- Contract PDF parsing and invoice OCR
- Production S3 storage and advanced analytics
- Billing/subscription system and Slack/email integrations

## Milestones

1. **Foundation** (current) — monorepo, Docker, Django/DRF skeleton, React shell
2. Auth and workspaces
3. Vendors
4. Contracts
5. Invoices
6. Documents
7. Dashboard and notifications
8. Tests, seed data, CI, polish

---

Built as a senior-level portfolio project demonstrating clean full-stack architecture.
