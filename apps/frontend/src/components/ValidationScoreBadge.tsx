type ScoreTier = "early" | "validating" | "strong" | "top";

export function getScoreTier(score: number): { tier: ScoreTier; label: string } {
  if (score <= 30) return { tier: "early", label: "Early signal" };
  if (score <= 60) return { tier: "validating", label: "Some demand" };
  if (score <= 85) return { tier: "strong", label: "Strong demand" };
  return { tier: "top", label: "Very strong demand" };
}
