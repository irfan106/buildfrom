import "dotenv/config";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  console.error("Missing Firebase credentials in .env");
  process.exit(1);
}

const app =
  getApps()[0] ??
  initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });

const db = getFirestore(app, "default");

// ─── helpers ────────────────────────────────────────────────────────────────

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

async function set(col: string, id: string, data: Record<string, unknown>) {
  await db.collection(col).doc(id).set(data);
}

// ─── users ───────────────────────────────────────────────────────────────────

const USERS = [
  {
    id: "user-alex",
    displayName: "Alex Chen",
    email: "alex@buildtest.dev",
    bio: "Fullstack dev. Obsessed with developer tooling and making CI/CD less painful.",
    createdAt: daysAgo(45),
  },
  {
    id: "user-sarah",
    displayName: "Sarah Martinez",
    email: "sarah@buildtest.dev",
    bio: "Product designer turned indie hacker. I build things people actually enjoy using.",
    createdAt: daysAgo(38),
  },
  {
    id: "user-marcus",
    displayName: "Marcus Johnson",
    email: "marcus@buildtest.dev",
    bio: "Serial SaaS founder. On my 4th startup. This time I validate before I build.",
    createdAt: daysAgo(32),
  },
];

// ─── problems ────────────────────────────────────────────────────────────────

