# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from the repo root. Use `npm.cmd` on Windows.

```powershell
npm.cmd install          # install all workspace deps
npm.cmd run dev          # start frontend + backend together
npm.cmd run dev:frontend # Vite on http://localhost:5173
npm.cmd run dev:backend  # Express on http://localhost:4000
npm.cmd run build        # compile both apps
npm.cmd run typecheck    # tsc --noEmit for both apps
```

Backend uses `tsx watch` (no build step needed for dev). Frontend uses Vite.

## Environment

Backend reads from `apps/backend/.env`. Required for Firebase; server falls back to in-memory seed data if credentials are absent.

```
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
PORT=4000
CLIENT_URL=http://localhost:5173
```

## Architecture

Monorepo with two apps under `apps/`. No shared package — types are duplicated between apps for now.

**Backend** (`apps/backend/src/`):
- `index.ts` → `server.ts`: entry point calls `startServer()`
- `server.ts`: Express app, CORS, `/health` REST endpoint, `/graphql` via `graphql-http`
- `graphql/schema.ts`: SDL schema + resolver root (`buildSchema` pattern, not codegen). All Firestore logic lives here. Falls back to in-memory `seedProblems[]` when `firebase.db` is null.
- `graphql/types.ts`: shared TypeScript record types (`ProblemRecord`, `UserRecord`, `CommentRecord`, `ValidationRecord`)
- `lib/firebase.ts`: initializes `firebase-admin` only when all three env vars are present. Exports `{ app, db, auth, configured }`.
- `middleware/auth.ts`: `getAuthContext(req)` — verifies Firebase ID token from `Authorization: Bearer` header, returns `{ userId, email } | null`. Auth context is passed into every GraphQL resolver via `context`.
- `config/env.ts`: single source for all env vars; `FIREBASE_PRIVATE_KEY` `\\n` → `\n` replacement happens here.

**Frontend** (`apps/frontend/src/`):
- Single-page React 19 app. Currently one component (`App.tsx`) with static mock data.
- No routing library yet. No state management. No GraphQL client yet.
- Styles in `styles.css` — global CSS variables, no CSS-in-JS.

## Design System

**Always read `DESIGN.md` before building any UI component.** The full design spec is there.

Key rules:
- Light theme only. No dark mode.
- Colors: primary blue `#2b7fff`, page bg `#efefef`, cards white `#ffffff`.
- Font: Inter only (400/500/600/700/800).
- No `backdrop-filter`, no glassmorphism, no orange, no shadows with opacity above `0.12`.
- No inline styles — always use a CSS class.
- Breakpoint: `920px`. Page max-width: `min(1160px, calc(100% - 2rem))`.
- Product name: **BuildFrom**.
