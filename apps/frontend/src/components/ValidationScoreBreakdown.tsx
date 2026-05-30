import { ValidationScoreBadge } from "./ValidationScoreBadge";

export type ScoreBreakdown = {
  total: number;
  voteScore: number;
  waitlistScore: number;
  engagementScore: number;
  inputs: {
    voteCount: number;
    waitlistCount: number;
    followerCount: number;
    commentCount: number;
    payIntentCount: number;
  };
};

type Props = {
  breakdown: ScoreBreakdown;
  open: boolean;
  onToggle: () => void;
};

const BARS: { key: keyof Omit<ScoreBreakdown, "total" | "inputs">; label: string; weight: string }[] = [
  { key: "voteScore", label: "Votes", weight: "30%" },
  { key: "waitlistScore", label: "Waitlist signups", weight: "50%" },
  { key: "engagementScore", label: "Engagement", weight: "20%" },
];

function barTier(score: number) {
  if (score <= 30) return "early";
  if (score <= 60) return "validating";
  if (score <= 85) return "strong";
  return "top";
}

export function ValidationScoreBreakdown({ breakdown, open, onToggle }: Props) {
  return (
    <div className="score-breakdown">
      <button
        type="button"
        className="score-breakdown-toggle"
        onClick={onToggle}
        aria-expanded={open}
      >
        <ValidationScoreBadge score={breakdown.total} />
        <span className="score-breakdown-toggle-hint">
          {open ? "▴ Hide breakdown" : "▾ Score breakdown"}
        </span>
      </button>

      {open && (
        <div className="score-breakdown-content">
          {BARS.map(({ key, label, weight }) => {
            const val = breakdown[key];
            const tier = barTier(val);
            return (
              <div key={key} className="score-bar-row">
                <div className="score-bar-header">
                  <span className="score-bar-name">{label}</span>
                  <span className="score-bar-weight">{weight}</span>
                </div>
                <span className="score-bar-value">{val}/100</span>
                <div className="score-bar-track">
                  <div
                    className={`score-bar-fill score-bar-fill--${tier}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