const PROBLEMS = [
  // Alex's problems
  {
    id: "prob-001",
    userId: "user-alex",
    title: "Local dev environments still take days to set up for new engineers",
    description:
      "Every time a new engineer joins, they spend 1-3 days wrestling with Docker versions, env vars, conflicting Node versions, and undocumented tribal knowledge. README files are always out of date. There should be a zero-config way to clone a repo and be productive within minutes.",
    category: "dev-tools",
    tags: ["#dev-tools", "#onboarding", "#devex"],
    validationCount: 247,
    notRelevantCount: 12,
    commentCount: 3,
    ideaCount: 2,
    bestIdeaId: "idea-001",
    createdAt: daysAgo(18),
  },
  {
    id: "prob-002",
    userId: "user-alex",
    title: "No good way to diff API responses between environments",
    description:
      "When debugging production issues that don't reproduce in staging, you need to compare API responses. Every team builds a custom script for this. There's no standard tool that understands JSON diffs semantically — ignoring timestamps, reordering arrays, etc.",
    category: "dev-tools",
    tags: ["#dev-tools", "#api-management", "#debugging"],
    validationCount: 183,
    notRelevantCount: 8,
    commentCount: 2,
    ideaCount: 1,
    bestIdeaId: null,
    createdAt: daysAgo(14),
  },
  {
    id: "prob-003",
    userId: "user-alex",
    title: "PR review queues get blocked by one slow reviewer for days",
    description:
      "Engineers submit PRs and they sit for 3-4 days because the one person with context is busy. There's no good system to escalate, find alternative reviewers with domain knowledge, or auto-assign based on git blame history. GitHub's CODEOWNERS is too rigid.",
    category: "team-collaboration",
    tags: ["#team-collaboration", "#code-review", "#productivity"],
    validationCount: 134,
    notRelevantCount: 5,
    commentCount: 2,
    ideaCount: 1,
    bestIdeaId: null,
    createdAt: daysAgo(10),
  },
  {
    id: "prob-004",
    userId: "user-alex",
    title: "Monitoring alerts fire constantly and engineers start ignoring them",
    description:
      "Alert fatigue is real. Our PagerDuty has 300+ alerts but 90% are noise. When everything's critical, nothing is. Teams need adaptive alerting that learns from acknowledged-and-ignored patterns and auto-suppresses noise without manual tuning.",
    category: "analytics",
    tags: ["#analytics", "#devops", "#monitoring"],
    validationCount: 96,
    notRelevantCount: 19,
    commentCount: 1,
    ideaCount: 0,
    bestIdeaId: null,
    createdAt: daysAgo(5),
  },
  // Sarah's problems
  {
    id: "prob-005",
    userId: "user-sarah",
    title: "Design handoff tools still create massive back-and-forth with devs",
    description:
      "Figma specs look right but implementation never matches. Devs miss spacing tokens, use wrong font weights, ignore responsive behavior. The gap between what designers spec and what gets built costs hours per sprint. Redlines don't scale and Zeplin is abandonware.",
    category: "design-tools",
    tags: ["#design-tools", "#mobile-ux", "#team-collaboration"],
    validationCount: 312,
    notRelevantCount: 14,
    commentCount: 4,
    ideaCount: 2,
    bestIdeaId: "idea-006",
    createdAt: daysAgo(20),
  },
  {
    id: "prob-006",
    userId: "user-sarah",
    title: "User interview recordings are useless — no one watches 60-minute videos",
    description:
      "We do user research but insights never reach the team. 1-hour Zoom recordings sit unwatched. AI transcripts are walls of text nobody reads. The actual insight — that moment at 34:12 where the user says 'I just give up here' — gets lost. Research should be skimmable.",
    category: "analytics",
    tags: ["#analytics", "#ai-productivity", "#documentation"],
    validationCount: 289,
    notRelevantCount: 7,
    commentCount: 3,
    ideaCount: 1,
    bestIdeaId: null,
    createdAt: daysAgo(16),
  },
  {
    id: "prob-007",
    userId: "user-sarah",
    title: "Scheduling across time zones is still broken in 2025",
    description:
      "Calendly helps but doesn't solve the core problem: context. When I book a meeting with someone in Tokyo, I want to know their local time visually, see if it's early morning for them, factor in national holidays. Every tool treats time zones as a number problem, not a human one.",
    category: "scheduling",
    tags: ["#scheduling", "#remote-work", "#productivity"],
    validationCount: 221,
    notRelevantCount: 31,
    commentCount: 2,
    ideaCount: 1,
    bestIdeaId: null,
    createdAt: daysAgo(12),
  },
  {
    id: "prob-008",
    userId: "user-sarah",
    title: "Onboarding flows for B2B SaaS are universally terrible",
    description:
      "Every B2B tool I sign up for gives me a blank canvas and expects me to figure it out. Empty states are demotivating. Sample data exists but never matches my use case. There's no standard for progressive onboarding that actually teaches without being annoying.",
    category: "onboarding",
    tags: ["#onboarding", "#saas-billing", "#mobile-ux"],
    validationCount: 178,
    notRelevantCount: 22,
    commentCount: 1,
    ideaCount: 1,
    bestIdeaId: null,
    createdAt: daysAgo(7),
  },
  // Marcus's problems
  {
    id: "prob-009",
    userId: "user-marcus",
    title: "SaaS billing fails silently and churns customers who didn't want to leave",
    description:
      "Stripe handles payments but silent card failures cause passive churn. Customer's card expires, payment fails, account downgrades, customer assumes you cancelled them. They're gone before you can reach out. Dunning management tools exist but are $500/mo overkill for early-stage.",
    category: "saas-billing",
    tags: ["#saas-billing", "#payments", "#automation"],
    validationCount: 394,
    notRelevantCount: 16,
    commentCount: 4,
    ideaCount: 3,
    bestIdeaId: "idea-011",
    createdAt: daysAgo(22),
  },
  {
    id: "prob-010",
    userId: "user-marcus",
    title: "No lightweight CRM for solo founders with under 100 customers",
    description:
      "Salesforce and HubSpot are built for teams of 20. Notion is too manual. Airtable is close but requires too much setup. Solo founders with 50-100 customers need a zero-setup CRM that auto-imports from email, tracks touchpoints, and reminds you who you haven't talked to in 30 days.",
    category: "automation",
    tags: ["#automation", "#saas-billing", "#customer-support"],
    validationCount: 267,
    notRelevantCount: 11,
    commentCount: 3,
    ideaCount: 2,
    bestIdeaId: null,
    createdAt: daysAgo(15),
  },
  {
    id: "prob-011",
    userId: "user-marcus",
    title: "Content marketing for SaaS requires a full-time writer most can't afford",
    description:
      "SEO-driven content is the highest-ROI acquisition channel for SaaS but it requires consistent publishing, keyword research, and expert writing. AI writes slop. Good writers cost $300+/article. There's no tool that bridges the gap: structured templates + AI assistance + human review for solo founders.",
    category: "content-creation",
    tags: ["#content-creation", "#ai-productivity", "#automation"],
    validationCount: 198,
    notRelevantCount: 28,
    commentCount: 2,
    ideaCount: 1,
    bestIdeaId: null,
    createdAt: daysAgo(9),
  },
  {
    id: "prob-012",
    userId: "user-marcus",
    title: "Revenue dashboards for indie hackers require too much integration work",
    description:
      "I use Stripe, Paddle, and Gumroad across different products. Getting a unified MRR/ARR view requires stitching together 3 different APIs, handling webhooks, and writing SQL. Baremetrics is $150/mo. There should be a free or cheap indie-tier revenue tracker that works with all major payment processors.",
    category: "analytics",
    tags: ["#analytics", "#saas-billing", "#payments"],
    validationCount: 156,
    notRelevantCount: 9,
    commentCount: 1,
    ideaCount: 1,
    bestIdeaId: null,
    createdAt: daysAgo(3),
  },
];

// ─── validations ─────────────────────────────────────────────────────────────

