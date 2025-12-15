## Clueso.io Clone – Full-Stack Assignment

This repository contains a full-stack implementation of a **Clueso.io-style product insights and feedback platform**. The goal is to demonstrate product thinking, clean architecture, and solid engineering across frontend, backend, and (optionally) browser extension layers.

> **Note**: This is a work-in-progress scaffold created by an AI assistant. As you iterate, keep this README up to date with actual implementation details, decisions, and limitations.

### High-Level Architecture

- **Frontend (`frontend/`)**
  - React + TypeScript (Vite) SPA.
  - Implements onboarding/auth flows, main dashboard, feedback/recording views, and AI insight surfaces.
- **Backend API (`backend/`)**
  - Node.js + Express + TypeScript.
  - Authentication, feedback & project management, AI insight endpoints (with pluggable mock/real AI provider).
- **(Optional) Browser Extension (`extension/`)**
  - Chrome-compatible extension that captures feedback from any page and POSTs it into the backend as `source: "extension"`.
  - Demonstrates the full extension → backend → frontend loop.

The system is designed so the **frontend only talks to the backend via a clear REST API**, and the extension (real or mocked) uses the same backend endpoints.

### Getting Started

#### Prerequisites

- Node.js (LTS)
- npm (bundled with Node)

#### Install

```bash
cd backend
npm install

cd ../frontend
npm install
```

#### Run Backend (Dev)

```bash
cd backend
npm run dev
```

By default this starts the API on `http://localhost:4000`.

#### Run Frontend (Dev)

```bash
cd frontend
npm run dev
```

This starts the frontend dev server (Vite) on `http://localhost:5173` by default.

### Core Features & Progress

- **User Onboarding & Authentication**
  - Email/password sign-up & login.
  - JWT-based sessions with HTTP-only cookies (planned).
- **Dashboard**
  - Project list and recent feedback/recordings.
- **Feedback Collection**
  - Data model for feedback items/events.
  - API endpoints for create/list.
- **AI-Powered Insights**
  - Dedicated service layer with a mock AI implementation.
  - Easy to swap in a real provider (e.g. OpenAI) via environment configuration.
- **Recordings → Scripts → Guides (Advanced Mock)**
  - Create “recordings” per project (title + optional video URL placeholder).
  - Generate an AI-style “script” for a recording and a structured, step‑by‑step guide document.
  - Guides are viewable as ordered steps, similar to help center / SOP docs.
- **Extension ↔ Backend ↔ Frontend**
  - REST API contracts for sending feedback/events from an extension (`POST /api/projects/:projectId/feedback`).
  - Frontend UI surfaces feedback, including whether it came from `"extension"` or `"manual"`.

### Browser Extension Usage

1. Make sure the **backend** is running on `http://localhost:4000` and you have:
   - Created a user & workspace via the web app.
   - Created at least one project from the dashboard.
2. In the web app, open the browser devtools and copy your **JWT token** from `localStorage` key
   `clueso-auth` (the `token` field).
3. In Chrome:
   - Go to `chrome://extensions`.
   - Enable **Developer mode**.
   - Click **Load unpacked** and select the `extension/` folder.
4. Open the extension popup:
   - Set `API URL` to `http://localhost:4000/api` (default).
   - Paste your **auth token**.
   - Paste the **project ID** (from the dashboard API/network responses or a temporary debug log).
   - Enter a title and details, then click **Send**.
5. Refresh your dashboard:
   - The feedback item appears under **Recent feedback** with `source = extension`.
   - The AI insights card will include this item in its themes & highlights.

As you build this out, please:

- Update this section with **what’s implemented vs. stubbed**.
- Document any **assumptions** you’re making about Clueso’s product behavior.

### Architecture Overview (Planned)

- **Backend**
  - `src/index.ts`: Express app bootstrap, middleware, routing.
  - `src/routes/*.ts`: Auth, projects, feedback, insights APIs.
  - `src/services/*.ts`: Business logic (auth, insights, feedback aggregation).
  - `src/store/*.ts`: Data persistence (start with in-memory or file/SQLite; can swap for Postgres).
- **Frontend**
  - `src/App.tsx`: High-level layout and router.
  - `src/pages/*`: Onboarding, Dashboard, Project/Feedback detail.
  - `src/components/*`: Reusable UI components.
  - `src/api/*`: Typed API client for backend endpoints.

You should add a **diagram** (even a simple ASCII one) once the flows are implemented.

### Assumptions & Design Decisions

Fill this in as you go:

- Authentication uses JWTs with refresh tokens (or an equivalent pattern) for simplicity.
- Data persistence currently uses an **in-memory store** for the assignment (simple but not durable).
- AI insights are **mocked but data-driven**: they aggregate keywords from feedback and generate a summary.

### Demo Instructions

When you’re ready to record your video:

1. Start backend and frontend locally.
2. Walk through:
   - Sign-up/login
   - Creating a project
   - Submitting feedback / “recordings”
   - Viewing AI-generated insight/summary for a project or feedback set
3. Open the extension (or mocked extension view) and show how data flows into the system.

Add the **video link** and any special demo notes here.


