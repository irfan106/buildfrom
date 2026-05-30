type ScoreTier = "early" | "validating" | "strong" | "top";

function getTier(score: number): { tier: ScoreTier; label: string } {
  if (score <= 30) return { tier: "early", label: "Early signal" };
  if (score <= 60) return { tier: "validating", label: "Validating" };
  if (score <= 85) return { tier: "strong", label: "Strong demand" };
  return { tier: "top", label: "Highly validated" };
}

type Props = {
  score: number;
  variant?: "pill" | "gauge";
};

export function ValidationScoreBadge({ score, variant = "pill" }: Props) {
  const { tier, label } = getTier(score);

  if (variant === "gauge") {
    const r = 32;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - score / 100);
    return (
      <div className={`score-gauge score-gauge--${tier}`}>
        <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden="true">
          <circle cx="44" cy="44" r={r} className="score-gauge-track" />
          <circle
            cx="44" cy="44" r={r}
            className={`score-gauge-fill score-gauge-fill--${tier}`}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform="rotate(-90 44 44)"
          />
        </svg>
        <div className={`score-gauge-label score-gauge-label--${tier}`} aria-label={`Score ${score}, ${label}`}>
          <span className="score-gauge-number">{score}</span>
          <span className="score-gauge-tier">{label}</span>
        </div>
      </div>
    );
  }

  return (
    <span className={`score-badge score-badge--${tier}`} aria-label={`Validation score ${score}: ${label}`}>
      <span className="score-badge__number">{score}</span>
      {label}
    </span>
  );
}
