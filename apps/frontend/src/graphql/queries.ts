import { gql } from "@apollo/client";

const PROBLEM_SUMMARY = gql`
  fragment ProblemSummary on Problem {
    id title description category tags severity
    validationCount commentCount myValidation createdAt
  }
`;

const LISTED_PROJECT = gql`
  fragment ListedProject on Project {
    id title description status validationScore createdAt lastUpdateAt
    scoreBreakdown { voteScore waitlistScore engagementScore }
    waitlistCount payIntentCount followerCount updateCount
    problem { id title description category validationCount }
    idea { id title description voteCount author { id displayName } }
    builder { id displayName }
  }
`;

const LISTED_BUILDER = gql`
  fragment ListedBuilder on BuilderProfile {
    userId skills experienceLevel availability bio links
    user { id displayName bio }
    projects { id title status }
  }
`;

export const GET_PROBLEMS = gql`
  query GetProblems($sort: SortOrder, $limit: Int, $offset: Int, $tag: String, $category: String) {
    problems(sort: $sort, limit: $limit, offset: $offset, tag: $tag, category: $category) { ...ProblemSummary }
  }
  ${PROBLEM_SUMMARY}
`;

export const GET_PROBLEMS_COUNT = gql`
  query GetProblemsCount($sort: SortOrder, $tag: String, $category: String) {
    problemsCount(sort: $sort, tag: $tag, category: $category)
  }
`;

export const GET_FEED_FACETS = gql`
  query GetFeedFacets {
    feedFacets {
      tags { name count }
      categories { name count }
    }
  }
`;

/** The most votes any problem has, which demand bars are measured against. */
export const GET_TOP_VOTES = gql`
  query GetTopVotes {
    problems(sort: MOST_VALIDATED, limit: 1) { id validationCount }
  }
`;

export const GET_MY_TOPICS = gql`
  query GetMyTopics {
    me { id displayName onboarded interests }
  }
`;

export const GET_LANDING = gql`
  query GetLanding {
    platformStats { problemCount validationCount builderCount projectCount }
    problems(sort: MOST_VALIDATED, limit: 6) { ...ProblemSummary }
    newest: problems(sort: LATEST, limit: 12) { ...ProblemSummary }
  }
  ${PROBLEM_SUMMARY}
`;

export const GET_PLATFORM_STATS = gql`
  query GetPlatformStats {
    platformStats { problemCount validationCount builderCount projectCount }
  }
`;

export const GET_PROBLEM = gql`
  query GetProblem($id: ID!) {
    problem(id: $id) {
      ...ProblemSummary
      audience frequency workaround
      notRelevantCount ideaCount bestIdeaId userId
      projects { id title status }
    }
  }
  ${PROBLEM_SUMMARY}
`;

export const GET_SIMILAR_PROBLEMS = gql`
  query GetSimilarProblems($text: String!, $limit: Int, $excludeId: ID) {
    similarProblems(text: $text, limit: $limit, excludeId: $excludeId) {
      ...ProblemSummary
    }
  }
  ${PROBLEM_SUMMARY}
`;

export const GET_SAVED_PROBLEM_IDS = gql`
  query GetSavedProblemIds {
    mySavedProblemIds
  }
`;

export const GET_SAVED_PROBLEMS = gql`
  query GetSavedProblems {
    mySavedProblems { ...ProblemSummary }
  }
  ${PROBLEM_SUMMARY}
`;

export const GET_IDEAS = gql`
  query GetIdeas($problemId: ID!) {
    ideas(problemId: $problemId) {
      id problemId userId title description link voteCount hasVoted isBestIdea createdAt
      projectId isClaimed
      author { id displayName }
      project { id status builder { id displayName } }
    }
  }
`;

export const GET_COMMENTS = gql`
  query GetComments($problemId: ID!) {
    comments(problemId: $problemId) {
      id problemId userId text parentId createdAt
      author { id displayName }
      mentions { id displayName }
    }
  }
`;

export const SEARCH_USERS = gql`
  query SearchUsers($query: String!, $limit: Int) {
    searchUsers(query: $query, limit: $limit) {
      id displayName
    }
  }
`;

export const GET_USER = gql`
  query GetUser($id: ID!) {
    user(id: $id) {
      id isHidden displayName bio email location website github twitter createdAt
      problemsPosted {
        ...ProblemSummary
      }
      builderProfile {
        userId skills experienceLevel availability bio links lookingFor focusAreas timezone
      }
    }
  }
  ${PROBLEM_SUMMARY}
`;

export const GET_PROJECT = gql`
  query GetProject($id: ID!) {
    project(id: $id) {
      id problemId ideaId builderId status title description tags
      collaboratorIds isBuilder isCollaborator isFollowing
      followerCount updateCount lastUpdateAt
      waitlistCount payIntentCount isOnWaitlist validationScore
      myPayIntent { id priceWillingness note }
      scoreBreakdown {
        total voteScore waitlistScore engagementScore
        inputs { voteCount waitlistCount followerCount commentCount payIntentCount }
      }
      createdAt updatedAt
      problem { id title category validationCount }
      idea { id title voteCount author { id displayName } }
      builder { id displayName bio }
      collaborators { id displayName }
      myJoinRequest { id status message createdAt }
      pendingJoinRequests { id userId message createdAt user { id displayName } }
      updates(limit: 20) {
        id projectId authorId type title body imageUrls links createdAt updatedAt
        author { id displayName }
      }
    }
  }
`;

