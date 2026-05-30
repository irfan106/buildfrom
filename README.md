# BuildFrom

> Demand first. Build together.

The platform where validated problems meet builders ready to ship. Post problems, let the community vote, and build what people actually want.

## Stack

- **Frontend**: React 19 + TypeScript + Vite + Apollo Client
- **Backend**: Express + GraphQL (`graphql-http`)
- **Auth & Data**: Firebase (Auth + Firestore)

## Project structure

```text
apps/
  backend/    Express + GraphQL API + Firebase Admin
  frontend/   React SPA — full routing, pages, components
```

## Getting started

```powershell
npm.cmd install
```

Copy backend env and fill in Firebase credentials:

```powershell
Copy-Item apps/backend/.env.example apps/backend/.env
```

Start both apps:

```powershell
npm.cmd run dev           # frontend + backend together
npm.cmd run dev:frontend  # Vite on http://localhost:5173
npm.cmd run dev:backend   # Express on http://localhost:4000
```

## Scripts

| Command | Description |
| --- | --- |
| `npm.cmd run dev` | Start frontend + backend |
| `npm.cmd run build` | Build both apps |
| `npm.cmd run typecheck` | TypeScript checks |

## Features

- Problem feed with community upvoting
- Ideas attached to problems, with best-idea selection
- Builder profiles and project claiming
- Build-in-public project updates
- Waitlists for projects
- Activity feed and following system
- Leaderboard of top validated problems
