# RentFlow

AI-powered car rental management and automation platform.

RentFlow gives customers a public website to discover cars, create
reservations, upload documents, and track rentals, while rental
businesses manage their fleet, bookings, rental lifecycle, payments,
maintenance, and reports from an admin dashboard.

## Tech Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS, shadcn/ui
- Backend: Node.js, Express, TypeScript, MongoDB, Mongoose
- AI service: Python, FastAPI, Ollama (local lightweight model)
- Testing: Jest, Supertest, Pytest, Playwright

## Project Structure

- `apps/web` - Next.js frontend (public site, customer and admin dashboards)
- `apps/api` - Express backend (modular monolith)
- `apps/ai-service` - FastAPI AI service
- `docs` - Architecture, ERD, and workflow diagrams
- `bruno` - API collection

## Status

In active development. Day 1: project setup and architecture.