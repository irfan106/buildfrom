# Startup Ideas Platform

Starter workspace for a product built around the plan in `startupideas.plan.txt`.

## Stack

- Frontend: React + TypeScript + Vite
- Backend: Express + GraphQL
- Data/Auth foundation: Firebase

## Project structure

```text
apps/
  backend/   Express + GraphQL + Firebase starter
  frontend/  React + TypeScript MVP shell
```

## Getting started

1. Install dependencies:

   ```powershell
   npm.cmd install
   ```

2. Copy the backend environment file and fill in Firebase values when ready:

   ```powershell
   Copy-Item apps/backend/.env.example apps/backend/.env
   ```

3. Start both apps:

   ```powershell
   npm.cmd run dev
   ```

## Scripts

- `npm.cmd run dev` starts frontend and backend together
- `npm.cmd run dev:frontend` starts only the React app
- `npm.cmd run dev:backend` starts only the API
- `npm.cmd run build` builds both apps
- `npm.cmd run typecheck` runs TypeScript checks for both apps

## Frontend

The UI is intentionally focused on the MVP from the plan:

- problem feed
- validation actions
- simple product roadmap framing

## Backend

The API exposes:

- `health`
- `firebaseConfigured`
- `problems`
- `postProblem`

If Firebase is not configured yet, the server falls back to in-memory sample data so you can build the frontend immediately.

