import { gql } from "@apollo/client";

export const GET_PROBLEMS = gql`
  query GetProblems($sort: SortOrder, $limit: Int, $offset: Int, $tag: String) {
    problems(sort: $sort, limit: $limit, offset: $offset, tag: $tag) {
      id title description category tags
      validationCount notRelevantCount commentCount
      userId createdAt
    }
  }
`;

export const GET_TRENDING_PROBLEMS = gql`
  query GetTrendingProblems($limit: Int) {
    trendingProblems(limit: $limit) {
      id title description category tags
      validationCount notRelevantCount commentCount
      userId createdAt
    }
  }
`;

export const GET_FEATURED_PROBLEMS = gql`
  query GetFeaturedProblems($limit: Int) {
    featuredProblems(limit: $limit) {
      id title description category tags
      validationCount commentCount createdAt
    }
  }
`;

export const GET_PROBLEMS_COUNT = gql`
  query GetProblemsCount($sort: SortOrder, $tag: String) {
    problemsCount(sort: $sort, tag: $tag)
  }
`;

export const GET_PROBLEM = gql`
  query GetProblem($id: ID!) {
    problem(id: $id) {
      id title description category tags
      validationCount notRelevantCount commentCount ideaCount bestIdeaId
      userId createdAt
    }
  }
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
      reactions { emoji count hasReacted }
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
      id displayName bio email location website github twitter createdAt
      problemsPosted {
        id title category validationCount commentCount createdAt
      }
      builderProfile {
        userId skills experienceLevel availability bio links lookingFor focusAreas timezone
      }
    }
  }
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
      problem { id title category tags }
      idea { id title description }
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
    followedProjects {
      id title description status tags createdAt updatedAt
      followerCount updateCount lastUpdateAt
      collaboratorIds
      problem { id title }
      idea { id title }
      builder { id displayName }
    }
  }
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
      project { id title status }
    }
  }
`;

export const GET_MY_JOIN_REQUESTS = gql`
  query GetMyJoinRequests($status: JoinRequestStatus) {
    myJoinRequests(status: $status) {
      id projectId status message createdAt resolvedAt
      project { id title status problem { id title } }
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
        id title category validationCount commentCount createdAt
      }
      builderProfile {
        userId skills experienceLevel availability bio links lookingFor focusAreas timezone
      }
    }
  }
`;

export const GET_MY_WAITLIST_ENTRIES = gql`
  query GetMyWaitlistEntries {
    myWaitlistEntries {
      id projectId email source createdAt
      project {
        id title status
        problem { id title }
      }
    }
  }
`;

export const GET_TOP_VALIDATED_PROJECTS = gql`
  query GetTopValidatedProjects($limit: Int, $offset: Int) {
    topValidatedProjects(limit: $limit, offset: $offset) {
      id title status validationScore waitlistCount payIntentCount createdAt
      problem { id title }
      builder { id displayName }
    }
  }
`;

export const GET_PROJECT_ANALYTICS = gql`
  query GetProjectAnalytics($projectId: ID!, $days: Int) {
    projectAnalytics(projectId: $projectId, days: $days) {
      current {
        total voteScore waitlistScore engagementScore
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
    myProjects {
      id title description status tags createdAt updatedAt
      collaboratorIds validationScore waitlistCount
      problem { id title }
      idea { id title }
    }
  }
`;

export const GET_MY_COLLABORATIONS = gql`
  query GetMyCollaborations {
    myCollaborations {
      id title description status tags createdAt updatedAt
      collaboratorIds
      builder { id displayName }
      problem { id title }
      idea { id title }
    }
  }
`;

export const GET_BUILDER_PROFILE = gql`
  query GetBuilderProfile($userId: ID!) {
    builderProfile(userId: $userId) {
      userId skills experienceLevel availability bio links lookingFor focusAreas timezone createdAt updatedAt
      user { id displayName bio }
    }
  }
`;

export const GET_BUILDERS = gql`
  query GetBuilders($skill: Skill, $availability: Availability, $limit: Int, $offset: Int) {
    builders(skill: $skill, availability: $availability, limit: $limit, offset: $offset) {
      userId skills experienceLevel availability bio links
      user { id displayName bio }
    }
  }
`;


export const SEARCH_ALL = gql`
  query SearchAll($query: String!, $limit: Int) {
    searchAll(query: $query, limit: $limit) {
      problems { id title description category tags validationCount commentCount createdAt }
      projects { id title description status tags builderId createdAt builder { id displayName } }
      builders { userId skills bio user { id displayName } }
    }
  }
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
