import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { REACT_TO_COMMENT } from "../graphql/mutations";
import "./ReactionBar.css";

export type ReactionCount = {
  emoji: string;
  count: number;
  hasReacted: boolean;
};

type Props = {
  commentId: string;
  reactions: ReactionCount[];
  isLoggedIn: boolean;
};

const EMOJI_ORDER = ["👍", "🔥", "💡", "❤️"];

export function ReactionBar({ commentId, reactions, isLoggedIn }: Props) {
  const [optimistic, setOptimistic] = useState<ReactionCount[] | null>(null);

  const [reactToComment] = useMutation<{ reactToComment: ReactionCount[] }>(REACT_TO_COMMENT, {
    onCompleted: (data) => setOptimistic(data.reactToComment),
    onError: () => setOptimistic(null),
  });

  const displayed = optimistic ?? reactions;

  const reactionMap = new Map(displayed.map((r) => [r.emoji, r]));

  function handleClick(emoji: string) {
    if (!isLoggedIn) return;

    // Optimistic update
    const next: ReactionCount[] = EMOJI_ORDER.map((e) => {
      const cur = reactionMap.get(e);
      if (e === emoji) {
        const wasReacted = cur?.hasReacted ?? false;
        const curCount = cur?.count ?? 0;
        return {
          emoji: e,
          count: wasReacted ? Math.max(0, curCount - 1) : curCount + 1,
          hasReacted: !wasReacted,
        };
      }
      return cur ?? { emoji: e, count: 0, hasReacted: false };
    }).filter((r) => r.count > 0);

    setOptimistic(next);
    reactToComment({ variables: { commentId, emoji } });
  }

  // Always show emojis that have reactions; on hover show all 4
  const hasAnyReaction = displayed.some((r) => r.count > 0);

  return (
    <div className={`reaction-bar${hasAnyReaction ? " reaction-bar--has-reactions" : ""}`} role="group" aria-label="Reactions">
      {EMOJI_ORDER.map((emoji) => {
        const r = reactionMap.get(emoji);
        const count = r?.count ?? 0;
        const reacted = r?.hasReacted ?? false;
        const visible = count > 0;

        return (
          <button
            key={emoji}
            className={`reaction-btn${reacted ? " reaction-btn--active" : ""}${visible ? " reaction-btn--visible" : ""}`}
            onClick={() => handleClick(emoji)}
            disabled={!isLoggedIn}
            aria-label={`${emoji} ${count} reaction${count !== 1 ? "s" : ""}${reacted ? ", you reacted" : ""}`}
            aria-pressed={reacted}
          >
            <span className="reaction-emoji">{emoji}</span>
            {count > 0 && <span className="reaction-count">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
