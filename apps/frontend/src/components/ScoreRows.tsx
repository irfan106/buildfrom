import "./ScoreRows.css";
import { plural } from "../lib/format";

export type ScoreBreakdown = {
  total: number;
  voteScore: number;
  waitlistScore: number;
  engagementScore: number;
  inputs: { voteCount: number; waitlistCount: number; followerCount: number; commentCount: number; payIntentCount: number };
};

/** Where the points of a validation score come from, in numbers. `ScoreParts` draws the same thing. */
export function ScoreRows({ breakdown }: { breakdown: ScoreBreakdown }) {
  const { inputs } = breakdown;
  const rows = [
    { label: "Waitlist", score: breakdown.waitlistScore, points: 50, from: plural(inputs.waitlistCount, "person", "people") },
    { label: "Votes", score: breakdown.voteScore, points: 30, from: `${plural(inputs.voteCount, "vote")} on the idea` },
    { label: "Activity", score: breakdown.engagementScore, points: 20, from: `${plural(inputs.followerCount, "follower")} and ${plural(inputs.commentCount, "comment")}` },
  ];
  return (
    <ul className="score-rows">
      {rows.map((r) => (
        <li key={r.label}>
          <b>{r.label}</b>
          <span>{Math.round((r.score * r.points) / 100)} of {r.points}</span>
          <span>{r.from}</span>
        </li>
      ))}
    </ul>
  );
}
