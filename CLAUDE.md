# CLAUDE.md

Guidance for Claude Code (claude.ai/code) when working in this repo.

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

Backend uses `tsx watch` (no build step in dev). Frontend uses Vite.

## Environment

Backend reads from `apps/backend/.env`. Firebase credentials are required for real data; the server falls back to in-memory `seedProblems[]` when credentials are absent.

```text
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
PORT=4000
CLIENT_URL=http://localhost:5173
```

`FIREBASE_PRIVATE_KEY` may contain literal `\n` — `config/env.ts` does the `\\n` → `\n` replacement.

## Architecture

Monorepo, two apps under `apps/`. No shared package — types are duplicated between frontend and backend.

### Backend (`apps/backend/src/`)

- `index.ts` → `server.ts` — entry calls `startServer()`
- `server.ts` — Express app, CORS, `/health` REST endpoint, `/graphql` mounted via `graphql-http`
- `graphql/schema.ts` — SDL schema (`buildSchema` pattern, not codegen)
- `graphql/root.ts` — root resolver that composes all the per-domain resolvers
- `graphql/types.ts` — shared `*Record` types (`ProblemRecord`, `UserRecord`, `CommentRecord`, `IdeaRecord`, `ProjectRecord`, etc.)
- `graphql/resolvers/` — one file per domain:
  - `problems.ts`, `users.ts`, `comments.ts`, `ideas.ts`
  - `projects.ts`, `projectFollowers.ts`, `projectUpdates.ts`
  - `joinRequests.ts`, `waitlist.ts`, `payIntents.ts`
  - `builders.ts`, `activityFeed.ts`, `analytics.ts`
  - `stats.ts` (live platform counts), `savedProblems.ts`, `search.ts`
- `graphql/http.ts` — schema, root, validation rules and context shared by Express and the Netlify function.
- `lib/privacy.ts` — who may open a profile (`profileVisibility`). Every query that returns a person or a builder goes through it or through `getUserById`, which hides details of non-public people.
- `lib/limits.ts` — `clampLimit`, `clampOffset`, `checkText` and the query size rule. Clamp every new `limit` argument in `root.ts`.
- `lib/messageQuota.ts` — daily limit for the contact and feedback forms, by account or by a hashed address.
- `lib/background.ts` — wrap work nobody waits for (notifications, emails, scores) in `inBackground`. On Netlify, a plain un-awaited promise is cut off.
- `scripts/seed.ts` — writes the sample data in `sampleProblems.ts` and `sampleProjects.ts` to Firestore.
- `lib/tags.ts` — stored tags come in several spellings (`#SaaS`, `saas`). Always go through `normalizeTags`.
- `lib/firebase.ts` — initializes `firebase-admin` only when all three env vars are present. Exports `{ app, db, auth, configured }`. Resolvers check `db` and branch to seed data when null.
- `middleware/auth.ts` — `getAuthContext(header)` verifies the Firebase ID token in the `Authorization: Bearer …` header and returns `{ userId, email } | null`. Threaded into every resolver via the GraphQL `context`.
- `config/env.ts` — single source for env vars.

GraphQL pattern: every resolver receives `viewerId` (from the auth context) so query results can include viewer-specific fields (e.g. `hasVoted`, `isFollowing`). Resolvers compose author thunks where useful — see `comments.ts` and `ideas.ts` for the canonical pattern.

### Frontend (`apps/frontend/src/`)

React 19 SPA. Apollo Client + Firebase auth. React Router v7.

