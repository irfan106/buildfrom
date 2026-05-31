# BuildFrom — Roadmap

Living document. Tracks pending work and prioritization. Items marked `[ ]` are open; `[x]` are done.

Last updated: 2026-05-31

---

## Track 1 — Critical gaps (highest user-visible payoff)

### 1.1 — 404 / NotFound page

- [ ] Create `pages/NotFoundPage.tsx` matching the editorial style (Navbar, centered illustration block, h1 "Off the map", short copy, "Back to feed" CTA)
- [ ] Add `<Route path="*" element={<NotFoundPage />} />` as the last route in `App.tsx`
- [ ] Style with `NotFoundPage.css`

### 1.2 — Search

Add server-side search across problems, projects, and builders.

- [ ] Backend: `searchAll(query: String!, limit: Int)` resolver returning `{ problems, projects, builders }`. For Firestore: keyword tokenization on document write into a `searchTokens: string[]` field; queries use `array-contains-any` over lowercased tokens.
- [ ] Frontend: add a search input to `Navbar.tsx` (between brand and nav rail, hidden under 920px). On submit → `/search?q=…`.
- [ ] New `pages/SearchResultsPage.tsx` — tabs (All / Problems / Projects / Builders), each tab renders the matching cards.
- [ ] Empty state when no results.

### 1.3 — Notifications

Backend already records events. Surface them.

- [ ] Backend: `notifications` collection with `{ userId, type, payload, readAt, createdAt }`. Trigger writes from existing mutations (commentCreated, joinRequestCreated, ideaVoted, projectFollowed, waitlistJoined, payIntentCreated).
- [ ] Resolvers: `myNotifications(limit, after)`, `markNotificationRead(id)`, `markAllNotificationsRead`.
- [ ] Frontend: bell icon in Navbar with unread count badge. Dropdown panel showing the last 10 notifications grouped by day.
- [ ] `pages/NotificationsPage.tsx` (`/me/notifications`) for the full list.
- [ ] Toast on real-time arrival (poll every 60s while tab is active, or use Firestore `onSnapshot`).

### 1.4 — Settings page

- [ ] `pages/SettingsPage.tsx` (`/me/settings`) with sections:
  - Account (email, change password)
  - Display (theme — locked to light; locale)
  - Notification preferences (per-event toggle: comments, join requests, idea votes, follower milestones)
  - Privacy (profile visibility, mute list)
  - Account deletion (confirm dialog → call backend `deleteMyAccount` mutation)
- [ ] Route in `App.tsx` behind `ProtectedRoute`
- [ ] Link from Navbar user dropdown + Footer Account column

---

## Track 2 — Polish & a11y

### 2.1 — Empty states

Audit every list page; add an `<EmptyState>` with icon + headline + CTA when the list is empty.

- [ ] `MyJoinRequestsPage` — "No requests yet" + "Browse projects"
- [ ] `MyProjectsDashboardPage` — "No projects yet" + "Claim an idea" / "Post a problem"
- [ ] `MyWaitlistsPage` — "Not on any waitlists" + "Discover projects"
- [ ] `MyFollowingPage` — "Not following anyone" + "Find builders"
- [ ] `ActivityFeedPage` — "Quiet day" + "Follow more projects"
- [ ] `BuildersDirectoryPage` — when filtered to zero matches
- [ ] `FeedPage` — when filtered to zero matches
- [ ] `DiscoverPage` — when filtered to zero matches
- [ ] `ProblemDetailPage` ideas section — "No ideas yet" + "Post the first one"

### 2.2 — Loading skeletons

Replace generic spinners with shimmer skeletons that mirror the eventual card layout.

- [ ] `ProblemCard` skeleton
- [ ] `ProjectCard` skeleton
- [ ] `BuilderProfileCard` skeleton
- [ ] `IdeaCard` skeleton
- [ ] `ActivityFeedItem` skeleton
- [ ] Wire into FeedPage, DiscoverPage, BuildersDirectoryPage, ProfilePage, ProblemDetailPage, ProjectPage

### 2.3 — Toast notifications wiring

`ToastContext` exists; mutations don't use it consistently.

