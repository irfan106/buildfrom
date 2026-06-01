import { useState } from "react";
import { Button } from "./Button";
import { MentionText } from "./MentionText";
import { MentionTextarea, type MentionUser } from "./MentionTextarea";
import { ReactionBar, type ReactionCount } from "./ReactionBar";

type CommentAuthor = { id: string; displayName: string };

type Comment = {
  id: string;
  userId: string;
  author?: CommentAuthor | null;
  text: string;
  parentId?: string | null;
  mentions?: MentionUser[];
  reactions?: ReactionCount[];
  createdAt: string;
};

type ReplyFormProps = {
  onSubmit: (text: string, mentionedUserIds: string[]) => Promise<void>;
  onCancel: () => void;
};

function ReplyForm({ onSubmit, onCancel }: ReplyFormProps) {
  const [text, setText] = useState("");
  const [mentions, setMentions] = useState<MentionUser[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      await onSubmit(text, mentions.map((m) => m.id));
      setText("");
      setMentions([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="comment-reply-form" onSubmit={handleSubmit}>
      <MentionTextarea
        className="form-textarea"
        value={text}
        onChange={setText}
        onMentionsChange={setMentions}
        placeholder="Write a reply… Use @name to mention someone"
        rows={2}
        autoFocus
      />
      <div className="comment-reply-actions">
        <Button type="submit" size="sm" disabled={loading || !text.trim()} loading={loading}>
          {loading ? "Posting..." : "Reply"}
        </Button>
        <Button variant="outlined" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

type CommentNodeProps = {
  comment: Comment;
  allComments: Comment[];
  activeReplyId: string | null;
  setActiveReplyId: (id: string | null) => void;
  onReply: (text: string, parentId: string, mentionedUserIds: string[]) => Promise<void>;
  isLoggedIn: boolean;
};

function CommentNode({ comment, allComments, activeReplyId, setActiveReplyId, onReply, isLoggedIn }: CommentNodeProps) {
  const childReplies = allComments.filter((c) => c.parentId === comment.id);
  const displayName = comment.author?.displayName ?? "Anonymous";
  const isReplying = activeReplyId === comment.id;

  async function handleReplySubmit(text: string, mentionedUserIds: string[]) {
    await onReply(text, comment.id, mentionedUserIds);
    setActiveReplyId(null);
  }

  return (
    <div className="comment">
      <div className="comment-author">{displayName}</div>
      <div className="comment-text">
        <MentionText text={comment.text} mentions={comment.mentions} />
      </div>
      <div className="comment-footer">
        <span className="comment-meta">{new Date(comment.createdAt).toLocaleDateString()}</span>
        <ReactionBar
          commentId={comment.id}
          reactions={comment.reactions ?? []}
          isLoggedIn={isLoggedIn}
        />
        {isLoggedIn && (
          <button
            className="comment-reply-btn"
            onClick={() => setActiveReplyId(isReplying ? null : comment.id)}
            aria-label="Reply to this comment"
            aria-expanded={isReplying}
          >
            Reply
          </button>
        )}
      </div>
      {isReplying && (
        <ReplyForm
          onSubmit={handleReplySubmit}
          onCancel={() => setActiveReplyId(null)}
        />
      )}
      {childReplies.length > 0 && (
        <div className="comment-replies">
          {childReplies.map((r) => (
            <CommentNode
              key={r.id}
              comment={r}
              allComments={allComments}
              activeReplyId={activeReplyId}
              setActiveReplyId={setActiveReplyId}
              onReply={onReply}
              isLoggedIn={isLoggedIn}
            />
          ))}
        </div>
      )}
    </div>
  );
}

type CommentThreadProps = {
  comments: Comment[];
  onReply: (text: string, parentId: string, mentionedUserIds: string[]) => Promise<void>;
  isLoggedIn: boolean;
};

export function CommentThread({ comments, onReply, isLoggedIn }: CommentThreadProps) {
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const topLevel = comments.filter((c) => !c.parentId);
  return (
    <div className="comment-thread">
      {topLevel.map((c) => (
        <CommentNode
          key={c.id}
          comment={c}
          allComments={comments}
          activeReplyId={activeReplyId}
          setActiveReplyId={setActiveReplyId}
          onReply={onReply}
          isLoggedIn={isLoggedIn}
        />
      ))}
    </div>
  );
}