const VALIDATIONS: { problemId: string; userId: string; type: "FACE_THIS" | "NOT_RELEVANT" }[] = [
  // prob-001 validated by sarah and marcus
  { problemId: "prob-001", userId: "user-sarah", type: "FACE_THIS" },
  { problemId: "prob-001", userId: "user-marcus", type: "FACE_THIS" },
  // prob-002 validated by sarah and marcus
  { problemId: "prob-002", userId: "user-sarah", type: "FACE_THIS" },
  { problemId: "prob-002", userId: "user-marcus", type: "FACE_THIS" },
  // prob-003 validated by sarah
  { problemId: "prob-003", userId: "user-sarah", type: "FACE_THIS" },
  { problemId: "prob-003", userId: "user-marcus", type: "NOT_RELEVANT" },
  // prob-004 validated by marcus, not relevant for sarah
  { problemId: "prob-004", userId: "user-marcus", type: "FACE_THIS" },
  { problemId: "prob-004", userId: "user-sarah", type: "NOT_RELEVANT" },
  // prob-005 validated by alex and marcus
  { problemId: "prob-005", userId: "user-alex", type: "FACE_THIS" },
  { problemId: "prob-005", userId: "user-marcus", type: "FACE_THIS" },
  // prob-006 validated by alex and marcus
  { problemId: "prob-006", userId: "user-alex", type: "FACE_THIS" },
  { problemId: "prob-006", userId: "user-marcus", type: "FACE_THIS" },
  // prob-007 validated by alex and marcus
  { problemId: "prob-007", userId: "user-alex", type: "FACE_THIS" },
  { problemId: "prob-007", userId: "user-marcus", type: "FACE_THIS" },
  // prob-008 validated by alex
  { problemId: "prob-008", userId: "user-alex", type: "FACE_THIS" },
  { problemId: "prob-008", userId: "user-marcus", type: "FACE_THIS" },
  // prob-009 validated by alex and sarah
  { problemId: "prob-009", userId: "user-alex", type: "FACE_THIS" },
  { problemId: "prob-009", userId: "user-sarah", type: "FACE_THIS" },
  // prob-010 validated by alex and sarah
  { problemId: "prob-010", userId: "user-alex", type: "FACE_THIS" },
  { problemId: "prob-010", userId: "user-sarah", type: "FACE_THIS" },
  // prob-011 validated by sarah
  { problemId: "prob-011", userId: "user-sarah", type: "FACE_THIS" },
  { problemId: "prob-011", userId: "user-alex", type: "NOT_RELEVANT" },
  // prob-012 validated by alex and sarah
  { problemId: "prob-012", userId: "user-alex", type: "FACE_THIS" },
  { problemId: "prob-012", userId: "user-sarah", type: "FACE_THIS" },
];

// ─── comments ─────────────────────────────────────────────────────────────────

