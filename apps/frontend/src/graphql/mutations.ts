import { gql } from "@apollo/client";

export const POST_PROBLEM = gql`
  mutation PostProblem($input: CreateProblemInput!) {
    postProblem(input: $input) {
      id title description category tags audience frequency severity workaround
      validationCount notRelevantCount commentCount userId createdAt
    }
  }
`;

export const VALIDATE_PROBLEM = gql`
  mutation ValidateProblem($problemId: ID!, $type: ValidationType!) {
    validateProblem(problemId: $problemId, type: $type) {
      id validationCount notRelevantCount myValidation
    }
  }
`;

export const TOGGLE_SAVED_PROBLEM = gql`
  mutation ToggleSavedProblem($problemId: ID!) {
    toggleSavedProblem(problemId: $problemId)
  }
`;

export const ADD_COMMENT = gql`
  mutation AddComment($problemId: ID!, $text: String!, $parentId: ID, $mentionedUserIds: [ID!]) {
    addComment(problemId: $problemId, text: $text, parentId: $parentId, mentionedUserIds: $mentionedUserIds) {
      id problemId userId text parentId createdAt
      author { id displayName }
      mentions { id displayName }
    }
  }
`;

export const POST_IDEA = gql`
  mutation PostIdea($input: CreateIdeaInput!) {
    postIdea(input: $input) {
      id problemId userId title description link voteCount hasVoted isBestIdea createdAt
      author { id displayName }
    }
  }
`;

export const VOTE_IDEA = gql`
  mutation VoteIdea($ideaId: ID!) {
    voteIdea(ideaId: $ideaId) {
      id voteCount hasVoted
    }
  }
`;

export const MARK_BEST_IDEA = gql`
  mutation MarkBestIdea($problemId: ID!, $ideaId: ID) {
    markBestIdea(problemId: $problemId, ideaId: $ideaId) {
      id bestIdeaId
    }
  }
`;

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($projectId: ID!, $input: UpdateProjectInput!) {
    updateProject(projectId: $projectId, input: $input) {
      id title description status updatedAt
    }
  }
`;

export const ABANDON_PROJECT = gql`
  mutation AbandonProject($projectId: ID!) {
    abandonProject(projectId: $projectId) {
      id status updatedAt
    }
  }
`;

export const REQUEST_TO_JOIN = gql`
  mutation RequestToJoin($projectId: ID!, $message: String!) {
    requestToJoin(projectId: $projectId, message: $message) {
      id projectId userId message status createdAt
    }
  }
`;

export const RESPOND_TO_JOIN_REQUEST = gql`
  mutation RespondToJoinRequest($requestId: ID!, $accept: Boolean!) {
    respondToJoinRequest(requestId: $requestId, accept: $accept) {
      id status resolvedAt
    }
  }
`;

export const LEAVE_PROJECT = gql`
  mutation LeaveProject($projectId: ID!) {
    leaveProject(projectId: $projectId) {
      id collaboratorIds isCollaborator updatedAt
    }
  }
`;

export const CLAIM_IDEA = gql`
  mutation ClaimIdea($ideaId: ID!) {
    claimIdea(ideaId: $ideaId) {
      id ideaId builderId status title createdAt
    }
  }
`;

export const UPSERT_BUILDER_PROFILE = gql`
  mutation UpsertBuilderProfile($input: UpsertBuilderProfileInput!) {
    upsertBuilderProfile(input: $input) {
      userId skills experienceLevel availability bio links lookingFor focusAreas timezone updatedAt
    }
  }
`;

export const FOLLOW_PROJECT = gql`
  mutation FollowProject($projectId: ID!) {
    followProject(projectId: $projectId) {
      id isFollowing followerCount
    }
  }
`;

export const UNFOLLOW_PROJECT = gql`
  mutation UnfollowProject($projectId: ID!) {
    unfollowProject(projectId: $projectId) {
      id isFollowing followerCount
    }
  }
