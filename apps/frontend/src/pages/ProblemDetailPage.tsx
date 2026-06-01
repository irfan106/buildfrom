import "../styles/detail-page.css";
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { CommentThread } from "../components/CommentThread";
import { IdeaCard, Idea } from "../components/IdeaCard";
import { PostIdeaForm } from "../components/PostIdeaForm";
import { EmptyState } from "../components/EmptyState";
import { MentionTextarea, type MentionUser } from "../components/MentionTextarea";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { GET_PROBLEM, GET_COMMENTS, GET_IDEAS } from "../graphql/queries";
import { VALIDATE_PROBLEM, ADD_COMMENT, VOTE_IDEA, MARK_BEST_IDEA } from "../graphql/mutations";

type ProblemData = {
  problem: {
    id: string;
    title: string;
    description: string;
    category?: string | null;
    tags: string[];
    validationCount: number;
    notRelevantCount: number;
    commentCount: number;
    ideaCount: number;
    bestIdeaId?: string | null;
    userId?: string | null;
    createdAt: string;
  } | null;
};
type CommentsData = {
  comments: {
    id: string;
    userId: string;
    author?: { id: string; displayName: string } | null;
    text: string;
    parentId?: string | null;
    mentions?: { id: string; displayName: string }[];
    createdAt: string;
  }[];
};
type IdeasData = { ideas: Idea[] };

