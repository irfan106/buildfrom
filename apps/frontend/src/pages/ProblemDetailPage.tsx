import "../styles/detail-page.css";
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { CommentThread } from "../components/CommentThread";
import { IdeaCard, Idea } from "../components/IdeaCard";
import { PostIdeaForm } from "../components/PostIdeaForm";
import { EmptyState } from "../components/EmptyState";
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
    createdAt: string;
  }[];
};
type IdeasData = { ideas: Idea[] };

function IdeaSkeletonCard() {
  return (
    <div className="idea-card" aria-hidden="true">
      <div className="skeleton skel-line skel-line--lg skel-line--w-60" />
      <div className="skeleton skel-line skel-line--w-full" />
      <div className="skeleton skel-line skel-line--w-75" />
    </div>
  );
}

function CommentSkeletonCard() {
  return (
    <div className="comment" aria-hidden="true">
      <div className="skeleton skel-line skel-line--w-30" />
      <div className="skeleton skel-line skel-line--w-full" />
      <div className="skeleton skel-line skel-line--w-60" />
    </div>
  );
}

export function ProblemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [commentText, setCommentText] = useState("");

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
      await addComment({ variables: { problemId: id, text: commentText } });
      setCommentText("");
    } catch {
      showToast("Failed to post comment", "error");
    }
  }

  async function handleReply(text: string, parentId: string) {
    if (!currentUser) return;
    try {
      await addComment({ variables: { problemId: id, text, parentId } });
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
        <div className="page-shell">
          <div className="spinner" />
        </div>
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

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="detail-layout">
          <Link to="/feed" className="detail-back">← Back to feed</Link>

          <article className="detail-card">
            <div className="problem-meta">
              {problem.category && <span className="tag-pill">{problem.category}</span>}
              {problem.tags?.map((t: string) => (
                <span key={t} className="tag-pill tag-pill--cyan">{t}</span>
              ))}
            </div>
            <h2>{problem.title}</h2>
            <p>{problem.description}</p>

            <div className="validation-buttons" style={{ marginTop: "1.5rem" }}>
              <button
                className="validation-btn"
                onClick={() => handleValidate("FACE_THIS")}
                disabled={!currentUser}
                aria-label={`I face this problem too (${problem.validationCount} validations)`}
                title={!currentUser ? "Sign in to validate" : undefined}
              >
                🔥 I face this too ({problem.validationCount})
              </button>
              <button
                className="validation-btn"
                onClick={() => handleValidate("NOT_RELEVANT")}
                disabled={!currentUser}
                aria-label={`Mark as not relevant (${problem.notRelevantCount} votes)`}
                title={!currentUser ? "Sign in to validate" : undefined}
              >
                👎 Not relevant ({problem.notRelevantCount})
              </button>
            </div>
          </article>

          <section aria-label="Ideas">
            <h3 className="section-heading">Ideas ({problem.ideaCount})</h3>

            {currentUser ? (
              <div style={{ marginBottom: "1.5rem" }}>
                <PostIdeaForm problemId={id!} />
              </div>
            ) : (
              <p style={{ color: "var(--light-text-muted)", marginBottom: "1.5rem" }}>
                <Link to="/login" style={{ color: "var(--emerald)" }}>Sign in</Link> to share an idea.
              </p>
            )}

            {ideasLoading ? (
              <div className="idea-list" aria-label="Loading ideas">
                <IdeaSkeletonCard />
                <IdeaSkeletonCard />
                <IdeaSkeletonCard />
              </div>
            ) : ideas.length === 0 ? (
              <EmptyState
                icon="💡"
                title="No ideas yet"
                description="Be the first to propose a solution for this problem."
              />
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

          <section aria-label="Comments">
            <h3 className="section-heading">Comments ({problem.commentCount})</h3>

            {currentUser ? (
              <form onSubmit={handleComment} style={{ marginBottom: "1.5rem" }}>
                <div className="form-field">
                  <textarea
                    className="form-textarea"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    rows={3}
                    aria-label="Comment text"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={commentLoading || !commentText.trim()}
                  style={{ marginTop: "0.5rem" }}
                >
                  {commentLoading ? "Posting..." : "Post comment"}
                </button>
              </form>
            ) : (
              <p style={{ color: "var(--light-text-muted)", marginBottom: "1.5rem" }}>
                <Link to="/login" style={{ color: "var(--emerald)" }}>Sign in</Link> to leave a comment.
              </p>
            )}

            {commentsLoading ? (
              <div className="comment-thread" aria-label="Loading comments">
                <CommentSkeletonCard />
                <CommentSkeletonCard />
              </div>
            ) : comments.length === 0 ? (
              <EmptyState
                icon="💬"
                title="No comments yet"
                description="Be the first to share your thoughts on this problem."
              />
            ) : (
              <CommentThread
                comments={comments}
                onReply={handleReply}
                isLoggedIn={!!currentUser}
              />
            )}
          </section>
        </div>
      </div>
    </>
  );
}
