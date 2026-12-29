# CaterPro — Catering Service Management Platform

CaterPro connects customers with authorized catering managers. Customers browse catering
packages by category, menu, price and guest count, submit booking requests, track their
events, pay the full amount securely after completion, and review completed events.
Managers publish packages with nested menus, respond to booking requests, and advance
events through Preparation → In Progress → Completed. Admins manage users, roles,
categories, packages, bookings and platform analytics. An AI assistant helps customers
plan events and recommends real packages from the database.

**Live website:** https://cater-pro-app.vercel.app
**Backend API:** https://cater-pro-web.vercel.app (health: `/healthz`)
**Client repository:** https://github.com/jobayerh99/caterPro-app
**Server repository:** https://github.com/jobayerh99/caterPro-web

## Features

- Better Auth authentication (email/password + Google) with role-based dashboards
  (Customer / Manager / Admin) and JWT-secured backend APIs (JWKS verification)
- Categories & package management with nested menu items and image upload (ImgBB proxy)
- Public discovery: search, category/price filters, sorting, pagination, featured packages
- Booking lifecycle `Pending → Confirmed → Preparation → In Progress → Completed`
  (plus manager rejection and customer cancellation while pending), database-calculated
  amounts and package snapshots
- Stripe Checkout full payment **only after completion** (no advance/partial payments),
  verified server-side, idempotent — never trust client-supplied amounts
- Customer reviews: one review (1–5 stars) per completed booking
- AI CaterPro Assistant (`POST /assistant/chat`): deterministic FAQ fast-path plus
  Gemini recommendations grounded only in real, publicly visible packages — fabricated
  package IDs/prices are rejected server-side
- Toast feedback (Sonner) across auth, profile, package, booking, admin, payment and
  chatbot actions; Luxury Editorial design (ivory/emerald/gold), responsive throughout

## Technology stack

- **Frontend** (`caterPro-app`): Next.js 16 (App Router), React 19, TypeScript, Tailwind
  CSS 4, shadcn/ui (`@base-ui/react`), Better Auth, `motion` (scroll animations),
  `sonner` (toasts), Stripe.js
- **Backend** (`caterPro-web`): Express 5 (modular `route → controller → model`),
  MongoDB Native Driver, `jose` (JWKS JWT verification), Stripe server SDK,
  `@google/genai`, ImgBB upload proxy

## Running locally

Prerequisites: Node.js 20+, a MongoDB instance (local or Atlas), and accounts/keys for
Google OAuth, Stripe (test mode), ImgBB and Gemini (see env vars below).

Backend:

```bash
cd caterPro-web
cp .env.example .env   # fill in real values
npm install
npm run dev            # http://localhost:5000
```

Frontend:

```bash
cd caterPro-app
cp .env.example .env   # fill in real values
npm install
npm run dev            # http://localhost:3000
```

Useful scripts: `npm run build`, `npm run lint`, `npm run typecheck` (frontend);
`npx eslint src` (backend). Both apps deploy on Vercel (frontend: Next.js preset;
backend: Express preset via `server.js`).

## Environment variables (names only — see each repo's `.env.example`)

Frontend (`caterPro-app/.env`): `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`,
`BETTER_AUTH_DB_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
`NEXT_PUBLIC_API_BASE_URL` (backend origin, e.g. `http://localhost:5000` locally /
`https://cater-pro-web.vercel.app` in production).

Backend (`caterPro-web/.env`, server-only secrets — never expose to the client):
`PORT`, `MONGODB_URI`, `CLIENT_URL` (frontend origin for JWKS), `IMGBB_API_KEY`,
`STRIPE_SECRET_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL` (use a fast model, e.g.
`gemini-3.1-flash-lite`), `CHATBOT_REQUIRE_AUTH`.

## Business rules

- Package prices are fixed per person; booking totals are always calculated by the
  backend from the database price × guest count and snapshotted with the booking.
- Only Admins authorize Managers; deactivated accounts lose API and dashboard access.
- Payment is a single full online payment allowed only after the manager marks the
  event Completed. Managers cannot mark bookings paid manually.