const COMMENTS = [
  // prob-001
  { id: "cmt-001", problemId: "prob-001", userId: "user-sarah", parentId: null, text: "This hit hard. We had a new hire last month who spent 3 days just getting the backend to start. The README was from 2022.", createdAt: daysAgo(27) },
  { id: "cmt-002", problemId: "prob-001", userId: "user-marcus", parentId: "cmt-001", text: "Same. I've started keeping a personal \"new machine\" script in a private repo because I can't trust any company setup docs.", createdAt: daysAgo(26) },
  { id: "cmt-003", problemId: "prob-001", userId: "user-alex", parentId: "cmt-002", text: "That's exactly the problem — everyone has their own workaround. There's no shared solution because every project is slightly different.", createdAt: daysAgo(26) },
  // prob-002
  { id: "cmt-004", problemId: "prob-002", userId: "user-marcus", parentId: null, text: "We ended up building a custom Python script for this at my last job. It worked but any time the API schema changed, the script broke.", createdAt: daysAgo(21) },
  { id: "cmt-005", problemId: "prob-002", userId: "user-sarah", parentId: "cmt-004", text: "jq kind of helps but it's too low-level. You need to know what fields to ignore before you diff, which defeats the purpose.", createdAt: daysAgo(20) },
  // prob-003
  { id: "cmt-006", problemId: "prob-003", userId: "user-sarah", parentId: null, text: "We had a PR sit for 6 days once because the only reviewer who knew that module was on vacation. Merged it with stale feedback when he came back.", createdAt: daysAgo(14) },
  { id: "cmt-007", problemId: "prob-003", userId: "user-marcus", parentId: "cmt-006", text: "git blame routing would be smart. You could auto-suggest reviewers based on who wrote the files being changed.", createdAt: daysAgo(13) },
  // prob-004
  { id: "cmt-008", problemId: "prob-004", userId: "user-marcus", parentId: null, text: "We turned off half our alerts just to stop the noise. Now we're flying blind on a few things but the oncall rotation was burning people out.", createdAt: daysAgo(7) },
  // prob-005
  { id: "cmt-009", problemId: "prob-005", userId: "user-alex", parentId: null, text: "As a dev this is so real. I can look at a Figma file perfectly and still implement it wrong because the spec doesn't capture behavior, only visuals.", createdAt: daysAgo(29) },
  { id: "cmt-010", problemId: "prob-005", userId: "user-marcus", parentId: "cmt-009", text: "Tokens help but only if devs actually use them. Half the time they just hardcode #3B82F6 anyway.", createdAt: daysAgo(28) },
  { id: "cmt-011", problemId: "prob-005", userId: "user-sarah", parentId: null, text: "Tried Zeplin, Avocode, now Figma dev mode — all have the same core issue. The artifact is static and code is dynamic.", createdAt: daysAgo(27) },
  { id: "cmt-012", problemId: "prob-005", userId: "user-alex", parentId: "cmt-011", text: "Storybook sort of closes this loop but the setup is a full engineering project itself.", createdAt: daysAgo(27) },
  // prob-006
  { id: "cmt-013", problemId: "prob-006", userId: "user-alex", parentId: null, text: "We started doing 10-minute highlight clips but that's still manual editing work. The value-to-effort ratio of user research is terrible right now.", createdAt: daysAgo(23) },
  { id: "cmt-014", problemId: "prob-006", userId: "user-marcus", parentId: "cmt-013", text: "Dovetail does some of this but it's expensive and still requires tagging everything manually.", createdAt: daysAgo(22) },
  { id: "cmt-015", problemId: "prob-006", userId: "user-sarah", parentId: "cmt-014", text: "The tagging IS the work. If AI could do meaningful tagging that surfaces 'user expressed frustration' moments automatically, that would be the unlock.", createdAt: daysAgo(22) },
  // prob-007
  { id: "cmt-016", problemId: "prob-007", userId: "user-alex", parentId: null, text: "Working with a team across US/India/Germany. I still manually Google 'what time is 3pm EST in IST'. It's embarrassing.", createdAt: daysAgo(17) },
  { id: "cmt-017", problemId: "prob-007", userId: "user-marcus", parentId: "cmt-016", text: "World Time Buddy helps but it's web only and has no calendar integration. You solve the scheduling problem in isolation, not in context.", createdAt: daysAgo(16) },
  // prob-008
  { id: "cmt-018", problemId: "prob-008", userId: "user-marcus", parentId: null, text: "The blank canvas problem is brutal. I activate a trial and have no idea what to do. Even if there's a tutorial I skip it because it takes too long.", createdAt: daysAgo(10) },
  // prob-009
  { id: "cmt-019", problemId: "prob-009", userId: "user-alex", parentId: null, text: "Lost a customer to this exact thing. Their card expired, they got downgraded mid-sprint, they thought we were punishing them. They cancelled the same week.", createdAt: daysAgo(28) },
  { id: "cmt-020", problemId: "prob-009", userId: "user-sarah", parentId: "cmt-019", text: "The downgrade UX is the real killer. If you just paused the account and emailed them nicely it'd be fine. The automatic downgrade signals 'we don't trust you'.", createdAt: daysAgo(27) },
  { id: "cmt-021", problemId: "prob-009", userId: "user-marcus", parentId: "cmt-020", text: "Smart dunning logic: first try the card again after 48h, then send a personal-looking email, then offer a grace period. None of this needs to be complicated.", createdAt: daysAgo(27) },
  { id: "cmt-022", problemId: "prob-009", userId: "user-alex", parentId: null, text: "I've been building this myself with Stripe webhooks. It's about 400 lines of code. Should be a $10/mo service.", createdAt: daysAgo(26) },
  // prob-010
  { id: "cmt-023", problemId: "prob-010", userId: "user-alex", parentId: null, text: "I use a Notion database for this. It's fine but anything with 'fine' in the description is a gap in the market.", createdAt: daysAgo(20) },
  { id: "cmt-024", problemId: "prob-010", userId: "user-sarah", parentId: "cmt-023", text: "The auto-import from email would be the killer feature. Right now I copy-paste every interaction manually which means I stop doing it after week 2.", createdAt: daysAgo(19) },
  { id: "cmt-025", problemId: "prob-010", userId: "user-marcus", parentId: null, text: "I'd pay $20/mo for this right now. The key is it needs to be truly zero-setup — if I have to configure anything I'll never get to the actual customer tracking.", createdAt: daysAgo(19) },
  // prob-011
  { id: "cmt-026", problemId: "prob-011", userId: "user-sarah", parentId: null, text: "The AI content problem is that it's optimised for plausibility not accuracy. It'll confidently write wrong things about your product. You still need a human pass.", createdAt: daysAgo(13) },
  { id: "cmt-027", problemId: "prob-011", userId: "user-marcus", parentId: "cmt-026", text: "Exactly why I can't just use ChatGPT for this. I need something that knows my product and constrains the AI output to what's actually true.", createdAt: daysAgo(12) },
  // prob-012
  { id: "cmt-028", problemId: "prob-012", userId: "user-alex", parentId: null, text: "I export CSVs from each platform and dump them into a Google Sheet. It works until it doesn't. Last month Gumroad changed their CSV column names and broke everything.", createdAt: daysAgo(5) },
];

// ─── ideas ────────────────────────────────────────────────────────────────────