`;

export const POST_PROJECT_UPDATE = gql`
  mutation PostProjectUpdate($input: CreateProjectUpdateInput!) {
    postProjectUpdate(input: $input) {
      id projectId authorId type title body imageUrls links createdAt updatedAt
      author { id displayName }
    }
  }
`;

export const EDIT_PROJECT_UPDATE = gql`
  mutation EditProjectUpdate($updateId: ID!, $input: UpdateProjectUpdateInput!) {
    editProjectUpdate(updateId: $updateId, input: $input) {
      id type title body imageUrls links updatedAt
    }
  }
`;

export const DELETE_PROJECT_UPDATE = gql`
  mutation DeleteProjectUpdate($updateId: ID!) {
    deleteProjectUpdate(updateId: $updateId)
  }
`;

export const RECORD_PAY_INTENT = gql`
  mutation RecordPayIntent($input: RecordPayIntentInput!) {
    recordPayIntent(input: $input) {
      id projectId userId priceWillingness note createdAt updatedAt
    }
  }
`;

export const CLEAR_PAY_INTENT = gql`
  mutation ClearPayIntent($projectId: ID!) {
    clearPayIntent(projectId: $projectId)
  }
`;

export const JOIN_WAITLIST = gql`
  mutation JoinWaitlist($input: JoinWaitlistInput!) {
    joinWaitlist(input: $input) {
      id projectId email userId isVerified source createdAt
    }
  }
`;

export const LEAVE_WAITLIST = gql`
  mutation LeaveWaitlist($projectId: ID!) {
    leaveWaitlist(projectId: $projectId)
  }
`;

export const UPDATE_USER_PROFILE = gql`
  mutation UpdateUserProfile(
    $displayName: String
    $bio: String
    $location: String
    $website: String
    $github: String
    $twitter: String
  ) {
    updateUserProfile(
      displayName: $displayName
      bio: $bio
      location: $location
      website: $website
      github: $github
      twitter: $twitter
    ) {
      id displayName bio email location website github twitter createdAt
      problemsPosted {
        id title category validationCount commentCount createdAt
      }
    }
  }
`;

export const MARK_NOTIFICATION_READ = gql`
  mutation MarkNotificationRead($id: ID!) {
    markNotificationRead(id: $id) { id readAt }
  }
`;

export const MARK_ALL_NOTIFICATIONS_READ = gql`
  mutation MarkAllNotificationsRead {
    markAllNotificationsRead
  }
`;

export const UPDATE_NOTIFICATION_PREFS = gql`
  mutation UpdateNotificationPrefs($input: UpdateNotificationPrefsInput!) {
    updateNotificationPrefs(input: $input) {
      id
      notificationPrefs {
        comments replies joinRequests joinAccepted ideaVotes projectFollowed waitlistJoined payIntents weeklyDigest
      }
    }
  }
`;

export const UPDATE_PRIVACY_SETTINGS = gql`
  mutation UpdatePrivacySettings($profileVisibility: String!) {
    updatePrivacySettings(profileVisibility: $profileVisibility) {
      id profileVisibility
    }
  }
`;

export const DELETE_MY_ACCOUNT = gql`
  mutation DeleteMyAccount {
    deleteMyAccount
  }
`;

export const SUBMIT_CONTACT_MESSAGE = gql`
  mutation SubmitContactMessage($input: ContactInput!) {
    submitContactMessage(input: $input)
  }
`;

export const SUBMIT_FEEDBACK = gql`
  mutation SubmitFeedback($input: FeedbackInput!) {
    submitFeedback(input: $input)
  }
`;

export const REPORT_CONTENT = gql`
  mutation ReportContent($input: ReportInput!) {
    reportContent(input: $input)
  }
`;

export const COMPLETE_ONBOARDING = gql`
  mutation CompleteOnboarding($interests: [String!]!) {
    completeOnboarding(interests: $interests) {
      id onboarded interests
    }
  }
`;