- [ ] Post a problem → toast success + redirect
- [ ] Vote a problem / idea → silent (optimistic) but error → toast error
- [ ] Mark best idea → toast success
- [ ] Join waitlist → toast success
- [ ] Submit pay-intent → toast success
- [ ] Follow project → silent + error toast
- [ ] Project update posted → toast success
- [ ] Submit contact form → toast success
- [ ] Submit site feedback → toast success
- [ ] Profile updated → toast success
- [ ] Sign out → toast neutral "Signed out"

### 2.4 — Mobile audit

Walk every page at 375px.

- [ ] Navbar — collapse to hamburger menu under 920px (currently nav rail hides but no menu)
- [ ] Hero (Landing) — already responsive, verify
- [ ] Footer — verify columns collapse cleanly
- [ ] FeedPage / DiscoverPage grid → single column
- [ ] ProblemDetailPage — side-rail collapses below
- [ ] ProjectPage — analytics widgets stack
- [ ] Forms — all inputs full width, dropdowns native
- [ ] ContactPage split — already collapses, verify with navbar overlay

### 2.5 — Accessibility

- [ ] Focus styles audit (all interactive elements need a visible `:focus-visible` ring)
- [ ] Color contrast audit on dark zones (cream text on sage)
- [ ] `aria-label` on icon-only buttons
- [ ] Skip-to-content link in Navbar
- [ ] Keyboard navigation on dropdowns and tabs

---

## Track 3 — Backend wiring (stubs to make real)

### 3.1 — Contact form

- [ ] Backend: `support` collection. `submitContactMessage(input: ContactInput!)` mutation. Validate, store, fire-and-forget email to `hello@buildfrom.io`.
- [ ] Frontend: replace `setTimeout` stub in `ContactPage.tsx` with real Apollo mutation.

### 3.2 — Site feedback form

- [ ] Backend: `feedback` collection with `{ userId?, type, title, message, createdAt }`. `submitFeedback(input: FeedbackInput!)` mutation.
- [ ] Resolver attaches `userId` from auth context when present.
- [ ] Admin view (gated, separate session) — not yet.
- [ ] Frontend: replace stub in `ContactPage.tsx`.

### 3.3 — Email transport

Pick a provider and wire it once for all of: contact, feedback, notification digests, welcome email.

- [ ] Decide: Resend (recommended — small, simple) vs SendGrid vs Postmark
- [ ] `lib/email.ts` in backend — `sendEmail({ to, subject, html, text })`
- [ ] Templates: welcome, contact-received, feedback-received, weekly-digest, notification-summary
- [ ] Env var: `RESEND_API_KEY` (or chosen)

---

## Track 4 — Feature ideas (medium term)

### 4.1 — Onboarding

First-time user walkthrough after signup.

- [ ] Multi-step modal or dedicated `/welcome` route
- [ ] Step 1: pick interests (tags) — drives feed personalization
- [ ] Step 2: follow N recommended builders
- [ ] Step 3: "post your first problem" or "browse the feed"
- [ ] Store `onboarded: true` on user record so it only fires once

### 4.2 — Tags / categories

- [ ] Add `tags: string[]` to `ProblemRecord` and `ProjectRecord`
- [ ] Tag picker on PostPage (typeahead + suggestions)
- [ ] Display tag pills on `ProblemCard` / `ProjectCard`
- [ ] Feed filter chips at the top
- [ ] `/t/:tag` route — tag landing page listing all problems with that tag
- [ ] Tag stats (problem count, follower count)

### 4.3 — Trending ranking

- [ ] Backend: compute `trendingScore` per problem on a schedule (Cloud Function or cron) — formula combines upvote velocity, age decay, idea count, comment count
- [ ] Resolver: `trendingProblems(limit)` sorted by `trendingScore`
- [ ] Frontend: "Trending" tab on FeedPage / dedicated section on Landing

### 4.4 — Mentions

- [ ] Parse `@username` in comments / project updates
- [ ] Render as link to profile
- [ ] Trigger notification for mentioned user
- [ ] Autocomplete dropdown in comment / update forms

### 4.5 — Reactions

- [ ] Replace single upvote on comments with 4-emoji bar: 👍 🔥 💡 ❤
- [ ] Backend: `commentReactions` sub-collection
- [ ] Frontend: hover-revealed reaction picker

### 4.6 — Featured / curated content