export const GET_PROJECT_UPDATES = gql`
  query GetProjectUpdates($projectId: ID!, $limit: Int, $offset: Int) {
    projectUpdates(projectId: $projectId, limit: $limit, offset: $offset) {
      id projectId authorId type title body imageUrls links createdAt updatedAt
      author { id displayName }
    }
  }
`;

export const GET_PROJECT_FOLLOWERS = gql`
  query GetProjectFollowers($projectId: ID!, $limit: Int, $offset: Int) {
    projectFollowers(projectId: $projectId, limit: $limit, offset: $offset) {
      id displayName bio
    }
  }
`;

export const GET_FOLLOWED_PROJECTS = gql`
  query GetFollowedProjects {
    followedProjects { ...ListedProject }
  }
  ${LISTED_PROJECT}
`;

export const GET_ACTIVITY_FEED = gql`
  query GetActivityFeed($limit: Int, $offset: Int) {
    activityFeed(limit: $limit, offset: $offset) {
      update {
        id projectId authorId type title body imageUrls links createdAt
        author { id displayName }
      }
      project {
        id title status followerCount updateCount
      }
    }
  }
`;

export const GET_PROJECT_UPDATE = gql`
  query GetProjectUpdate($id: ID!) {
    projectUpdate(id: $id) {
      id projectId authorId type title body imageUrls links createdAt updatedAt
      author { id displayName }
      project { ...ListedProject }
    }
  }
  ${LISTED_PROJECT}
`;

export const GET_MY_JOIN_REQUESTS = gql`
  query GetMyJoinRequests($status: JoinRequestStatus) {
    myJoinRequests(status: $status) {
      id projectId status message createdAt resolvedAt
      project { id title status builder { id displayName } problem { id title category } }
    }
  }
`;

export const GET_ME = gql`
  query GetMe {
    me {
      id displayName bio email location website github twitter createdAt
      profileVisibility onboarded interests
      notificationPrefs {
        comments replies joinRequests joinAccepted ideaVotes projectFollowed waitlistJoined payIntents weeklyDigest
      }
      problemsPosted {
        ...ProblemSummary
      }
      builderProfile {
        userId skills experienceLevel availability bio links lookingFor focusAreas timezone
      }
    }
  }
  ${PROBLEM_SUMMARY}
`;

export const GET_MY_WAITLIST_ENTRIES = gql`
  query GetMyWaitlistEntries {
    myWaitlistEntries {
      id projectId email createdAt
      project { ...ListedProject }
    }
  }
  ${LISTED_PROJECT}
`;

export const GET_TOP_VALIDATED_PROJECTS = gql`
  query GetTopValidatedProjects($limit: Int, $offset: Int) {
    topValidatedProjects(limit: $limit, offset: $offset) { ...ListedProject }
  }
  ${LISTED_PROJECT}
`;

export const GET_PROJECT_ANALYTICS = gql`
  query GetProjectAnalytics($projectId: ID!, $days: Int) {
    projectAnalytics(projectId: $projectId, days: $days) {
      current {
        total voteScore waitlistScore engagementScore
        inputs { voteCount waitlistCount followerCount commentCount payIntentCount }
      }
      timeline {
        date waitlistCount payIntentCount followerCount voteCount
      }
      project {
        id title isBuilder
        validationScore waitlistCount payIntentCount followerCount
        waitlistEntries(limit: 200) { id email source createdAt }
        payIntents(limit: 200) {
          id priceWillingness note createdAt
          user { id displayName }
        }
      }
    }
  }
`;

export const GET_MY_PROJECTS = gql`
  query GetMyProjects {
    myProjects { ...ListedProject pendingJoinRequests { id } }
  }
  ${LISTED_PROJECT}
`;

export const GET_USER_PROJECTS = gql`
  query GetUserProjects($id: ID!) {
    user(id: $id) { id projects { ...ListedProject } }
  }
  ${LISTED_PROJECT}
`;

export const GET_MY_COLLABORATIONS = gql`
  query GetMyCollaborations {
    myCollaborations { ...ListedProject }
  }
  ${LISTED_PROJECT}
`;

export const GET_BUILDERS = gql`
  query GetBuilders($skill: Skill, $availability: Availability, $limit: Int, $offset: Int) {
    builders(skill: $skill, availability: $availability, limit: $limit, offset: $offset) { ...ListedBuilder }
  }
  ${LISTED_BUILDER}
`;

export const SEARCH_ALL = gql`
  query SearchAll($query: String!, $limit: Int) {
    searchAll(query: $query, limit: $limit) {
      problems { ...ProblemSummary }
      projects { ...ListedProject }
      builders { ...ListedBuilder }
    }
  }
  ${PROBLEM_SUMMARY}
  ${LISTED_PROJECT}
  ${LISTED_BUILDER}
`;

export const GET_MY_NOTIFICATIONS = gql`
  query GetMyNotifications($limit: Int) {
    myNotifications(limit: $limit) {
      id type title body link readAt createdAt
    }
  }
`;

export const GET_UNREAD_COUNT = gql`
  query GetUnreadCount {
    myUnreadCount
  }
`;