const IDEAS = [
  // prob-001 ideas
  { id: "idea-001", problemId: "prob-001", userId: "user-sarah", title: "Devcontainer auto-generator", description: "A CLI that inspects your repo (package.json, Gemfile, go.mod, Dockerfile) and generates a .devcontainer config with all services pre-wired. One command, zero manual config. Supports VS Code and JetBrains.", link: null, voteCount: 89, projectId: "proj-001", createdAt: daysAgo(26) },
  { id: "idea-002", problemId: "prob-001", userId: "user-marcus", title: "Env setup as code with version pinning", description: "A YAML file checked into the repo that specifies exact tool versions (node 20.11, pnpm 8.6, postgres 15.2). A single install script reads it and sets up everything via mise/asdf. No tribal knowledge needed.", link: null, voteCount: 44, projectId: null, createdAt: daysAgo(25) },
  // prob-002 ideas
  { id: "idea-003", problemId: "prob-002", userId: "user-sarah", title: "Semantic API differ", description: "A tool that takes two API response JSONs and diffs them with semantic rules: ignore timestamps, normalize array order, highlight schema changes vs value changes. Browser-based, no install needed.", link: null, voteCount: 67, projectId: null, createdAt: daysAgo(20) },
  // prob-003 ideas
  { id: "idea-004", problemId: "prob-003", userId: "user-marcus", title: "Git-blame reviewer routing", description: "A GitHub Action that analyzes git blame for touched files and auto-requests review from the engineers with most recent meaningful commits. Falls back to team rotation if no clear owner.", link: null, voteCount: 52, projectId: null, createdAt: daysAgo(13) },
  // prob-005 ideas
  { id: "idea-005", problemId: "prob-005", userId: "user-alex", title: "Live design token linter", description: "A browser extension that inspects computed styles on a page and flags when they deviate from the design system tokens exported from Figma. Works on any React or Vue app.", link: null, voteCount: 78, projectId: null, createdAt: daysAgo(28) },
  { id: "idea-006", problemId: "prob-005", userId: "user-marcus", title: "Behavior spec layer for Figma", description: "A Figma plugin that lets designers annotate components with behavior rules (hover states, loading states, error states, responsive breakpoints). Exports to a structured JSON format devs can reference during implementation.", link: null, voteCount: 103, projectId: "proj-002", createdAt: daysAgo(27) },
  // prob-006 ideas
  { id: "idea-007", problemId: "prob-006", userId: "user-alex", title: "AI frustration moment detector", description: "An AI layer on top of user interview recordings that detects emotional signals — pauses, repeated clicking, sighs, verbal frustration — and clips + labels those moments automatically. Outputs a 5-minute highlight reel.", link: null, voteCount: 91, projectId: null, createdAt: daysAgo(22) },
  // prob-007 ideas
  { id: "idea-008", problemId: "prob-007", userId: "user-alex", title: "Time-zone empathy calendar overlay", description: "A calendar overlay that shows each attendee's local time, day/night status, and a 'quality score' for the meeting time from their perspective (early morning = low score). Integrates with Google Calendar.", link: null, voteCount: 74, projectId: null, createdAt: daysAgo(16) },
  // prob-008 ideas
  { id: "idea-009", problemId: "prob-008", userId: "user-alex", title: "Role-based onboarding templates", description: "An onboarding library for SaaS apps. Builders pick their app type and target role (ops manager, developer, designer). The library renders pre-built interactive onboarding flows with sample data tailored to that role.", link: null, voteCount: 58, projectId: null, createdAt: daysAgo(10) },
  // prob-009 ideas
  { id: "idea-010", problemId: "prob-009", userId: "user-alex", title: "Smart dunning email sequences", description: "A Stripe-native app that intercepts failed charges and triggers a configurable retry + email sequence. Automatically sends personal-looking emails (not billing system templates), offers grace periods, and recovers 20-40% of failed payments.", link: null, voteCount: 87, projectId: null, createdAt: daysAgo(27) },
  { id: "idea-011", problemId: "prob-009", userId: "user-sarah", title: "Card expiry early warning system", description: "Runs on your Stripe customer list and identifies cards expiring within 60 days. Triggers a friendly 'update your card' campaign 45, 30, and 7 days before expiry. Prevents the failure before it happens.", link: null, voteCount: 124, projectId: null, createdAt: daysAgo(26) },
  { id: "idea-012", problemId: "prob-009", userId: "user-marcus", title: "Account pause instead of downgrade", description: "A Stripe billing behaviour change: when a charge fails, pause the account at current tier for 14 days instead of downgrading. Customer keeps access, gets an email, and can update card with no friction. Downgrade only after grace period.", link: null, voteCount: 62, projectId: null, createdAt: daysAgo(25) },
  // prob-010 ideas
  { id: "idea-013", problemId: "prob-010", userId: "user-sarah", title: "Email-native lightweight CRM", description: "A CRM that lives entirely in your email client. BCC a magic address on any customer email and it auto-creates/updates the contact, logs the interaction, and sets a follow-up reminder if they don't reply in 7 days.", link: null, voteCount: 95, projectId: null, createdAt: daysAgo(19) },
  { id: "idea-014", problemId: "prob-010", userId: "user-alex", title: "Stale customer radar", description: "A simple dashboard that connects to your email and shows customers you haven't touched in 14, 30, or 60+ days. One-click to send a personal-feeling check-in. No setup, no pipelines, no stages.", link: null, voteCount: 48, projectId: null, createdAt: daysAgo(18) },
  // prob-011 ideas
  { id: "idea-015", problemId: "prob-011", userId: "user-sarah", title: "Product-grounded content templates", description: "A content tool where you first describe your product, its audience, and its differentiators. The tool then generates SEO article outlines pre-filled with your actual product details, which you review and approve. AI writes within those guardrails.", link: null, voteCount: 71, projectId: null, createdAt: daysAgo(12) },
  // prob-012 ideas
  { id: "idea-016", problemId: "prob-012", userId: "user-sarah", title: "Unified indie revenue dashboard", description: "Connect Stripe, Paddle, Gumroad, and LemonSqueezy via OAuth. Normalizes MRR, ARR, churn, and new MRR into a single view. Free for under $5k MRR. No SQL, no webhooks, just authorize and go.", link: null, voteCount: 83, projectId: null, createdAt: daysAgo(5) },
];

