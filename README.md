# BuildFrom

> Demand first. Build together.

The platform where validated problems meet builders ready to ship. Post problems, let the community vote, attach ideas, claim the best ones, and build in public — with waitlists, pay-intents, and follower analytics proving demand before you write a line of code.

## Stack

- **Frontend** — React 19 · TypeScript · Vite · Apollo Client · React Router v6
- **Backend** — Express · GraphQL (`graphql-http`) · `tsx watch`
- **Auth & Data** — Firebase Web SDK + `firebase-admin` + Firestore
- **Design** — Light theme, white pages with a WebGL silk ribbon, votes and scores drawn from live data. Mona Sans. See [DESIGN.md](DESIGN.md).

## Project structure

```text
apps/
  backend/    Express + GraphQL API + Firebase Admin + per-domain resolvers
  frontend/   React SPA — pages, components and design system
```

See [CLAUDE.md](CLAUDE.md) for the architecture deep-dive.

## Getting started

```powershell
npm.cmd install
```

Copy backend env and fill in Firebase credentials:

```powershell
Copy-Item apps/backend/.env.example apps/backend/.env
```

Without Firebase credentials the backend still runs and serves in-memory seed data, so the frontend works against it for local UI work.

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
| `npm.cmd run dev:frontend` | Frontend only |
| `npm.cmd run dev:backend` | Backend only |
| `npm.cmd run build` | Build both apps |
| `npm.cmd run typecheck` | TypeScript checks on both apps |

## Features

### Problems
- Homepage search that shows who already has a problem while you type it
- Problem feed with voting, sorting, and category and tag filters kept in the address
- Save problems, share them, and pick topics to see first
- Similar problems suggested while posting, to avoid duplicates
- Threaded comments with replies
- Problem detail page with ideas section + best-idea selection

### Ideas
- Attach ideas to a problem
- Vote on ideas, problem owner marks the best one
- Ideas can be claimed → turn into a project

### Projects
- Builder profiles + builder directory
- Build-in-public project updates with milestones
- Project timeline + status badges (idea / building / launched)
- Project analytics: follower growth, waitlist signups, pay-intents, waitlist CSV export

### Validation signals
- Waitlists (sign up for a project's launch)
- Pay-intents (signal willingness to pay)
- Validation score breakdown

### Social
- Follow projects, builders
- Activity feed showing updates from things you follow
- Notifications on join requests, comments, idea votes (backend events)

### Pages
- Landing, Feed, Saved problems, Discover, Problem detail, Project detail, Builders directory, Builder profile, Profile, Login, Post a problem
- My Projects / My Waitlists / My Join Requests / My Following / Builder Profile editor / Project Analytics
- About, Contact (with feedback form), 7 legal pages (Privacy, Terms, Content Guidelines, Cookies, Copyright, Data Rights, Acceptable Use)

## Roadmap

See [PLAN.md](PLAN.md) for the current backlog and prioritization.

## Conventions

- Types are duplicated between backend `graphql/types.ts` and frontend (inline in pages/components). When a shape changes, update both sides.
- Apollo documents live in `apps/frontend/src/graphql/queries.ts` and `mutations.ts` — never inline.
- New UI must follow the spec in [DESIGN.md](DESIGN.md). Tokens are in `apps/frontend/src/styles/design-tokens.css`.
