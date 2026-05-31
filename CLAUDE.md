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
- `lib/firebase.ts` — initializes `firebase-admin` only when all three env vars are present. Exports `{ app, db, auth, configured }`. Resolvers check `db` and branch to seed data when null.
- `middleware/auth.ts` — `getAuthContext(req)` verifies the Firebase ID token from `Authorization: Bearer …` and returns `{ userId, email } | null`. Threaded into every resolver via the GraphQL `context`.
- `config/env.ts` — single source for env vars.

GraphQL pattern: every resolver receives `viewerId` (from the auth context) so query results can include viewer-specific fields (e.g. `hasVoted`, `isFollowing`). Resolvers compose author thunks where useful — see `comments.ts` and `ideas.ts` for the canonical pattern.

### Frontend (`apps/frontend/src/`)

React 19 SPA. Apollo Client + Firebase auth. React Router v6.

- `main.tsx` — wraps `<App />` in `BrowserRouter` → `ApolloProvider` → `AuthProvider` → `ToastProvider`. Imports the four global CSS files.
- `App.tsx` — single `<Routes>` block + `<ScrollToTop />`.
- `pages/` — 27 pages. Each typically owns a sibling `<PageName>.css`.
- `components/` — 40+ components. Notable: `Button.tsx` (polymorphic, pill-shaped), `Navbar.tsx` (cream pill masthead), `Footer.tsx` (auth-aware), `ScrollToTop.tsx`, `ProtectedRoute.tsx`, plus all the cards / badges / forms.
- `context/AuthContext.tsx` — wraps Firebase auth, exposes `{ currentUser, signIn, signUp, signInWithGoogle, signOut }`.
- `context/ToastContext.tsx` — toast notifications.
- `graphql/queries.ts` + `graphql/mutations.ts` — every Apollo document.
- `lib/apolloClient.ts` — Apollo Client. Attaches the Firebase ID token via auth link.
- `lib/firebaseClient.ts` — initializes Firebase Web SDK.
- `styles/` — four global CSS files (see Design System below).

Routing notes:
- `<ProtectedRoute>` guards routes that require an authed user. Redirects to `/login?next=<path>`.
- `<ScrollToTop>` lives inside `<BrowserRouter>` and resets scroll on every route change.

### Auth flow

1. Client signs in via Firebase Web SDK → gets ID token.
2. Apollo's auth link attaches the token to every GraphQL request.
3. Backend `getAuthContext` verifies token → produces `{ userId, email }`.
4. Resolvers receive `viewerId` via context for viewer-aware fields.

## Design System

**Read [`DESIGN.md`](DESIGN.md) before building any UI component.** The full spec is there. Tokens are in [`apps/frontend/src/styles/design-tokens.css`](apps/frontend/src/styles/design-tokens.css) (source of truth).

Key rules (summary):

- **Theme**: sage green + warm gold, two-zone (dark + light). Dark zones for navbar mast, hero bands, footer, brand panels, CTA cards.
- **Colors**: emerald `#6b8f71`, dark `#2c3a2c`, cream `#fefae0`, warm gold `#d4a373`. Page bg `#fffef6`. Cards `#ffffff`.
- **Fonts**: Lora (display serif) for headings + Inter (body) for everything else. No other fonts.
- **Buttons are pill-shaped** (`border-radius: 999px`) at every size.
- **Glassmorphism is allowed** only via the four `--glass-*` tokens (`--glass-dark`, `--glass-dark-border`, `--glass-light`, `--glass-light-border`). `backdrop-filter` only on those surfaces.
- **No inline `style={{ ... }}`** — always a CSS class.
- **No hardcoded hex values** in component CSS — use tokens. Exception: SVG fills inline in JSX for logo badges.
- **No emoji in primary UI chrome** (navbar, buttons, h1/h2). SVG only.
- **Breakpoints**: 920px (tablet → mobile), 640px (phone).
- **Layout**: page shell width `min(var(--max-w), calc(100% - 2rem))`. `--max-w: 1120px`.
- **Navbar**: `position: fixed`, floats at `top: 1.6rem`. `--nav-h: 92px` for the offset.
- **Product name**: **BuildFrom**.

## Conventions

- Types are duplicated between backend (`graphql/types.ts`) and frontend (inline in pages/components). When a shape changes, update both sides.
- Resolvers operate on `*Record` types (raw Firestore shape) and convert to GraphQL types via `docTo*` helpers. New fields default safely for legacy docs.
- All Apollo documents live in `graphql/queries.ts` / `graphql/mutations.ts` — no inline `gql` in components.
- New pages always include Navbar + Footer unless they're a full-bleed split layout (LoginPage style — ContactPage now follows the same pattern but with the Navbar overlaying the brand panel).
- New pages get a route in `App.tsx` and (where relevant) a link added to `Navbar.tsx` `navLinks` and/or `Footer.tsx`.
- Use `useToast()` for mutation feedback. Toast variants: `success`, `error`, `info`.
