import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@apollo/client/react";
import { useToast } from "../context/ToastContext";
import { FOLLOW_PROJECT, UNFOLLOW_PROJECT } from "../graphql/mutations";

type Props = {
  projectId: string;
  isFollowing: boolean;
  /** Leave out where the count already shows nearby */
  followerCount?: number;
  isLoggedIn: boolean;
  isBuilder: boolean;
  onUnfollowed?: () => void;
};

export function FollowProjectButton({ projectId, isFollowing: initFollowing, followerCount, isLoggedIn, isBuilder, onUnfollowed }: Props) {
  const { showToast } = useToast();
  const [following, setFollowing] = useState(initFollowing);
  const [count, setCount] = useState(followerCount ?? 0);

  const [follow, { loading: following_ }] = useMutation(FOLLOW_PROJECT);
  const [unfollow, { loading: unfollowing }] = useMutation(UNFOLLOW_PROJECT);
  const busy = following_ || unfollowing;

  if (!isLoggedIn) {
    return (
      <span className="follower-count-row">
        {followerCount !== undefined && <span className="follower-count">{count} {count === 1 ? "follower" : "followers"}</span>}
        <Link to={`/login?next=/projects/${projectId}`} className="follow-btn">Follow</Link>
      </span>
    );
  }

  if (isBuilder) {
    return followerCount === undefined ? null : (
      <span className="follower-count">{count} {count === 1 ? "follower" : "followers"}</span>
    );
  }

  async function toggle() {
    const wasFollowing = following;
    setFollowing(!wasFollowing);
    setCount((c) => c + (wasFollowing ? -1 : 1));
    try {
      if (wasFollowing) {
        await unfollow({ variables: { projectId } });
        onUnfollowed?.();
      } else {
        await follow({ variables: { projectId } });
      }
    } catch (err) {
      setFollowing(wasFollowing);
      setCount((c) => c + (wasFollowing ? 1 : -1));
      showToast(err instanceof Error ? err.message : "Action failed", "error");
    }
  }

  return (
    <span className="follower-count-row">
      {followerCount !== undefined && <span className="follower-count">{count} {count === 1 ? "follower" : "followers"}</span>}
      <button
        className={`follow-btn${following ? " following" : ""}`}
        onClick={toggle}
        disabled={busy}
        aria-pressed={following}
        aria-label={following ? "Unfollow project" : "Follow project"}
      >
        {following ? "Following" : "Follow"}
      </button>
    </span>
  );
}
