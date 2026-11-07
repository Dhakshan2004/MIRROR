# MIRROR 2K26

A modern college symposium registration portal for managing event participation, team registrations, payment verification, and admin review workflows.

## Overview

MIRROR 2K26 is a full-stack event registration application designed for student participants to:

- browse symposium events and categories
- register for up to two events
- submit team details and participant information
- enter payment reference details
- review and confirm their registration before submission
- receive a generated registration reference for tracking

The project includes both a user-facing frontend and supporting backend/admin flows to process and manage submissions.

## Features

- event discovery landing page for the symposium
- registration form with validation
- max two-event selection limit per participant
- team-based event support for paired and group entries
- payment UTR validation and confirmation step
- generated registration IDs and submission records
- admin-style access patterns for listing and review of registrations
- API contracts and backend-ready data model documentation

## Tech Stack

- Frontend: React, Vite, TanStack Router
- Styling: Tailwind CSS
- Backend: Express, Node.js
- Data tooling: MongoDB / Mongoose support, Supabase-ready integrations
- Validation: Zod
- Testing: Vitest

## Project Structure

```text
.
├── src/                 # Frontend app and routes
├── server/              # Backend server code
├── public/              # Static assets
├── supabase/            # Supabase integration files
├── drizzle/             # Database/schema assets
├── API_CONTRACTS.md     # API and data contract documentation
├── .env.example         # Environment variable template
├── package.json         # Scripts and project dependencies
├── README.md            # Project documentation
└── vite.config.ts       # Vite configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or bun
- MongoDB running locally or a configured remote database

### 1) Install dependencies

```bash
npm install
```

### 2) Configure environment variables

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Required values include:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/mirror_2k26
FRONTEND_URL=http://localhost:5173
ADMIN_ACCESS_CODE=change-this-admin-passcode
```

### 3) Run the app

Run both the frontend and backend in separate terminals:

#### Frontend

```bash
npm run dev
```

This starts the Vite frontend, usually available at:

```text
http://localhost:5173
```

#### Backend

```bash
npm run server:dev
```

This starts the Express backend server, usually available on:

```text
http://localhost:5000
```

#### Production build

```bash
npm run build
```

You can also start the compiled backend directly with:

```bash
npm run server:start
```

## Available Scripts

```bash
npm run dev              # start Vite frontend
npm run build            # production frontend build
npm run preview          # preview built frontend
npm run test             # run Vitest suite
npm run server:dev       # run Express backend in watch mode
npm run server:build     # compile backend TypeScript
npm run server:start     # run compiled backend server
npm run typecheck:server # type-check backend code
```

## Registration Flow

The application is structured around a participant registration flow that includes:

1. event selection
2. lead participant details
3. college and department information
4. team/member details for selected events
5. payment reference submission
6. final confirmation and submission

The backend/API contracts for this flow are documented in [API_CONTRACTS.md](./API_CONTRACTS.md).

## Admin Access

Administrative functions are intended to be protected by a server-side access code and should be handled with care. The project includes a configured `ADMIN_ACCESS_CODE` environment variable and enforcement patterns for admin-only actions.

## Notes

This project was generated as a rapid application prototype and includes both frontend UX and backend-ready event registration logic. It is suitable for local development, iteration, and extension for a full event-management workflow.

## License

This project is provided as-is for development and educational use. Update this section if you intend to publish or distribute the project under a specific license.