// ─── idea votes ───────────────────────────────────────────────────────────────

const IDEA_VOTES = [
  // idea-001 voted by alex and marcus
  { ideaId: "idea-001", userId: "user-alex" },
  { ideaId: "idea-001", userId: "user-marcus" },
  // idea-002 voted by alex
  { ideaId: "idea-002", userId: "user-alex" },
  // idea-003 voted by alex and marcus
  { ideaId: "idea-003", userId: "user-alex" },
  { ideaId: "idea-003", userId: "user-marcus" },
  // idea-004 voted by alex and sarah
  { ideaId: "idea-004", userId: "user-alex" },
  { ideaId: "idea-004", userId: "user-sarah" },
  // idea-005 voted by sarah and marcus
  { ideaId: "idea-005", userId: "user-sarah" },
  { ideaId: "idea-005", userId: "user-marcus" },
  // idea-006 voted by alex and sarah
  { ideaId: "idea-006", userId: "user-alex" },
  { ideaId: "idea-006", userId: "user-sarah" },
  // idea-007 voted by sarah and marcus
  { ideaId: "idea-007", userId: "user-sarah" },
  { ideaId: "idea-007", userId: "user-marcus" },
  // idea-011 voted by alex and marcus
  { ideaId: "idea-011", userId: "user-alex" },
  { ideaId: "idea-011", userId: "user-marcus" },
  // idea-013 voted by alex and marcus
  { ideaId: "idea-013", userId: "user-alex" },
  { ideaId: "idea-013", userId: "user-marcus" },
  // idea-016 voted by alex and marcus
  { ideaId: "idea-016", userId: "user-alex" },
  { ideaId: "idea-016", userId: "user-marcus" },
];

// ─── builder profiles ─────────────────────────────────────────────────────────

const BUILDER_PROFILES = [
  {
    userId: "user-alex",
    skills: ["FULLSTACK", "BACKEND", "DEVOPS"],
    experienceLevel: "EXPERT",
    availability: "PART_TIME",
    bio: "10 years shipping web apps. Currently obsessed with dev tooling that reduces friction. Looking to co-found or collaborate on infra-adjacent products.",
    links: ["https://github.com/alexchen-dev", "https://alexchen.dev"],
    createdAt: daysAgo(40),
    updatedAt: daysAgo(5),
  },
  {
    userId: "user-sarah",
    skills: ["DESIGN", "PRODUCT", "FRONTEND"],
    experienceLevel: "ADVANCED",
    availability: "WEEKENDS",
    bio: "Product designer with 6 years of SaaS experience. I ship side projects on weekends. Currently looking for a technical co-founder for a B2B design tooling idea.",
    links: ["https://sarahmartinez.design", "https://dribbble.com/sarah-mx"],
    createdAt: daysAgo(33),
    updatedAt: daysAgo(3),
  },
  {
    userId: "user-marcus",
    skills: ["PRODUCT", "MARKETING", "BACKEND"],
    experienceLevel: "EXPERT",
    availability: "FULL_TIME",
    bio: "Ex-Stripe, ex-Intercom. Currently full-time on my own SaaS. Happy to advise on billing, growth, and pricing strategy. Looking for ICP validation partners.",
    links: ["https://marcusjohnson.co", "https://twitter.com/marcusbuilds"],
    createdAt: daysAgo(28),
    updatedAt: daysAgo(1),
  },
];

// ─── projects ─────────────────────────────────────────────────────────────────

const PROJECTS = [
  {
    id: "proj-001",
    problemId: "prob-001",
    ideaId: "idea-001",
    builderId: "user-sarah",
    status: "ACTIVE",
    title: "Devcontainer Generator",
    description: "Zero-config dev environment setup. Inspect any repo and get a working .devcontainer in seconds. Supports Node, Python, Ruby, Go, and Rust projects. VS Code and JetBrains compatible.",
    collaboratorIds: ["user-alex"],
    followerCount: 47,
    updateCount: 2,
    lastUpdateAt: daysAgo(3),
    waitlistCount: 34,
    payIntentCount: 18,
    validationScore: 89,
    scoreUpdatedAt: daysAgo(7),
    createdAt: daysAgo(24),
    updatedAt: daysAgo(3),
  },
  {
    id: "proj-002",
    problemId: "prob-005",
    ideaId: "idea-006",
    builderId: "user-marcus",
    status: "ACTIVE",
    title: "Figma Behavior Specs",
    description: "A Figma plugin that lets designers annotate components with behavior rules — hover states, loading states, error states, responsive breakpoints. Exports structured JSON that devs actually reference.",
    collaboratorIds: ["user-sarah"],
    followerCount: 61,
    updateCount: 3,
    lastUpdateAt: daysAgo(1),
    waitlistCount: 58,
    payIntentCount: 31,
    validationScore: 94,
    scoreUpdatedAt: daysAgo(4),
    createdAt: daysAgo(21),
    updatedAt: daysAgo(1),
  },
];

