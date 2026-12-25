import "../styles/detail-page.css";
import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Avatar } from "../components/Avatar";
import { Button } from "../components/Button";
import { CodeText } from "../components/CodeText";
import { ListSkeleton } from "../components/ListSkeleton";
import { PeopleDots, SilkMeter } from "../components/SilkMeter";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { CommentThread } from "../components/CommentThread";
import { IdeaCard, Idea } from "../components/IdeaCard";
import { PostIdeaForm } from "../components/PostIdeaForm";
import { EmptyState } from "../components/EmptyState";
import { ProblemSuggestions } from "../components/Suggestions";
import { MentionTextarea, type MentionUser } from "../components/MentionTextarea";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { SaveButton, ShareButton, VoteButton, useValidate, type Validation } from "../components/ProblemActions";
import { ProjectStatusBadge } from "../components/ProjectStatusBadge";
import { ReportButton } from "../components/ReportModal";
import { categoryLabel, hueClass, plural, shortDate } from "../lib/format";
import { GET_PROBLEM, GET_COMMENTS, GET_IDEAS, GET_SIMILAR_PROBLEMS } from "../graphql/queries";
import { ADD_COMMENT, VOTE_IDEA, MARK_BEST_IDEA } from "../graphql/mutations";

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
    myValidation?: Validation | null;
    audience?: string | null;
    frequency?: string | null;
    severity?: string | null;
    workaround?: string | null;
    projects: { id: string; title: string; status: string }[];
  } | null;
};
type SimilarData = { similarProblems: { id: string; title: string; validationCount: number }[] };

/** Dots are drawn for one person each until there are too many to fit. */
const MAX_DOTS = 520;
const PER_DOT = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000];