- [ ] Admin-only `featured: true` flag on problems / projects
- [ ] Landing page "Editor's pick" band
- [ ] FeedPage banner for the current featured

### 4.7 — Weekly digest

- [ ] Opt-in email summarizing: top trending problems, updates from projects you follow, new comments on your posts
- [ ] Backend: scheduled job (Cloud Functions cron or render cron)
- [ ] Settings toggle in `SettingsPage`

---

## Track 5 — Trust & safety

### 5.1 — Report content

- [ ] `reports` collection: `{ reporterId, targetType, targetId, reason, notes, status, createdAt }`
- [ ] Report button on every problem, idea, comment, project, builder profile
- [ ] Modal with reason dropdown (per Acceptable Use Policy categories) + optional notes
- [ ] Backend mutation `reportContent(input: ReportInput!)`
- [ ] Admin queue (`/admin/reports`) — gated, deferred

### 5.2 — Email verification

Firebase has this built-in but it's not surfaced.

- [ ] Banner at top of every page when `currentUser.emailVerified === false` — "Verify your email" + "Resend"
- [ ] Resend triggers `sendEmailVerification(currentUser)` from Firebase Auth
- [ ] Some actions (posting a problem, claiming an idea) require verified email — show modal explaining if not

### 5.3 — Account deletion

Promised in `DataRightsPage`; needs implementation.

- [ ] Backend mutation `deleteMyAccount` — cascade delete: user doc, all their problems (or anonymize), comments (anonymize), ideas (anonymize), projects (transfer? archive?), waitlist entries, pay-intents
- [ ] Settings page → "Delete account" → modal with type-to-confirm
- [ ] Sign user out + redirect to landing

### 5.4 — Basic moderation

- [ ] Word-list filter on problem/idea/comment submit (returns validation error)
- [ ] Rate limit per user on posts (e.g. max 3 problems/day)

---

## Track 6 — Performance & code health

- [ ] Route code-splitting — `const Page = React.lazy(() => import("./pages/Page"))`. Suspense boundary at App level.
- [ ] Apollo cache policies audit — `typePolicies` for problem/project lists (`merge`, `keyArgs`)
- [ ] Bundle audit via `vite-bundle-visualizer`. Likely heavy: `firebase`, `@apollo/client`. Tree-shake Firebase modular imports.
- [ ] Extract shared types to `packages/types` workspace — eliminates the duplication CLAUDE.md notes.
- [ ] Image upload pipeline — Firebase Storage + resize Cloud Function. Replace URL-only fields with image uploader on Avatar, problem image, project gallery.
- [ ] Lazy load images below the fold (`loading="lazy"`).

---

## Suggested next session

Pick **one** track to start. Ranked by user-visible payoff per hour:

1. **Track 1** (404 + Search + Notifications + Settings) — 1-2 sessions. Biggest "feels like a real product" win.
2. **Track 2.1 + 2.2 + 2.3** (empty states + skeletons + toasts) — 1 session. Biggest polish lift.
3. **Track 3** (contact + feedback backend + email) — half session. Closes the loops we just built.
4. **Track 4.2** (tags) — 1 session. Unlocks 4.3 (trending) and 4.7 (digest).

---

## Done log

Recently completed (May 2026):

- ✅ Ideas system end-to-end (post, vote, mark-best, claim)
- ✅ Comment replies (Phase 2b)
- ✅ Navbar redesign — cream pill masthead with dividers
- ✅ Footer redesign — auth-aware Account column, Legal & Policies row
- ✅ Hero header — editorial two-tone split with stats + entrance animation
- ✅ Buttons → pill-shaped
- ✅ Leaderboard card redesign
- ✅ Glassmorphism theme overhaul → sage green editorial
- ✅ Landing page polish (stats row, mask fix, scroll fixes)
- ✅ 7 legal pages (Privacy, Terms, Content Guidelines, Cookies, Copyright, Data Rights, Acceptable Use) + shared `LegalPage.css`
- ✅ About page closing card (team note + CTA merged)
- ✅ Contact page redesign — split layout matching login, with tabs for contact + feedback form
- ✅ Feedback form — type chips (feature / bug / UI / conflict / perf / other)
- ✅ Contact added to Navbar
- ✅ `ScrollToTop` on route change
