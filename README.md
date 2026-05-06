# Gossector Portal MVP

AI-assisted alternative MVP of **Gossector Portal** for a university Secure SDLC / OWASP assignment.

## Overview

This project implements a practical government service portal backend and frontend MVP. Citizens can register, log in, create service requests, view their own requests, and upload attachments. Operators can log in, review requests, and update request status.

## Business Scenario

The portal models a simple e-government request workflow:

- a citizen creates an account
- a citizen submits a service request with supporting files
- an operator reviews submitted requests
- an operator updates request status through the portal

## User Roles

- `citizen`
- `operator`

Public registration creates only citizen accounts. Operator accounts are created manually outside the public signup flow.

## Tech Stack

- Frontend: Next.js, React, TypeScript
- Backend: FastAPI, SQLAlchemy, Pydantic
- Database: PostgreSQL
- Migrations: Alembic
- Auth: JWT bearer authentication

## Project Structure

- `frontend/` - Next.js client application
- `backend/` - FastAPI API, models, auth, migrations
- `docs/` - project notes and AI development tracking

## Local Setup

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
copy .env.example .env.local
pnpm install
pnpm dev
```

Frontend default URL: `http://localhost:3000`  
Backend default URL: `http://localhost:8000`

## Operator Account Creation

Create operator accounts manually from the backend folder:

```bash
python scripts/create_operator.py --full-name "Operator User" --email operator@example.com --iin 123456789012 --password Operator123
```

## Notes

- This repository is the **AI-assisted alternative MVP version**, not a fully hardened production system.
- Do not commit real secrets, real credentials, or local `.env` files.
- Use the provided `.env.example` files as templates for local setup.