export function ProblemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [commentText, setCommentText] = useState("");
  const [commentMentions, setCommentMentions] = useState<MentionUser[]>([]);

  const { data: problemData, loading } = useQuery(GET_PROBLEM, { variables: { id } });
  const { data: commentsData, loading: commentsLoading } = useQuery(GET_COMMENTS, { variables: { problemId: id } });
  const { data: ideasData, loading: ideasLoading } = useQuery(GET_IDEAS, { variables: { problemId: id } });

  const [validateProblem] = useMutation(VALIDATE_PROBLEM, {
    refetchQueries: [{ query: GET_PROBLEM, variables: { id } }],
  });
  const [addComment, { loading: commentLoading }] = useMutation(ADD_COMMENT, {
    refetchQueries: [{ query: GET_COMMENTS, variables: { problemId: id } }],
  });
  const [voteIdea] = useMutation(VOTE_IDEA);
  const [markBestIdea] = useMutation(MARK_BEST_IDEA, {
    refetchQueries: [
      { query: GET_IDEAS, variables: { problemId: id } },
      { query: GET_PROBLEM, variables: { id } },
    ],
  });

  async function handleValidate(type: "FACE_THIS" | "NOT_RELEVANT") {
    if (!currentUser) return;
    try {
      await validateProblem({ variables: { problemId: id, type } });
    } catch {
      showToast("Failed to submit validation", "error");
    }
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || !currentUser) return;
    try {
      await addComment({ variables: { problemId: id, text: commentText, mentionedUserIds: commentMentions.map((m) => m.id) } });
      setCommentText("");
      setCommentMentions([]);
    } catch {
      showToast("Failed to post comment", "error");
    }
  }

  async function handleReply(text: string, parentId: string, mentionedUserIds: string[]) {
    if (!currentUser) return;
    try {
      await addComment({ variables: { problemId: id, text, parentId, mentionedUserIds } });
    } catch {
      showToast("Failed to post reply", "error");
    }
  }

  async function handleVote(ideaId: string) {
    if (!currentUser) return;
    try {
      await voteIdea({ variables: { ideaId } });
    } catch {
      showToast("Failed to vote", "error");
    }
  }

  async function handleMarkBest(ideaId: string | null) {
    try {
      await markBestIdea({ variables: { problemId: id, ideaId } });
      showToast(ideaId ? "Best idea marked" : "Best idea cleared", "success");
    } catch {
      showToast("Failed to update best idea", "error");
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell"><div className="spinner" /></div>
      </>
    );
  }

  const problem = (problemData as ProblemData)?.problem;
  if (!problem) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState icon="🔍" title="Problem not found" description="This problem may have been removed or the link is incorrect." />
        </div>
      </>
    );
  }

  const ideas = (ideasData as IdeasData | undefined)?.ideas ?? [];
  const comments = (commentsData as CommentsData | undefined)?.comments ?? [];
  const isOwner = !!currentUser && currentUser.uid === problem.userId;
  const postedDate = new Date(problem.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <Link to="/feed" className="detail-back">← Back to feed</Link>

        {/* Hero */}
        <article className="detail-hero">
          <div className="detail-hero-top">
            <div className="detail-hero-meta">
              {problem.category && <span className="tag-pill">{problem.category}</span>}
            </div>
            <span className="detail-hero-date">{postedDate}</span>
          </div>

          <h1 className="detail-hero-title">{problem.title}</h1>
          <p className="detail-hero-desc">{problem.description}</p>

          <div className="detail-validate">
            <button
              className="validate-btn-face"
              onClick={() => handleValidate("FACE_THIS")}
              disabled={!currentUser}
              title={!currentUser ? "Sign in to validate" : undefined}
            >
              <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                <path d="M6 1L11.196 9.5H0.804L6 1Z"/>
              </svg>
              I face this too ({problem.validationCount})
            </button>
            <button
              className="validate-btn-irrelevant"
              onClick={() => handleValidate("NOT_RELEVANT")}
              disabled={!currentUser}
              title={!currentUser ? "Sign in to validate" : undefined}
            >
              Not relevant ({problem.notRelevantCount})
            </button>
          </div>
        </article>

        {/* Body */}
        <div className="detail-body">
          <div className="detail-main">

            {/* Ideas */}
            <section aria-label="Ideas">
              <div className="detail-section-head">
                <h2 className="detail-section-title">Ideas</h2>
                <span className="detail-section-count">{problem.ideaCount}</span>
              </div>

              {currentUser ? (
                <div className="detail-idea-form-wrap">
                  <PostIdeaForm problemId={id!} />
                </div>
              ) : (
                <p className="detail-signin-nudge">
                  <Link to="/login">Sign in</Link> to share an idea.
                </p>
              )}

              {ideasLoading ? (
                <div className="idea-list" aria-label="Loading ideas">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="idea-card" aria-hidden="true">
                      <div className="skeleton skel-line skel-line--lg skel-line--w-60" />
                      <div className="skeleton skel-line skel-line--w-full" />
                      <div className="skeleton skel-line skel-line--w-75" />
                    </div>
                  ))}
                </div>
              ) : ideas.length === 0 ? (
                <EmptyState icon="💡" title="No ideas yet" description="Be the first to propose a solution for this problem." />
              ) : (
                <div className="idea-list">
                  {ideas.map((idea) => (
                    <IdeaCard
                      key={idea.id}
                      idea={idea}
                      onVote={handleVote}
                      onMarkBest={handleMarkBest}
                      isOwner={isOwner}
                      isLoggedIn={!!currentUser}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Comments */}
            <section aria-label="Comments">
              <div className="detail-section-head">
                <h2 className="detail-section-title">Comments</h2>
                <span className="detail-section-count">{problem.commentCount}</span>
              </div>

              {currentUser ? (
                <form className="detail-comment-form" onSubmit={handleComment}>
                  <MentionTextarea
                    className="form-textarea"
                    value={commentText}
                    onChange={setCommentText}
                    onMentionsChange={setCommentMentions}
                    placeholder="Add a comment… Use @name to mention someone"
                    rows={3}
                  />
                  <div>
                    <Button
                      type="submit"
                      disabled={commentLoading || !commentText.trim()}
                      loading={commentLoading}
                    >
                      {commentLoading ? "Posting..." : "Post comment"}
                    </Button>
                  </div>
                </form>
              ) : (
                <p className="detail-signin-nudge">
                  <Link to="/login">Sign in</Link> to leave a comment.
                </p>
              )}

              {commentsLoading ? (
                <div className="comment-thread" aria-label="Loading comments">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="comment" aria-hidden="true">
                      <div className="skeleton skel-line skel-line--w-30" />
                      <div className="skeleton skel-line skel-line--w-full" />
                      <div className="skeleton skel-line skel-line--w-60" />
                    </div>
                  ))}
                </div>
              ) : comments.length === 0 ? (
                <EmptyState icon="💬" title="No comments yet" description="Be the first to share your thoughts on this problem." />
              ) : (
                <CommentThread comments={comments} onReply={handleReply} isLoggedIn={!!currentUser} />
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="detail-sidebar">
            <div className="detail-stat-card">
              <p className="detail-stat-card-title">Community signal</p>
              <div className="detail-stats-list">
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Validations</span>
                  <span className="detail-stat-value">{problem.validationCount}</span>
                </div>
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Not relevant</span>
                  <span className="detail-stat-value">{problem.notRelevantCount}</span>
                </div>
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Ideas</span>
                  <span className="detail-stat-value">{problem.ideaCount}</span>
                </div>
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Comments</span>
                  <span className="detail-stat-value">{problem.commentCount}</span>
                </div>
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Posted</span>
                  <span className="detail-stat-value">{postedDate}</span>
                </div>
              </div>
            </div>

            {problem.tags?.length > 0 && (
              <div className="detail-stat-card">
                <p className="detail-stat-card-title">Tags</p>
                <div className="detail-tags-list">
                  {problem.tags.map((t: string) => (
                    <span key={t} className="tag-pill tag-pill--cyan">{t.startsWith("#") ? t : `#${t}`}</span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
