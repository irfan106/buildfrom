export type NotificationPrefsRecord = {
  comments: boolean;
  replies: boolean;
  joinRequests: boolean;
  joinAccepted: boolean;
  ideaVotes: boolean;
  projectFollowed: boolean;
  waitlistJoined: boolean;
  payIntents: boolean;
  weeklyDigest: boolean;
};

export const DEFAULT_NOTIF_PREFS: NotificationPrefsRecord = {
  comments: true,
  replies: true,
  joinRequests: true,
  joinAccepted: true,
  ideaVotes: true,
  projectFollowed: true,
  waitlistJoined: true,
  payIntents: true,
  weeklyDigest: true,
};

export type UserRecord = {
  id: string;
  displayName: string;
  bio: string | null;
  email: string;
  location: string | null;
  website: string | null;
  github: string | null;
  twitter: string | null;
  createdAt: string;
  notificationPrefs?: NotificationPrefsRecord;
  profileVisibility?: string;
  onboarded?: boolean;
  interests?: string[];
};

export type ProblemFrequency = "DAILY" | "WEEKLY" | "MONTHLY" | "RARELY";
export type ProblemSeverity = "LOW" | "MEDIUM" | "HIGH" | "BLOCKING";

export type ProblemRecord = {
  id: string;
  title: string;
  description: string;
  category: string | null;
  tags: string[];
  audience: string | null;
  frequency: ProblemFrequency | null;
  severity: ProblemSeverity | null;
  workaround: string | null;
  validationCount: number;
  notRelevantCount: number;
  commentCount: number;
  ideaCount: number;
  bestIdeaId: string | null;
  userId: string | null;
  createdAt: string;
};

export type CommentRecord = {
  id: string;
  problemId: string;
  userId: string;
  text: string;
  parentId: string | null;
  mentionedUserIds?: string[];
  createdAt: string;
};

export type CommentReactionRecord = {
  commentId: string;
  userId: string;
  emoji: string;
  createdAt: string;
};

export type ReactionCount = {
  emoji: string;
  count: number;
  hasReacted: boolean;
};

export type ValidationRecord = {
  userId: string;
  type: "FACE_THIS" | "NOT_RELEVANT";
  createdAt: string;
};

export type IdeaRecord = {
  id: string;
  problemId: string;
  userId: string;
  title: string;
  description: string;
  link: string | null;
  voteCount: number;
  projectId: string | null;
  createdAt: string;
};

export type IdeaVoteRecord = {
  ideaId: string;
  userId: string;
  createdAt: string;
};

export type Skill =
  | "FRONTEND" | "BACKEND" | "FULLSTACK" | "MOBILE"
  | "DESIGN" | "PRODUCT" | "MARKETING" | "DEVOPS" | "DATA";

export type ExperienceLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";
export type Availability = "FULL_TIME" | "PART_TIME" | "WEEKENDS" | "NOT_AVAILABLE";
export type ProjectStatus = "ACTIVE" | "PAUSED" | "COMPLETED" | "ABANDONED";
export type JoinRequestStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export type CollaborationType = "CO_FOUNDER" | "CONTRACTOR" | "SIDE_PROJECT" | "OPEN_SOURCE";

export type BuilderProfileRecord = {
  userId: string;
  skills: Skill[];
  experienceLevel: ExperienceLevel;
  availability: Availability;
  bio: string | null;
  links: string[];
  lookingFor: CollaborationType[];
  focusAreas: string[];
  timezone: string | null;
  createdAt: string;
  updatedAt: string;
};

export type WaitlistSource = "PROJECT_PAGE" | "ACTIVITY_FEED" | "OTHER";

export type PriceWillingness =
  | "FREE_ONLY"
  | "UNDER_10"
  | "UNDER_50"
  | "UNDER_200"
  | "MORE_THAN_200";

export type WaitlistEntryRecord = {
  id: string;
  projectId: string;
  email: string;
  userId: string | null;
  isVerified: boolean;
  source: WaitlistSource;
  createdAt: string;
};

export type PayIntentRecord = {
  id: string;
  projectId: string;
  userId: string;
  priceWillingness: PriceWillingness | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectRecord = {
  id: string;
  problemId: string;
  ideaId: string;
  builderId: string;
  status: ProjectStatus;
  title: string;
  description: string;
  tags: string[];
  collaboratorIds: string[];
  followerCount: number;
  updateCount: number;
  lastUpdateAt: string | null;
  waitlistCount: number;
  payIntentCount: number;
  validationScore: number;
  scoreUpdatedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectUpdateType =
  | "GENERIC"
  | "MILESTONE_DAY1"
  | "MILESTONE_MVP"
  | "MILESTONE_LAUNCH"
  | "MILESTONE_OTHER";

export type ProjectUpdateRecord = {
  id: string;
  projectId: string;
  authorId: string;
  type: ProjectUpdateType;
  title: string;
  body: string;
  imageUrls: string[];
  links: string[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type ProjectFollowerRecord = {
  projectId: string;
  userId: string;
  createdAt: string;
};

export type JoinRequestRecord = {
  id: string;
  projectId: string;
  userId: string;
  message: string;
  status: JoinRequestStatus;
  createdAt: string;
  resolvedAt: string | null;
};
