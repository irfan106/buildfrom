# BuildFrom — Roadmap

Living document. Tracks pending work and prioritization. Items marked `[ ]` are open; `[x]` are done.

Last updated: 2026-05-31

---

## Track 1 — Critical gaps (highest user-visible payoff)

### 1.1 — 404 / NotFound page ✅

- [x] `pages/NotFoundPage.tsx` — SVG badge, h1 "Off the map.", suggestion chips
- [x] Route `*` in `App.tsx`

### 1.2 — Search ✅

- [x] Backend: `searchAll(query, limit)` — in-memory filter over up to 300 docs per collection
- [x] Frontend: search form in Navbar; `SearchResultsPage.tsx` with All/Problems/Projects/Builders tabs

### 1.3 — Notifications ✅

- [x] Backend: `notifications` Firestore collection; `myNotifications`, `myUnreadCount`, `markNotificationRead`, `markAllNotificationsRead` resolvers
- [x] Frontend: bell icon + unread badge in Navbar (polls every 60s); `NotificationsPage.tsx` (`/me/notifications`)

### 1.4 — Settings page ✅

- [x] `pages/SettingsPage.tsx` (`/me/settings`) — Account (display name), Notifications (per-event toggles), Privacy (profile visibility), Danger zone (delete account modal)
- [x] Backend: `NotificationPrefs` type, `updateNotificationPrefs`, `updatePrivacySettings`, `deleteMyAccount` mutations
- [x] Route in `App.tsx` behind `ProtectedRoute`
- [x] Link from Navbar user dropdown + Footer Account column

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

- ✅ Backend: `support` collection. `submitContactMessage(input: ContactInput!)` mutation. Validate, store, fire-and-forget email to `hello@buildfrom.io`.
- ✅ Frontend: replace `setTimeout` stub in `ContactPage.tsx` with real Apollo mutation.

### 3.2 — Site feedback form

- ✅ Backend: `feedback` collection with `{ userId?, type, title, message, createdAt }`. `submitFeedback(input: FeedbackInput!)` mutation.
- ✅ Resolver attaches `userId` from auth context when present.
- [ ] Admin view (gated, separate session) — deferred.
- ✅ Frontend: replace stub in `ContactPage.tsx`.

### 3.3 — Email transport

- ✅ Chose Resend.
- ✅ `lib/email.ts` in backend — `sendEmail({ to, subject, html, text })`. Env var: `RESEND_API_KEY`.
- ✅ Templates: contact-received, feedback-received (fire-and-forget in resolvers).
- [ ] Templates: welcome, weekly-digest, notification-summary — deferred (need cron/auth trigger).

---

## Track 4 — Feature ideas (medium term)

### 4.1 — Onboarding ✅

First-time user walkthrough after signup.

- [x] Multi-step modal or dedicated `/welcome` route
- [x] Step 1: pick interests (tags) — saves to `interests: string[]` on user record
- [x] Step 2: preview problems from selected tag
- [x] Step 3: "post your first problem" or "browse the feed"
- [x] Store `onboarded: true` on user record so it only fires once
- [x] LoginPage redirects new signups (email + Google) to `/welcome`
- [x] WelcomePage skips to `/feed` if already onboarded

### 4.2 — Tags / categories

- ✅ `tags: string[]` on `ProblemRecord` and `ProjectRecord` (projects inherit tags from problem on `claimIdea`; editable via `updateProject`)
- ✅ Tag picker on PostPage (chip-based, 27 suggestions, Enter/comma to add, max 8)
- ✅ Tag pills on `ProblemCard` and `ProjectCard` (first 3, each links to `/t/:tag`)
- ✅ Feed filter chips at top of FeedPage (10 popular tags + All)
- ✅ `/t/:tag` route — tag landing page with paginated problem list + problem count
- [ ] Tag follower count — deferred (requires tag-follow system, separate feature)

### 4.3 — Trending ranking ✅

- [x] Backend: HN-style score `(validations + comments×0.5 + ideas×2) / (ageHours+2)^1.8`, computed in-memory over last 90 days
- [x] Resolver: `trendingProblems(limit)` + improved `sort: TRENDING` in `listProblems`
- [x] Frontend: LandingPage horizontal scroll uses real trending data; FeedPage TRENDING tab uses proper scoring

### 4.4 — Mentions ✅

- [x] `MentionTextarea` component — @ triggers autocomplete dropdown via `searchUsers` query
- [x] `MentionText` component — renders `@CompactName` as profile links using `mentions[]` from API
- [x] Backend: `searchUsers(query, limit)` query; `mentionedUserIds` stored on CommentRecord
- [x] `MENTION` notification fired for each mentioned user (fire-and-forget)
- [x] `mentions: [User!]!` field on Comment GQL type
- [x] Wired into `CommentThread` (both display and reply form) and `ProblemDetailPage` comment form

### 4.5 — Reactions

- ~~Removed — decided not to ship~~

### 4.6 — Featured / curated content ✅

- [x] `featured: true` flag on problems (set manually in Firestore)
- [x] Landing page "Editor's Pick" dark band with 3-column card grid
- [x] FeedPage featured banner pinned above feed controls

### 4.7 — Weekly digest ✅

- [x] Backend: `lib/digest.ts` — top 5 trending + per-user followed-project updates; branded HTML email via Resend
- [x] Backend: `lib/cron.ts` — recursive setTimeout scheduler, fires every Monday 9am UTC
- [x] Settings toggle in `SettingsPage` → Notifications ("Weekly digest email")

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
