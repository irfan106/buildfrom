import { GraphQLError } from "graphql";
import { clampLimit, clampOffset } from "../lib/limits.js";
import { firebase } from "../lib/firebase.js";
import { listProblems, countProblems, getProblem, createProblem, validateProblem, featuredProblems, trendingProblems, getFeedFacets, similarProblems } from "./resolvers/problems.js";
import { getPlatformStats } from "./resolvers/stats.js";
import { listSavedProblems, listSavedProblemIds, toggleSavedProblem } from "./resolvers/savedProblems.js";
import { getComments, addComment } from "./resolvers/comments.js";
import { getUser, getMe, updateUserProfile, updateNotificationPrefs, updatePrivacySettings, deleteMyAccount, completeOnboarding, searchUsers } from "./resolvers/users.js";
import { listIdeas, getIdea, createIdea, toggleIdeaVote, markBestIdea } from "./resolvers/ideas.js";
import { upsertBuilderProfile, getBuilderProfile, listBuilders } from "./resolvers/builders.js";
import { getProject, listMyProjects, listMyCollaborations, claimIdea, updateProject, leaveProject, abandonProject, listProjectsByIds } from "./resolvers/projects.js";
import { requestToJoin, respondToJoinRequest, listMyJoinRequests } from "./resolvers/joinRequests.js";
import { listProjectUpdates, getProjectUpdate, createProjectUpdate, editProjectUpdate, deleteProjectUpdate } from "./resolvers/projectUpdates.js";
import { followProject, unfollowProject, listFollowedProjectIds, listProjectFollowerIds } from "./resolvers/projectFollowers.js";
import { getActivityFeed } from "./resolvers/activityFeed.js";
import { getUserById } from "./resolvers/users.js";
import { joinWaitlist, leaveWaitlist, getMyWaitlistEntries } from "./resolvers/waitlist.js";
import { recordPayIntent, clearPayIntent, getMyPayIntents } from "./resolvers/payIntents.js";
import { getProjectAnalytics } from "./resolvers/analytics.js";
import { searchAll } from "./resolvers/search.js";
import { getMyNotifications, getUnreadCount, markNotificationRead, markAllNotificationsRead } from "./resolvers/notifications.js";
import { submitContactMessage } from "./resolvers/contact.js";
import { reportContent } from "./resolvers/reports.js";
import type { ReportTargetType, ReportReason } from "./resolvers/reports.js";
import { submitFeedback } from "./resolvers/feedback.js";
import { topValidatedProjects } from "./resolvers/projects.js";
import type { Skill, Availability, ProjectStatus, JoinRequestStatus, ProjectUpdateType, WaitlistSource, PriceWillingness } from "./types.js";

type Context = { auth: { userId: string; email: string } | null; ip: string | null };

function requireAuth(auth: Context["auth"]): asserts auth is NonNullable<Context["auth"]> {
  if (!auth) throw new GraphQLError("Not authenticated", { extensions: { code: "UNAUTHENTICATED" } });
}

function requireDb() {
  if (!firebase.db) throw new GraphQLError("Firebase not configured");
  return firebase.db;
}

