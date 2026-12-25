import "./DailyBars.css";
import { useState } from "react";
import { plural } from "../lib/format";

type Props = {
  title: string;
  /** Everything so far, not only the days drawn */
  total: number;
  /** What one of them is called: "signup" */
  unit: string;
  days: { date: string; count: number }[];
};

const STEP = 10;
const BAR = 7;
const HEIGHT = 64;

function dayName(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** A total with one bar for each day. Point at a bar to read its day. */
export function DailyBars({ title, total, unit, days }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const most = Math.max(1, ...days.map((d) => d.count));
  const recent = days.reduce((sum, d) => sum + d.count, 0);
  const day = picked === null ? null : days[picked];
  const width = Math.max(1, days.length * STEP - (STEP - BAR));

  return (
    <section className="daily">
      <h2>{title}</h2>
      <strong>{total.toLocaleString("en-US")}</strong>
      <p>
        {day
          ? <><b>{plural(day.count, unit)}</b> on {dayName(day.date)}</>
          : recent > 0 ? <><b>{recent.toLocaleString("en-US")} new</b> in {days.length} days</> : `Nothing new in ${days.length} days`}
      </p>
      <svg viewBox={`0 0 ${width} ${HEIGHT}`} role="img" aria-label={`${title}: ${plural(recent, unit)} in the last ${days.length} days, at most ${most} in a day`} onPointerLeave={() => setPicked(null)}>
        {days.map((d, i) => {
          const height = (d.count / most) * (HEIGHT - 6);
          return (
            <g key={d.date} onPointerEnter={() => setPicked(i)}>
              <rect className="daily-hit" x={i * STEP} width={STEP} height={HEIGHT} />
              {/* A bar starts below the edge, so only its top is round */}
              {d.count > 0
                ? <rect className="daily-bar" x={i * STEP} y={HEIGHT - height} width={BAR} height={height + 4} rx="2" />
                : <rect className="daily-track" x={i * STEP} y={HEIGHT - 3} width={BAR} height="3" rx="1.5" />}
            </g>
          );
        })}
      </svg>
      {days.length > 1 && <div className="daily-dates"><span>{dayName(days[0].date)}</span><span>{dayName(days[days.length - 1].date)}</span></div>}
    </section>
  );
}
