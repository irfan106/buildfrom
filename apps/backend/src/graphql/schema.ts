import { buildSchema } from "graphql";
export { root } from "./root.js";

export const schema = buildSchema(`
  enum ProblemFrequency {
    DAILY
    WEEKLY
    MONTHLY
    RARELY
  }

  enum ProblemSeverity {
    LOW
    MEDIUM
    HIGH
    BLOCKING
  }

  type Problem {
    id: ID!
    title: String!
    description: String!
    category: String
    tags: [String!]!
    audience: String
    frequency: ProblemFrequency
    severity: ProblemSeverity
    workaround: String
    validationCount: Int!
    notRelevantCount: Int!
    commentCount: Int!
    ideaCount: Int!
    bestIdeaId: ID
    userId: ID
    createdAt: String!
    myValidation: ValidationType
    ideas: [Idea!]!
    projects: [Project!]!
  }

  type PlatformStats {
    problemCount: Int!
    validationCount: Int!
    builderCount: Int!
    projectCount: Int!
  }

  type Facet {
    name: String!
    count: Int!
  }

  type FeedFacets {
    tags: [Facet!]!
    categories: [Facet!]!
  }

  type ProjectUpdate {
    id: ID!
    projectId: ID!
    project: Project
    authorId: ID!
    author: User!
    type: ProjectUpdateType!
    title: String!
    body: String!
    imageUrls: [String!]!
    links: [String!]!
    createdAt: String!
    updatedAt: String!
  }

  type ActivityFeedEntry {
    update: ProjectUpdate!
    project: Project!
  }

  type NotificationPrefs {
    comments: Boolean!
    replies: Boolean!
    joinRequests: Boolean!
    joinAccepted: Boolean!
    ideaVotes: Boolean!
    projectFollowed: Boolean!
    waitlistJoined: Boolean!
    payIntents: Boolean!
    weeklyDigest: Boolean!
  }

  input UpdateNotificationPrefsInput {
    comments: Boolean
    replies: Boolean
    joinRequests: Boolean
    joinAccepted: Boolean
    ideaVotes: Boolean
    projectFollowed: Boolean
    waitlistJoined: Boolean
    payIntents: Boolean
    weeklyDigest: Boolean
  }

  type User {
    id: ID!
    displayName: String!
    bio: String
    email: String
    location: String
    website: String
    github: String
    twitter: String
    createdAt: String!
    notificationPrefs: NotificationPrefs!
    profileVisibility: String!
    "True when this person does not let you open their profile. Only the name is filled in."
    isHidden: Boolean
    onboarded: Boolean!
    interests: [String!]!
    problemsPosted: [Problem!]!
    builderProfile: BuilderProfile
    followedProjects: [Project!]!
    projects: [Project!]!
  }

  type Comment {
    id: ID!
    problemId: ID!
    userId: ID!
    author: User
    text: String!
    parentId: ID
    mentions: [User!]!
    createdAt: String!
  }

  type Idea {
    id: ID!
    problemId: ID!
    userId: ID!
    author: User
    title: String!
    description: String!
    link: String
    voteCount: Int!
    hasVoted: Boolean!
    isBestIdea: Boolean!
    projectId: ID
    isClaimed: Boolean!
    project: Project
    createdAt: String!
  }

  enum Skill { FRONTEND BACKEND FULLSTACK MOBILE DESIGN PRODUCT MARKETING DEVOPS DATA }
  enum ExperienceLevel { BEGINNER INTERMEDIATE ADVANCED EXPERT }
  enum Availability { FULL_TIME PART_TIME WEEKENDS NOT_AVAILABLE }
  enum ProjectStatus { ACTIVE PAUSED COMPLETED ABANDONED }
  enum JoinRequestStatus { PENDING ACCEPTED REJECTED }
  enum SortOrder { LATEST TRENDING MOST_VALIDATED }
  enum ValidationType { FACE_THIS NOT_RELEVANT }
  enum ProjectUpdateType { GENERIC MILESTONE_DAY1 MILESTONE_MVP MILESTONE_LAUNCH MILESTONE_OTHER }
  enum WaitlistSource { PROJECT_PAGE ACTIVITY_FEED OTHER }
  enum PriceWillingness { FREE_ONLY UNDER_10 UNDER_50 UNDER_200 MORE_THAN_200 }

  type WaitlistEntry {
    id: ID!
    projectId: ID!
    email: String!
    userId: ID
    isVerified: Boolean!
    source: WaitlistSource!
    createdAt: String!
    project: Project!
  }

  type PayIntent {
    id: ID!
    projectId: ID!
    userId: ID!
    user: User!
    priceWillingness: PriceWillingness
    note: String
    createdAt: String!
    updatedAt: String!
  }

  type ValidationScoreInputs {
    voteCount: Int!
    waitlistCount: Int!
    followerCount: Int!
    commentCount: Int!
    payIntentCount: Int!
  }

  type ValidationScoreBreakdown {
    total: Int!
    voteScore: Int!
    waitlistScore: Int!
    engagementScore: Int!
    inputs: ValidationScoreInputs!
  }

  type AnalyticsTimePoint {
    date: String!
    waitlistCount: Int!
    payIntentCount: Int!
    followerCount: Int!
    voteCount: Int!
  }

  type ProjectAnalytics {
    project: Project!
    current: ValidationScoreBreakdown!
    timeline: [AnalyticsTimePoint!]!
  }

  enum CollaborationType {
    CO_FOUNDER
    CONTRACTOR
    SIDE_PROJECT
    OPEN_SOURCE
  }

  type BuilderProfile {
    userId: ID!
    user: User!
    skills: [Skill!]!
    experienceLevel: ExperienceLevel!
    availability: Availability!
    bio: String
    links: [String!]!
    lookingFor: [CollaborationType!]!
    focusAreas: [String!]!
    timezone: String
    projects: [Project!]!
    createdAt: String!
    updatedAt: String!
  }

  type Project {
    id: ID!
    problemId: ID!
    problem: Problem
    ideaId: ID!
    idea: Idea
    builderId: ID!
    builder: User!
    tags: [String!]!
    status: ProjectStatus!
    title: String!
    description: String!
    collaboratorIds: [ID!]!
    collaborators: [User!]!
    pendingJoinRequests: [JoinRequest!]!
    myJoinRequest: JoinRequest
    isBuilder: Boolean!
    isCollaborator: Boolean!
    isFollowing: Boolean!
    followerCount: Int!
    updateCount: Int!
    lastUpdateAt: String
    waitlistCount: Int!
    payIntentCount: Int!
    validationScore: Int!
    scoreUpdatedAt: String
    scoreBreakdown: ValidationScoreBreakdown!
    isOnWaitlist: Boolean!
    myPayIntent: PayIntent
    waitlistEntries(limit: Int, offset: Int): [WaitlistEntry!]!
    payIntents(limit: Int, offset: Int): [PayIntent!]!
    updates(limit: Int, offset: Int): [ProjectUpdate!]!
    projectFollowers(limit: Int, offset: Int): [User!]!
    createdAt: String!
    updatedAt: String!
  }

  type JoinRequest {
    id: ID!
    projectId: ID!
    project: Project
    userId: ID!
    user: User!
    message: String!
    status: JoinRequestStatus!
    createdAt: String!
    resolvedAt: String
  }

  input CreateProblemInput {
    title: String!
    description: String!
    category: String
    tags: [String!]
    audience: String
    frequency: ProblemFrequency
    severity: ProblemSeverity
    workaround: String
  }

  input CreateIdeaInput {
    problemId: ID!
    title: String!
    description: String!
    link: String
  }

  input UpsertBuilderProfileInput {
    skills: [Skill!]!
    experienceLevel: ExperienceLevel!
    availability: Availability!
    bio: String
    links: [String!]
    lookingFor: [CollaborationType!]
    focusAreas: [String!]
    timezone: String
  }

  input UpdateProjectInput {
    title: String
    description: String
    status: ProjectStatus
    tags: [String!]
  }

  input CreateProjectUpdateInput {
    projectId: ID!
    type: ProjectUpdateType!
    title: String!
    body: String!
    imageUrls: [String!]
    links: [String!]
  }

  input UpdateProjectUpdateInput {
    title: String
    body: String
    imageUrls: [String!]
    links: [String!]
    type: ProjectUpdateType
  }

  input JoinWaitlistInput {
    projectId: ID!
    email: String!
    source: WaitlistSource
  }

  input RecordPayIntentInput {
    projectId: ID!
    priceWillingness: PriceWillingness
    note: String
  }

  input ContactInput {
    name: String!
    email: String!
    subject: String
    message: String!
  }

  input FeedbackInput {
    type: String!
    title: String
    message: String!
  }

  enum ReportTargetType { PROBLEM IDEA COMMENT PROJECT BUILDER_PROFILE }
  enum ReportReason { SPAM HARASSMENT HATE_SPEECH MISINFORMATION INAPPROPRIATE_CONTENT COPYRIGHT OTHER }

  input ReportInput {
    targetType: ReportTargetType!
    targetId: ID!
    reason: ReportReason!
    notes: String
  }

  enum NotificationType {
    COMMENT
    REPLY
    JOIN_REQUEST
    JOIN_ACCEPTED
    JOIN_REJECTED
    IDEA_VOTED
    IDEA_POSTED
    BEST_IDEA
    PROJECT_FOLLOWED
    PROJECT_UPDATE
    WAITLIST_JOINED
    PAY_INTENT
    PROBLEM_VOTED
    MENTION
  }

  type Notification {
    id: ID!
    userId: ID!
    type: NotificationType!
    title: String!
    body: String!
    link: String
    readAt: String
    createdAt: String!
  }

  type SearchResults {
    problems: [Problem!]!
    projects: [Project!]!
    builders: [BuilderProfile!]!
  }

  type Query {
    health: String!
    firebaseConfigured: Boolean!
    platformStats: PlatformStats!
    feedFacets: FeedFacets!
    problems(sort: SortOrder, limit: Int, offset: Int, tag: String, category: String): [Problem!]!
    problemsCount(sort: SortOrder, tag: String, category: String): Int!
    similarProblems(text: String!, limit: Int, excludeId: ID): [Problem!]!
    mySavedProblems: [Problem!]!
    mySavedProblemIds: [ID!]!
    featuredProblems(limit: Int): [Problem!]!
    trendingProblems(limit: Int): [Problem!]!
    problem(id: ID!): Problem
    comments(problemId: ID!): [Comment!]!
    user(id: ID!): User
    me: User
    ideas(problemId: ID!): [Idea!]!
    idea(id: ID!): Idea
    project(id: ID!): Project
    myProjects: [Project!]!
    myCollaborations: [Project!]!
    myJoinRequests(status: JoinRequestStatus): [JoinRequest!]!
    builderProfile(userId: ID!): BuilderProfile
    builders(skill: Skill, availability: Availability, limit: Int, offset: Int): [BuilderProfile!]!
    projectUpdates(projectId: ID!, limit: Int, offset: Int): [ProjectUpdate!]!
    projectUpdate(id: ID!): ProjectUpdate
    activityFeed(limit: Int, offset: Int): [ActivityFeedEntry!]!
    followedProjects: [Project!]!
    projectFollowers(projectId: ID!, limit: Int, offset: Int): [User!]!
    projectAnalytics(projectId: ID!, days: Int): ProjectAnalytics!
    myWaitlistEntries: [WaitlistEntry!]!
    myPayIntents: [PayIntent!]!
    topValidatedProjects(limit: Int, offset: Int): [Project!]!
    searchAll(query: String!, limit: Int): SearchResults!
    searchUsers(query: String!, limit: Int): [User!]!
    myNotifications(limit: Int): [Notification!]!
    myUnreadCount: Int!
  }

  type Mutation {
    postProblem(input: CreateProblemInput!): Problem!
    validateProblem(problemId: ID!, type: ValidationType!): Problem!
    toggleSavedProblem(problemId: ID!): Boolean!
    addComment(problemId: ID!, text: String!, parentId: ID, mentionedUserIds: [ID!]): Comment!
    updateUserProfile(displayName: String, bio: String, location: String, website: String, github: String, twitter: String): User!
    postIdea(input: CreateIdeaInput!): Idea!
    voteIdea(ideaId: ID!): Idea!
    markBestIdea(problemId: ID!, ideaId: ID): Problem!
    upsertBuilderProfile(input: UpsertBuilderProfileInput!): BuilderProfile!
    claimIdea(ideaId: ID!): Project!
    updateProject(projectId: ID!, input: UpdateProjectInput!): Project!
    requestToJoin(projectId: ID!, message: String!): JoinRequest!
    respondToJoinRequest(requestId: ID!, accept: Boolean!): JoinRequest!
    leaveProject(projectId: ID!): Project!
    abandonProject(projectId: ID!): Project!
    postProjectUpdate(input: CreateProjectUpdateInput!): ProjectUpdate!
    editProjectUpdate(updateId: ID!, input: UpdateProjectUpdateInput!): ProjectUpdate!
    deleteProjectUpdate(updateId: ID!): Boolean!
    followProject(projectId: ID!): Project!
    unfollowProject(projectId: ID!): Project!
    joinWaitlist(input: JoinWaitlistInput!): WaitlistEntry!
    leaveWaitlist(projectId: ID!): Boolean!
    recordPayIntent(input: RecordPayIntentInput!): PayIntent!
    clearPayIntent(projectId: ID!): Boolean!
    markNotificationRead(id: ID!): Notification!
    markAllNotificationsRead: Boolean!
    updateNotificationPrefs(input: UpdateNotificationPrefsInput!): User!
    updatePrivacySettings(profileVisibility: String!): User!
    deleteMyAccount: Boolean!
    submitContactMessage(input: ContactInput!): Boolean!
    submitFeedback(input: FeedbackInput!): Boolean!
    completeOnboarding(interests: [String!]!): User!
    reportContent(input: ReportInput!): Boolean!
  }
`);