export const root = {
  // ── Queries ──────────────────────────────────────────────
  health: () => "ok",
  firebaseConfigured: () => firebase.configured,
  problems: (
    { sort = "TRENDING", limit = 25, offset = 0, tag, category }: { sort?: string; limit?: number; offset?: number; tag?: string; category?: string },
    context: Context
  ) => listProblems(sort, clampLimit(limit, 50), clampOffset(offset), context.auth?.userId ?? null, firebase.db, { tag, category }),
  problemsCount: (
    { sort = "TRENDING", tag, category }: { sort?: string; tag?: string; category?: string }
  ) => countProblems(sort, firebase.db, { tag, category }),
  platformStats: () => getPlatformStats(firebase.db),
  feedFacets: () => getFeedFacets(firebase.db),
  similarProblems: (
    { text, limit = 4, excludeId }: { text: string; limit?: number; excludeId?: string },
    context: Context
  ) => similarProblems(text.slice(0, 300), clampLimit(limit, 10), excludeId ?? null, context.auth?.userId ?? null, firebase.db),
  mySavedProblems: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return listSavedProblems(context.auth.userId, requireDb());
  },
  mySavedProblemIds: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return listSavedProblemIds(context.auth.userId, requireDb());
  },
  problem: ({ id }: { id: string }, context: Context) =>
    getProblem(id, context.auth?.userId ?? null, firebase.db),
  comments: ({ problemId }: { problemId: string }) => getComments(problemId, firebase.db),
  user: ({ id }: { id: string }, context: Context) =>
    getUser(id, context.auth?.userId ?? null, firebase.db),
  me: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return getMe(context.auth.userId, context.auth.email, firebase.db);
  },
  ideas: ({ problemId }: { problemId: string }, context: Context) =>
    listIdeas(problemId, context.auth?.userId ?? null, firebase.db),
  idea: ({ id }: { id: string }, context: Context) =>
    getIdea(id, context.auth?.userId ?? null, firebase.db),
  project: ({ id }: { id: string }, context: Context) =>
    getProject(id, context.auth?.userId ?? null, firebase.db),
  myProjects: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return listMyProjects(context.auth.userId, requireDb());
  },
  myCollaborations: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return listMyCollaborations(context.auth.userId, requireDb());
  },
  myJoinRequests: ({ status }: { status?: JoinRequestStatus }, context: Context) => {
    requireAuth(context.auth);
    return listMyJoinRequests(context.auth.userId, status, requireDb());
  },
  builderProfile: ({ userId }: { userId: string }, context: Context) =>
    firebase.db ? getBuilderProfile(userId, context.auth?.userId ?? null, firebase.db) : null,
  builders: ({
    skill,
    availability,
    limit,
    offset,
  }: { skill?: Skill; availability?: Availability; limit?: number; offset?: number }, context: Context) =>
    firebase.db
      ? listBuilders({ skill, availability, limit: clampLimit(limit, 100, 25), offset: clampOffset(offset) }, context.auth?.userId ?? null, firebase.db)
      : [],
  projectUpdates: async (
    { projectId, limit = 20, offset = 0 }: { projectId: string; limit?: number; offset?: number },
    context: Context
  ) => {
    if (!firebase.db) return [];
    const db = firebase.db;
    const updates = await listProjectUpdates(projectId, clampLimit(limit, 50), clampOffset(offset), db);
    return updates.map((u) => ({
      ...u,
      author: () => getUserById(u.authorId, db),
      project: () => getProject(u.projectId, context.auth?.userId ?? null, db),
    }));
  },
  projectUpdate: async ({ id }: { id: string }, context: Context) => {
    if (!firebase.db) return null;
    const db = firebase.db;
    const u = await getProjectUpdate(id, db);
    if (!u) return null;
    return {
      ...u,
      author: () => getUserById(u.authorId, db),
      project: () => getProject(u.projectId, context.auth?.userId ?? null, db),
    };
  },
  activityFeed: async (
    { limit = 20, offset = 0 }: { limit?: number; offset?: number },
    context: Context
  ) => {
    requireAuth(context.auth);
    const db = requireDb();
    const entries = await getActivityFeed(context.auth.userId, clampLimit(limit, 50), clampOffset(offset), db);
    return entries.map(({ update, projectId }) => ({
      update: {
        ...update,
        author: () => getUserById(update.authorId, db),
        project: () => getProject(projectId, context.auth!.userId, db),
      },
      project: () => getProject(projectId, context.auth!.userId, db),
    }));
  },
  followedProjects: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return listFollowedProjectIds(context.auth.userId, requireDb()).then((ids) =>
      listProjectsByIds(ids, context.auth!.userId, requireDb())
    );
  },
  projectFollowers: async (
    { projectId, limit = 20, offset = 0 }: { projectId: string; limit?: number; offset?: number }
  ) => {
    if (!firebase.db) return [];
    const ids = await listProjectFollowerIds(projectId, clampLimit(limit, 50), clampOffset(offset), firebase.db);
    return Promise.all(ids.map((uid) => getUserById(uid, firebase.db!)));
  },
  projectAnalytics: ({ projectId, days = 30 }: { projectId: string; days?: number }, context: Context) => {
    requireAuth(context.auth);
    return getProjectAnalytics(projectId, clampLimit(days, 90, 30), context.auth.userId, requireDb());
  },
  myWaitlistEntries: async (_: unknown, context: Context) => {
    requireAuth(context.auth);
    const db = requireDb();
    const entries = await getMyWaitlistEntries(context.auth.userId, db);
    return entries.map((e) => ({
      ...e,
      project: () => getProject(e.projectId, context.auth!.userId, db),
    }));
  },
  myPayIntents: async (_: unknown, context: Context) => {
    requireAuth(context.auth);
    const db = requireDb();
    const intents = await getMyPayIntents(context.auth.userId, db);
    return intents.map((i) => ({ ...i, user: () => getUserById(i.userId, db) }));
  },
  topValidatedProjects: (
    { limit = 20, offset = 0 }: { limit?: number; offset?: number },
    context: Context
  ) => {
    if (!firebase.db) return [];
    return topValidatedProjects(clampLimit(limit, 50), clampOffset(offset), context.auth?.userId ?? null, firebase.db);
  },
  featuredProblems: (
    { limit = 3 }: { limit?: number },
    context: Context
  ) => featuredProblems(clampLimit(limit, 20), context.auth?.userId ?? null, firebase.db),
  trendingProblems: (
    { limit = 9 }: { limit?: number },
    context: Context
  ) => trendingProblems(clampLimit(limit, 20), context.auth?.userId ?? null, firebase.db),
  searchAll: (
    { query, limit = 8 }: { query: string; limit?: number },
    context: Context
  ) => searchAll(query, limit, context.auth?.userId ?? null, firebase.db),
  searchUsers: (
    { query, limit = 5 }: { query: string; limit?: number }
  ) => firebase.db ? searchUsers(query.slice(0, 80), clampLimit(limit, 10), firebase.db) : [],
  myNotifications: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return firebase.db ? getMyNotifications(context.auth.userId, 30, firebase.db) : [];
  },
  myUnreadCount: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return firebase.db ? getUnreadCount(context.auth.userId, firebase.db) : 0;
  },

  // ── Mutations ─────────────────────────────────────────────
  postProblem: (
    { input }: { input: { title: string; description: string; category?: string; tags?: string[]; audience?: string; frequency?: string; severity?: string; workaround?: string } },
    context: Context
  ) => {
    requireAuth(context.auth);
    return createProblem(input, context.auth.userId, firebase.db);
  },
  validateProblem: (
    { problemId, type }: { problemId: string; type: "FACE_THIS" | "NOT_RELEVANT" },
    context: Context
  ) => {
    requireAuth(context.auth);
    if (!firebase.db) throw new GraphQLError("Firebase not configured");
    return validateProblem(problemId, type, context.auth.userId, firebase.db);
  },
  toggleSavedProblem: ({ problemId }: { problemId: string }, context: Context) => {
    requireAuth(context.auth);
    return toggleSavedProblem(problemId, context.auth.userId, requireDb());
  },
  addComment: (
    { problemId, text, parentId, mentionedUserIds }: { problemId: string; text: string; parentId?: string; mentionedUserIds?: string[] },
    context: Context
  ) => {
    requireAuth(context.auth);
    if (!firebase.db) throw new GraphQLError("Firebase not configured");
    return addComment(problemId, text, parentId ?? null, context.auth.userId, firebase.db, mentionedUserIds ?? []);
  },
  updateUserProfile: (
    { displayName, bio, location, website, github, twitter }: { displayName?: string; bio?: string; location?: string; website?: string; github?: string; twitter?: string },
    context: Context
  ) => {
    requireAuth(context.auth);
    if (!firebase.db) throw new GraphQLError("Firebase not configured");
    return updateUserProfile(context.auth.userId, context.auth.email, displayName, bio, location, website, github, twitter, firebase.db);
  },
  postIdea: (
    { input }: { input: { problemId: string; title: string; description: string; link?: string } },
    context: Context
  ) => {
    requireAuth(context.auth);
    if (!firebase.db) throw new GraphQLError("Firebase not configured");
    return createIdea(input, context.auth.userId, firebase.db);
  },
  voteIdea: ({ ideaId }: { ideaId: string }, context: Context) => {
    requireAuth(context.auth);
    if (!firebase.db) throw new GraphQLError("Firebase not configured");
    return toggleIdeaVote(ideaId, context.auth.userId, firebase.db);
  },
  markBestIdea: async (
    { problemId, ideaId }: { problemId: string; ideaId?: string },
    context: Context
  ) => {
    requireAuth(context.auth);
    if (!firebase.db) throw new GraphQLError("Firebase not configured");
    const problem = await markBestIdea(
      problemId,
      ideaId ?? null,
      context.auth.userId,
      firebase.db
    );
    return {
      ...problem,
      ideas: () => listIdeas(problem.id, context.auth!.userId, firebase.db!),
      projects: () => [],
    };
  },
  upsertBuilderProfile: (
    { input }: { input: { skills: Skill[]; experienceLevel: string; availability: string; bio?: string; links?: string[]; lookingFor?: string[]; focusAreas?: string[]; timezone?: string } },
    context: Context
  ) => {
    requireAuth(context.auth);
    return upsertBuilderProfile(input as Parameters<typeof upsertBuilderProfile>[0], context.auth.userId, requireDb());
  },
  claimIdea: ({ ideaId }: { ideaId: string }, context: Context) => {
    requireAuth(context.auth);
    return claimIdea(ideaId, context.auth.userId, requireDb());
  },
  updateProject: (
    { projectId, input }: { projectId: string; input: { title?: string; description?: string; status?: ProjectStatus; tags?: string[] } },
    context: Context
  ) => {
    requireAuth(context.auth);
    return updateProject(projectId, input, context.auth.userId, requireDb());
  },
  requestToJoin: (
    { projectId, message }: { projectId: string; message: string },
    context: Context
  ) => {
    requireAuth(context.auth);
    return requestToJoin(projectId, message, context.auth.userId, requireDb());
  },
  respondToJoinRequest: (
    { requestId, accept }: { requestId: string; accept: boolean },
    context: Context
  ) => {
    requireAuth(context.auth);
    return respondToJoinRequest(requestId, accept, context.auth.userId, requireDb());
  },
  leaveProject: ({ projectId }: { projectId: string }, context: Context) => {
    requireAuth(context.auth);
    return leaveProject(projectId, context.auth.userId, requireDb());
  },
  abandonProject: ({ projectId }: { projectId: string }, context: Context) => {
    requireAuth(context.auth);
    return abandonProject(projectId, context.auth.userId, requireDb());
  },
  postProjectUpdate: (
    { input }: { input: { projectId: string; type: ProjectUpdateType; title: string; body: string; imageUrls?: string[]; links?: string[] } },
    context: Context
  ) => {
    requireAuth(context.auth);
    const db = requireDb();
    return createProjectUpdate(input, context.auth.userId, db).then((update) => ({
      ...update,
      author: () => getUserById(update.authorId, db),
      project: () => getProject(update.projectId, context.auth!.userId, db),
    }));
  },
  editProjectUpdate: (
    { updateId, input }: { updateId: string; input: { title?: string; body?: string; imageUrls?: string[]; links?: string[]; type?: ProjectUpdateType } },
    context: Context
  ) => {
    requireAuth(context.auth);
    const db = requireDb();
    return editProjectUpdate(updateId, input, context.auth.userId, db).then((update) => ({
      ...update,
      author: () => getUserById(update.authorId, db),
      project: () => getProject(update.projectId, context.auth!.userId, db),
    }));
  },
  deleteProjectUpdate: ({ updateId }: { updateId: string }, context: Context) => {
    requireAuth(context.auth);
    return deleteProjectUpdate(updateId, context.auth.userId, requireDb());
  },
  followProject: async ({ projectId }: { projectId: string }, context: Context) => {
    requireAuth(context.auth);
    const db = requireDb();
    await followProject(projectId, context.auth.userId, db);
    return getProject(projectId, context.auth.userId, db);
  },
  unfollowProject: async ({ projectId }: { projectId: string }, context: Context) => {
    requireAuth(context.auth);
    const db = requireDb();
    await unfollowProject(projectId, context.auth.userId, db);
    return getProject(projectId, context.auth.userId, db);
  },
  joinWaitlist: (
    { input }: { input: { projectId: string; email: string; source?: WaitlistSource } },
    context: Context
  ) => {
    return joinWaitlist(input, context.auth?.userId ?? null, requireDb());
  },
  leaveWaitlist: ({ projectId }: { projectId: string }, context: Context) => {
    requireAuth(context.auth);
    return leaveWaitlist(projectId, context.auth.userId, requireDb());
  },
  recordPayIntent: (
    { input }: { input: { projectId: string; priceWillingness?: PriceWillingness; note?: string } },
    context: Context
  ) => {
    requireAuth(context.auth);
    const db = requireDb();
    return recordPayIntent(input, context.auth.userId, db).then((i) => ({
      ...i,
      user: () => getUserById(i.userId, db),
    }));
  },
  clearPayIntent: ({ projectId }: { projectId: string }, context: Context) => {
    requireAuth(context.auth);
    return clearPayIntent(projectId, context.auth.userId, requireDb());
  },
  markNotificationRead: ({ id }: { id: string }, context: Context) => {
    requireAuth(context.auth);
    return markNotificationRead(id, context.auth.userId, requireDb());
  },
  markAllNotificationsRead: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return markAllNotificationsRead(context.auth.userId, requireDb());
  },
  updateNotificationPrefs: (
    { input }: { input: Record<string, boolean> },
    context: Context
  ) => {
    requireAuth(context.auth);
    return updateNotificationPrefs(context.auth.userId, context.auth.email, input, requireDb());
  },
  updatePrivacySettings: (
    { profileVisibility }: { profileVisibility: string },
    context: Context
  ) => {
    requireAuth(context.auth);
    return updatePrivacySettings(context.auth.userId, profileVisibility, requireDb());
  },
  deleteMyAccount: (_: unknown, context: Context) => {
    requireAuth(context.auth);
    return deleteMyAccount(context.auth.userId, requireDb());
  },
  submitContactMessage: (
    { input }: { input: { name: string; email: string; subject?: string; message: string } },
    context: Context
  ) => submitContactMessage(input, { userId: context.auth?.userId ?? null, ip: context.ip }, firebase.db),
  submitFeedback: (
    { input }: { input: { type: string; title?: string; message: string } },
    context: Context
  ) => submitFeedback(input, { userId: context.auth?.userId ?? null, ip: context.ip }, firebase.db),
  completeOnboarding: (
    { interests }: { interests: string[] },
    context: Context
  ) => {
    requireAuth(context.auth);
    return completeOnboarding(context.auth.userId, interests, requireDb());
  },
  reportContent: (
    { input }: { input: { targetType: ReportTargetType; targetId: string; reason: ReportReason; notes?: string } },
    context: Context
  ) => {
    requireAuth(context.auth);
    return reportContent(context.auth.userId, input.targetType, input.targetId, input.reason, input.notes ?? null, requireDb());
  },
};