// ─── project updates ──────────────────────────────────────────────────────────

const PROJECT_UPDATES = [
  {
    id: "upd-001",
    projectId: "proj-001",
    authorId: "user-sarah",
    type: "MILESTONE_DAY1",
    title: "Day 1: Repo inspector working",
    body: "Got the core repo inspector working today. It correctly identifies Node, Python, Go, and Ruby projects from lockfiles and manifest files. The hardest part was handling monorepos — turns out people do wild things with folder structures.\n\nNext up: generating the actual devcontainer JSON from the detected stack.",
    imageUrls: [],
    links: [],
    createdAt: daysAgo(21),
    updatedAt: daysAgo(21),
    deletedAt: null,
  },
  {
    id: "upd-002",
    projectId: "proj-001",
    authorId: "user-sarah",
    type: "MILESTONE_MVP",
    title: "MVP working end-to-end",
    body: "The core loop works: `npx devcontain` in any repo, it reads the stack, generates a `.devcontainer/devcontainer.json` with the right base image, port forwards, and extensions pre-configured.\n\nTested on 20 real repos. Success rate is about 85%. The failures are mostly around custom Docker setups which I'll handle in v0.2.\n\nSending early access to the waitlist this week.",
    imageUrls: [],
    links: ["https://npmjs.com/package/devcontain"],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
    deletedAt: null,
  },
  {
    id: "upd-003",
    projectId: "proj-002",
    authorId: "user-marcus",
    type: "MILESTONE_DAY1",
    title: "First working prototype in Figma",
    body: "After two weeks of figuring out the Figma Plugin API, I have a working prototype. You can select a component, open the plugin, and annotate hover states and loading states. They save to the component metadata.\n\nThe export format is rough but functional. Next step is getting feedback from actual designers on whether the annotation UI makes sense.",
    imageUrls: [],
    links: [],
    createdAt: daysAgo(14),
    updatedAt: daysAgo(14),
    deletedAt: null,
  },
  {
    id: "upd-004",
    projectId: "proj-002",
    authorId: "user-marcus",
    type: "GENERIC",
    title: "Designer feedback session: big UI changes coming",
    body: "Ran the prototype past 8 designers at a local meetup. The core concept resonated — they all understood what it was for immediately. The UI was the problem: too much clicking to annotate a single state.\n\nRethinking the annotation flow to be more like Figma comments — lightweight, inline, fast. Pausing new features until the interaction model is better.",
    imageUrls: [],
    links: [],
    createdAt: daysAgo(8),
    updatedAt: daysAgo(8),
    deletedAt: null,
  },
  {
    id: "upd-005",
    projectId: "proj-002",
    authorId: "user-sarah",
    type: "GENERIC",
    title: "New annotation sidebar is much better",
    body: "Marcus and I redesigned the annotation panel. It now slides in from the right like a properties panel — designers found this much more natural since it's consistent with how Figma works.\n\nAnnotating all states for a button component now takes under 30 seconds vs 2+ minutes in the old UI. Huge improvement.",
    imageUrls: [],
    links: [],
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
    deletedAt: null,
  },
];

// ─── waitlist entries ──────────────────────────────────────────────────────────

const WAITLIST_ENTRIES = [
  // proj-001
  { id: "wl-001", projectId: "proj-001", email: "dev1@acme.co", userId: null, isVerified: true, source: "PROJECT_PAGE", createdAt: daysAgo(20) },
  { id: "wl-002", projectId: "proj-001", email: "marcus@buildtest.dev", userId: "user-marcus", isVerified: true, source: "ACTIVITY_FEED", createdAt: daysAgo(18) },
  { id: "wl-003", projectId: "proj-001", email: "infra@startup.io", userId: null, isVerified: true, source: "PROJECT_PAGE", createdAt: daysAgo(14) },
  { id: "wl-004", projectId: "proj-001", email: "alexchen@buildtest.dev", userId: "user-alex", isVerified: true, source: "ACTIVITY_FEED", createdAt: daysAgo(12) },
  // proj-002
  { id: "wl-005", projectId: "proj-002", email: "sarah@buildtest.dev", userId: "user-sarah", isVerified: true, source: "ACTIVITY_FEED", createdAt: daysAgo(19) },
  { id: "wl-006", projectId: "proj-002", email: "design@company.io", userId: null, isVerified: true, source: "PROJECT_PAGE", createdAt: daysAgo(16) },
  { id: "wl-007", projectId: "proj-002", email: "ux@product.co", userId: null, isVerified: false, source: "PROJECT_PAGE", createdAt: daysAgo(11) },
  { id: "wl-008", projectId: "proj-002", email: "alex@buildtest.dev", userId: "user-alex", isVerified: true, source: "ACTIVITY_FEED", createdAt: daysAgo(9) },
];

// ─── pay intents ──────────────────────────────────────────────────────────────