- `main.tsx` — wraps `<App />` in `BrowserRouter` → `ApolloProvider` → `AuthProvider` → `ToastProvider`. Imports the four global CSS files.
- `App.tsx` — single `<Routes>` block, `<ScrollToTop />`, `ErrorBoundary`. Pages load on demand with `React.lazy`. It renders the only `<main>`, so pages use `div`.
- `pages/` — 33 pages. Each typically owns a sibling `<PageName>.css`.
- `components/` — notable: `Button`, `Avatar`, `Modal` (native dialog), `Select` (dropdown, used in place of native `<select>`), `ProblemActions` (vote, save, share), `ProblemDemandRow`, `ProjectDemandRow` and `BuilderCard` (the three main lists), `EmptyState`, `Suggestions` (real problems or projects under an empty personal page), `AccountNav` (links the personal pages), `Choices` (pick one or many in a form), `Navbar`, `Footer`, `ProtectedRoute`, `Silk` (page ribbon), `SilkMeter` (demand visuals), `Threads`, `ScoreRows` and `DailyBars` (waitlist, score parts and daily counts on project pages), `ProblemExplorer` and `ProjectShowcase` (homepage), `PolicyPage` (all seven policy pages, listed in `lib/policies.ts`).
- `hooks/` — `usePageTitle`, `useSavedProblems`, `useCountUp`.
- `lib/format.ts` — dates, plurals, category names and colors. `lib/csv.ts` — CSV export. `lib/silk.ts` — WebGL ribbon.
- `context/AuthContext.tsx` — wraps Firebase auth, exposes `{ currentUser, signIn, signUp, signInWithGoogle, signOut }`.
- `context/ToastContext.tsx` — toast notifications.
- `graphql/queries.ts` + `graphql/mutations.ts` — every Apollo document.
- `lib/apolloClient.ts` — Apollo Client. Attaches the Firebase ID token via auth link.
- `lib/firebaseClient.ts` — initializes Firebase Web SDK.
- `styles/` — `design-tokens.css`, `base.css`, `page-primitives.css`, `components.css`, and `detail-page.css` for problem, project and profile pages.

Routing notes:
- `<ProtectedRoute>` guards routes that require an authed user. Redirects to `/login?next=<path>`.
- `<ScrollToTop>` lives inside `<BrowserRouter>` and resets scroll on every route change.

### Auth flow

1. Client signs in via Firebase Web SDK → gets ID token.
2. Apollo's auth link attaches the token to every GraphQL request.
3. Backend `getAuthContext` verifies token → produces `{ userId, email }`.
4. Resolvers receive `viewerId` via context for viewer-aware fields.

## Deployment

One Netlify site (`buildfrom`). `netlify.toml` builds the frontend; `netlify/functions/graphql.mts` serves the backend at `/graphql` on the same address, so there is no CORS in production. Firebase values are set in the Netlify site settings, never in the repo. Functions there cannot `require()` an ES module, which is why `package.json` overrides `jwks-rsa` to version 3. Local Node allows it, so test new backend packages with `node --no-experimental-require-module`. The weekly email (`lib/cron.ts`) only runs with the local Express server.

## Design System

**Read [`DESIGN.md`](DESIGN.md) before building any UI component.** The full spec is there. Tokens are in [`apps/frontend/src/styles/design-tokens.css`](apps/frontend/src/styles/design-tokens.css) (source of truth).

Key rules (summary):

- **Theme**: light only. White pages, navy ink, navy buttons that turn blue on hover, a silk ribbon behind every page.
- **Blue (`--brand`, `--demand`) means links, selected states, votes and scores.** The silk gradient is for the ribbon, demand bars and logo only.
- **Font**: Mona Sans for everything, set wide (`--wide`) for headlines and big numbers. Sentence case, no all caps.
- **Shape**: controls are pills (`--radius-pill`), panels have soft corners.
- **Working lists are one panel with divided rows.** Few facts per row.
- **Numbers are drawn from real data** (`SilkMeter`, `ScoreArc`, `PeopleDots`). Never made up.
- **People are circles, projects are rounded squares** (`Avatar`). Categories get a dot via `hueClass()`.
- **No inline `style={{ ... }}`**, no hex values in component CSS, no emoji, gradient text, glass or dark sections.
- **Breakpoints**: 920px (tablet to mobile), 640px (phone).
- **Navbar**: fixed, full width, `--nav-h: 72px`.
- **Product name**: **BuildFrom**.

## Conventions

- Types are duplicated between backend (`graphql/types.ts`) and frontend (inline in pages/components). When a shape changes, update both sides.
- Resolvers operate on `*Record` types (raw Firestore shape) and convert to GraphQL types via `docTo*` helpers. New fields default safely for legacy docs. Reuse `docToProblem`/`toProblemGQL` and `docToProject`/`toProjectGQL` instead of mapping documents by hand.
- A project's stored `validationScore` goes stale; the API works it out from live counts.
- All Apollo documents live in `graphql/queries.ts` / `graphql/mutations.ts` — no inline `gql` in components.
- New pages include Navbar + Footer, except `LoginPage`, and call `usePageTitle`.
- New pages get a route in `App.tsx` and (where relevant) a link added to `Navbar.tsx` `navLinks` and/or `Footer.tsx`.
- Use `useToast()` for mutation feedback. Toast variants: `success`, `error`, `info`.
