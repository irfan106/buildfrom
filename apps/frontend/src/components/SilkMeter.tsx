import "./SilkMeter.css";
import { useId } from "react";
import { getScoreTier } from "./ValidationScoreBadge";

/** The ribbon's colors as an SVG stroke. `width` pins the colors to the full scale, so a short bar stays blue. */
export function SilkGradient({ id, width }: { id: string; width?: number }) {
  return (
    <linearGradient id={id} {...(width ? { gradientUnits: "userSpaceOnUse", x1: 0, x2: width, y1: 0, y2: 0 } : {})}>
      <stop stopColor="#1b4dff" /><stop offset=".6" stopColor="#ff5d47" /><stop offset="1" stopColor="#ffb03d" />
    </linearGradient>
  );
}

/** A bar for comparing one number with the biggest one. Put the number itself next to it. */
export function SilkMeter({ value, max }: { value: number; max: number }) {
  const id = useId();
  const length = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <svg className="meter" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true">
      <defs><SilkGradient id={id} width={100} /></defs>
      <line className="meter-track" x1="0" x2="100" y1=".5" y2=".5" />
      {length > 0 && <line className="meter-value" x1="0" x2={length} y1=".5" y2=".5" stroke={`url(#${id})`} />}
    </svg>
  );
}

/** A validation score from 0 to 100 on a half circle. */
export function ScoreArc({ score }: { score: number }) {
  const id = useId();
  const half = "M8 60a52 52 0 0 1 104 0";
  return (
    <span className="score-arc">
      <svg viewBox="0 0 120 64" aria-hidden="true">
        <defs><SilkGradient id={id} width={120} /></defs>
        <path className="score-arc-track" d={half} />
        {score > 0 && <path d={half} pathLength={100} strokeDasharray={`${score} 200`} stroke={`url(#${id})`} />}
      </svg>
      <strong>{score}</strong>
      <small>{getScoreTier(score).label}</small>
    </span>
  );
}

const COLUMNS = 26;
const STEP = 10;

/** One dot for each person, or for every `per` people when there are too many to draw. */
export function PeopleDots({ count, per, tone }: { count: number; per: number; tone: "blue" | "coral" | "amber" }) {
  const id = useId();
  const dots = Math.ceil(count / per);
  if (dots === 0) return null;
  const fullRows = Math.floor(dots / COLUMNS);
  const rest = dots % COLUMNS;
  return (
    <svg className={`dots dots--${tone}`} viewBox={`0 0 ${COLUMNS * STEP} ${(fullRows + (rest ? 1 : 0)) * STEP}`} aria-hidden="true">
      <pattern id={id} width={STEP} height={STEP} patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="3.1" fill="currentColor" /></pattern>
      <rect width={COLUMNS * STEP} height={fullRows * STEP} fill={`url(#${id})`} />
      <rect y={fullRows * STEP} width={rest * STEP} height={STEP} fill={`url(#${id})`} />
    </svg>
  );
}