const PAY_INTENTS = [
  { id: "pay-001", projectId: "proj-001", userId: "user-marcus", priceWillingness: "UNDER_10", note: "Would pay $5-8/mo if it works with pnpm workspaces out of the box.", createdAt: daysAgo(17), updatedAt: daysAgo(17) },
  { id: "pay-002", projectId: "proj-001", userId: "user-alex", priceWillingness: "UNDER_50", note: "Would pay up to $20/mo per dev seat if it handles our Docker Compose setup.", createdAt: daysAgo(11), updatedAt: daysAgo(11) },
  { id: "pay-003", projectId: "proj-002", userId: "user-alex", priceWillingness: "UNDER_50", note: "We'd buy this for the whole design team. $15/seat/mo is reasonable.", createdAt: daysAgo(18), updatedAt: daysAgo(18) },
  { id: "pay-004", projectId: "proj-002", userId: "user-sarah", priceWillingness: "UNDER_10", note: "Solo designer pricing needed. $5/mo solo tier would get me immediately.", createdAt: daysAgo(13), updatedAt: daysAgo(13) },
  { id: "pay-005", projectId: "proj-002", userId: "user-marcus", priceWillingness: "UNDER_200", note: "Team license for 10 designers — $100/mo is no-brainer if it cuts our design-dev QA time in half.", createdAt: daysAgo(7), updatedAt: daysAgo(7) },
];

// ─── project followers ────────────────────────────────────────────────────────

const PROJECT_FOLLOWERS = [
  { projectId: "proj-001", userId: "user-marcus", createdAt: daysAgo(23) },
  { projectId: "proj-001", userId: "user-alex", createdAt: daysAgo(21) },
  { projectId: "proj-002", userId: "user-alex", createdAt: daysAgo(20) },
  { projectId: "proj-002", userId: "user-sarah", createdAt: daysAgo(19) },
  { projectId: "proj-002", userId: "user-marcus", createdAt: daysAgo(18) },
];

// ─── join requests ────────────────────────────────────────────────────────────

const JOIN_REQUESTS = [
  {
    id: "jr-001",
    projectId: "proj-001",
    userId: "user-alex",
    message: "I've built devcontainer configs for 20+ projects and know all the edge cases. Happy to contribute the Docker Compose detection logic and test suite.",
    status: "ACCEPTED",
    createdAt: daysAgo(22),
    resolvedAt: daysAgo(21),
  },
  {
    id: "jr-002",
    projectId: "proj-002",
    userId: "user-sarah",
    message: "I'm a product designer and can help with the annotation UX — I've been doing Figma plugin design for 2 years. Would love to collaborate on the interaction model.",
    status: "ACCEPTED",
    createdAt: daysAgo(17),
    resolvedAt: daysAgo(16),
  },
  {
    id: "jr-003",
    projectId: "proj-002",
    userId: "user-alex",
    message: "Could help with the JSON export format — I work on the dev-side of design handoff daily and know what format would actually be useful.",
    status: "PENDING",
    createdAt: daysAgo(4),
    resolvedAt: null,
  },
];

// ─── seed ─────────────────────────────────────────────────────────────────────

async function seed() {
  console.log("Seeding users...");
  for (const u of USERS) await set("users", u.id, u);

  console.log("Seeding problems...");
  for (const p of PROBLEMS) await set("problems", p.id, p);

  console.log("Seeding validations...");
  for (const v of VALIDATIONS) {
    await db
      .collection("problems")
      .doc(v.problemId)
      .collection("validations")
      .doc(v.userId)
      .set({ userId: v.userId, type: v.type, createdAt: daysAgo(Math.floor(Math.random() * 20) + 1) });
  }

  console.log("Seeding comments...");
  for (const c of COMMENTS) await set("comments", c.id, c);

  console.log("Seeding ideas...");
  for (const i of IDEAS) await set("ideas", i.id, i);

  console.log("Seeding idea votes...");
  for (const iv of IDEA_VOTES) {
    await set("ideaVotes", `${iv.ideaId}_${iv.userId}`, {
      ideaId: iv.ideaId,
      userId: iv.userId,
      createdAt: daysAgo(Math.floor(Math.random() * 15) + 1),
    });
  }

  console.log("Seeding builder profiles...");
  for (const bp of BUILDER_PROFILES) await set("builderProfiles", bp.userId, bp);

  console.log("Seeding projects...");
  for (const proj of PROJECTS) await set("projects", proj.id, proj);

  console.log("Seeding project updates...");
  for (const u of PROJECT_UPDATES) await set("projectUpdates", u.id, u);

  console.log("Seeding waitlist entries...");
  for (const wl of WAITLIST_ENTRIES) await set("waitlistEntries", wl.id, wl);

  console.log("Seeding pay intents...");
  for (const pi of PAY_INTENTS) await set("payIntents", pi.id, pi);

  console.log("Seeding project followers...");
  for (const pf of PROJECT_FOLLOWERS) {
    await db
      .collection("projects")
      .doc(pf.projectId)
      .collection("followers")
      .doc(pf.userId)
      .set(pf);
  }

  console.log("Seeding join requests...");
  for (const jr of JOIN_REQUESTS) await set("joinRequests", jr.id, jr);

  console.log("Done. All seed data written.");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