const FREQUENCY_LABELS: Record<string, string> = { DAILY: "Every day", WEEKLY: "A few times a week", MONTHLY: "A few times a month", RARELY: "Now and then" };
const SEVERITY_LABELS: Record<string, string> = { LOW: "Minor annoyance", MEDIUM: "Slows people down", HIGH: "Costs time or money", BLOCKING: "Stops the work" };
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
  const navigate = useNavigate();
  const [proposing, setProposing] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentMentions, setCommentMentions] = useState<MentionUser[]>([]);

  const { data: problemData, loading } = useQuery(GET_PROBLEM, { variables: { id } });
  const summary = (problemData as ProblemData | undefined)?.problem;
  usePageTitle(summary?.title);
  const { validate, loading: validating } = useValidate(id ?? "");
  const { data: similarData } = useQuery<SimilarData>(GET_SIMILAR_PROBLEMS, {
    variables: { text: `${summary?.title ?? ""} ${(summary?.tags ?? []).join(" ")}`, limit: 4, excludeId: id },
    skip: !summary,
  });
  const { data: commentsData, loading: commentsLoading } = useQuery(GET_COMMENTS, { variables: { problemId: id } });
  const { data: ideasData, loading: ideasLoading } = useQuery(GET_IDEAS, { variables: { problemId: id } });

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

  async function handleComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || !currentUser) return;
    try {
      await addComment({ variables: { problemId: id, text: commentText, mentionedUserIds: commentMentions.map((m) => m.id) } });
      setCommentText("");
      setCommentMentions([]);
    } catch {
      showToast("Your comment was not posted. Try again.", "error");
    }
  }

  async function handleReply(text: string, parentId: string, mentionedUserIds: string[]) {
    if (!currentUser) return;
    try {
      await addComment({ variables: { problemId: id, text, parentId, mentionedUserIds } });
    } catch {
      showToast("Your reply was not posted. Try again.", "error");
    }
  }

  async function handleVote(ideaId: string) {
    if (!currentUser) {
      navigate(`/login?next=${encodeURIComponent(`/problems/${id}`)}`);
      return;
    }
    try {
      await voteIdea({ variables: { ideaId } });
    } catch {
      showToast("Your vote was not saved. Try again.", "error");
    }
  }

  async function handleMarkBest(ideaId: string | null) {
    try {
      await markBestIdea({ variables: { problemId: id, ideaId } });
      showToast(ideaId ? "Best idea marked" : "Best idea cleared", "success");
    } catch {
      showToast("The best idea was not changed. Try again.", "error");
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell"><ListSkeleton rows={4} /></div>
      </>
    );
  }

  const problem = summary;
  if (!problem) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState page title="This problem is not here" description="It may have been removed, or the link may be wrong." action={<Button to="/feed">Browse problems</Button>} />
          <ProblemSuggestions />
        </div>
        <Footer />
      </>
    );
  }

  const ideas = (ideasData as IdeasData | undefined)?.ideas ?? [];
  const comments = (commentsData as CommentsData | undefined)?.comments ?? [];
  const mostIdeaVotes = Math.max(0, ...ideas.map((i) => i.voteCount));
  const isOwner = !!currentUser && currentUser.uid === problem.userId;
  const related = similarData?.similarProblems ?? [];
  const mostVotes = Math.max(problem.validationCount, ...related.map((r) => r.validationCount));
  const perDot = PER_DOT.find((per) => problem.validationCount / per <= MAX_DOTS) ?? 1000;
  const facts = [
    ["Who has it", problem.audience],
    ["How often", problem.frequency && FREQUENCY_LABELS[problem.frequency]],
    ["How bad", problem.severity && SEVERITY_LABELS[problem.severity]],
    ["What they do today", problem.workaround],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  const loginPath = `/login?next=/problems/${problem.id}`;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <Link to="/feed" className="detail-back">All problems</Link>

        <article className="detail-head">
          <div className="detail-head-main">
            <p className="detail-meta">
              {problem.category && (
                <Link to={`/feed?category=${encodeURIComponent(problem.category)}`} className={`cat ${hueClass(problem.category)}`}>{categoryLabel(problem.category)}</Link>
              )}
              <span>Posted {shortDate(problem.createdAt)}</span>
            </p>
            <h1 className="detail-title">{problem.title}</h1>
            <p className="detail-text"><CodeText text={problem.description} /></p>

            {facts.length > 0 && (
              <dl className="detail-facts">
                {facts.map(([term, value]) => (
                  <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            )}
            {problem.tags.length > 0 && (
              <div className="detail-tags">
                {problem.tags.map((t) => <Link key={t} to={`/feed?tag=${encodeURIComponent(t)}`}>{categoryLabel(t)}</Link>)}
              </div>
            )}

            <div className="detail-actions">
              <SaveButton problemId={problem.id} boxed />
              <ShareButton path={`/problems/${problem.id}`} title={problem.title} />
              <div className="detail-actions-quiet">
                <button
                  type="button"
                  className="action-btn"
                  onClick={() => validate("NOT_RELEVANT")}
                  disabled={validating || problem.myValidation === "NOT_RELEVANT"}
                >
                  {problem.myValidation === "NOT_RELEVANT" ? "You said this is not your problem" : "Not my problem"}
                </button>
                <ReportButton targetType="PROBLEM" targetId={problem.id} className="action-btn" />
              </div>
            </div>
          </div>

          <div className="detail-head-side">
            <p className="detail-number"><strong>{problem.validationCount.toLocaleString("en-US")}</strong> {problem.validationCount === 1 ? "person has" : "people have"} this problem</p>
            <PeopleDots count={problem.validationCount} per={perDot} tone="blue" />
            <p className="detail-note">
              {problem.validationCount > 0 && (perDot === 1 ? "Each dot is one person. " : `Each dot is ${perDot.toLocaleString("en-US")} people. `)}
              {problem.notRelevantCount > 0 && `${plural(problem.notRelevantCount, "person", "people")} said it is not theirs.`}
            </p>
            <VoteButton problemId={problem.id} count={problem.validationCount} mine={problem.myValidation} wide />
          </div>
        </article>

        <section className="page-section" aria-labelledby="ideas-title">
          <div className="detail-section-head">
            <h2 className="page-section-title" id="ideas-title">Ideas to fix it {ideas.length > 0 && <span>{ideas.length}</span>}</h2>
            {!proposing && (currentUser
              ? <Button onClick={() => setProposing(true)}>Propose a fix</Button>
              : <Button to={loginPath}>Sign in to propose a fix</Button>)}
          </div>
          {proposing && <PostIdeaForm problemId={problem.id} onClose={() => setProposing(false)} />}
          {ideasLoading ? (
            <ListSkeleton rows={2} />
          ) : ideas.length === 0 ? (
            <EmptyState title="No ideas yet" description="Say how you would fix it. The person who posted the problem can pick the best one." />
          ) : (
            <div className="problem-list">
              {ideas.map((idea) => (
                <IdeaCard key={idea.id} idea={idea} most={mostIdeaVotes} onVote={handleVote} onMarkBest={handleMarkBest} isOwner={isOwner} />
              ))}
            </div>
          )}
        </section>

        <div className="detail-body">
          <section aria-labelledby="comments-title">
            <h2 className="page-section-title" id="comments-title">Comments {comments.length > 0 && <span>{comments.length}</span>}</h2>
            {currentUser ? (
              <form className="comment-write" onSubmit={handleComment}>
                <Avatar name={currentUser.displayName ?? currentUser.email ?? "You"} />
                <div>
                  <MentionTextarea
                    className="form-textarea"
                    value={commentText}
                    onChange={setCommentText}
                    onMentionsChange={setCommentMentions}
                    placeholder="How does it show up for you? Type @ to mention someone"
                    rows={3}
                  />
                  <Button type="submit" disabled={!commentText.trim()} loading={commentLoading}>Post comment</Button>
                </div>
              </form>
            ) : (
              <p className="detail-note"><Link to={loginPath}>Sign in</Link> to leave a comment.</p>
            )}
            {commentsLoading ? (
              <ListSkeleton rows={2} />
            ) : comments.length === 0 ? (
              <p className="detail-note">No comments yet.</p>
            ) : (
              <CommentThread comments={comments} onReply={handleReply} isLoggedIn={!!currentUser} />
            )}
          </section>

          <aside className="detail-aside">
            <section>
              <h2>Being built</h2>
              {problem.projects.length > 0 ? (
                <ul className="side-links">
                  {problem.projects.map((p) => (
                    <li key={p.id}><Link to={`/projects/${p.id}`}><b>{p.title}</b><ProjectStatusBadge status={p.status} /></Link></li>
                  ))}
                </ul>
              ) : (
                <p className="detail-note">Nobody is building a fix yet. Claim an idea to start one.</p>
              )}
            </section>
            {related.length > 0 && (
              <section>
                <h2>Similar problems</h2>
                <ul className="side-links">
                  {related.map((r) => (
                    <li key={r.id}>
                      <Link to={`/problems/${r.id}`}>
                        <b>{r.title}</b>
                        <SilkMeter value={r.validationCount} max={mostVotes} />
                        <span>{plural(r.validationCount, "person has", "people have")} it</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
