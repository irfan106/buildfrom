export type TimePoint = {
  date: string;
  waitlistCount: number;
  payIntentCount: number;
  followerCount: number;
  voteCount: number;
};

type Props = { timeline: TimePoint[] };

const VW = 600;
const VH = 180;
const P = { t: 20, r: 20, b: 36, l: 44 };
const IW = VW - P.l - P.r;
const IH = VH - P.t - P.b;

function xAt(i: number, n: number): number {
  return n <= 1 ? P.l + IW / 2 : P.l + (i / (n - 1)) * IW;
}

function yAt(v: number, max: number): number {
  return P.t + IH - (max === 0 ? 0 : (v / max) * IH);
}

function polyPoints(vals: number[], max: number): string {
  return vals.map((v, i) => `${xAt(i, vals.length).toFixed(1)},${yAt(v, max).toFixed(1)}`).join(" ");
}

function areaPath(vals: number[], max: number): string {
  const n = vals.length;
  if (n === 0) return "";
  const x0 = xAt(0, n).toFixed(1);
  const xN = xAt(n - 1, n).toFixed(1);
  const bottom = (P.t + IH).toFixed(1);
  const pts = vals.map((v, i) => `${xAt(i, n).toFixed(1)},${yAt(v, max).toFixed(1)}`).join(" L ");
  return `M ${x0},${bottom} L ${pts} L ${xN},${bottom} Z`;
}

function formatDate(d: string): string {
  const parts = d.split("-");
  return `${parts[1]}/${parts[2]}`;
}

export function AnalyticsTimelineChart({ timeline }: Props) {
  const n = timeline.length;
  const waitlist = timeline.map((p) => p.waitlistCount);
  const payIntents = timeline.map((p) => p.payIntentCount);
  const maxVal = Math.max(1, ...waitlist, ...payIntents);

  const labelIndices = n >= 3
    ? [0, Math.floor((n - 1) / 2), n - 1]
    : Array.from({ length: n }, (_, i) => i);

  return (
    <div className="analytics-chart-card">
      <div className="analytics-chart-header">
        <p className="analytics-chart-title">Signups over time — last 30 days</p>
        <div className="analytics-chart-legend">
          <span className="analytics-legend-dot" style={{ background: "#c2a077" }} />
          <span className="analytics-legend-label">Waitlist</span>
          <span className="analytics-legend-dot" style={{ background: "#059669" }} />
          <span className="analytics-legend-label">Pay intents</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        width="100%"
        height="200"
        preserveAspectRatio="none"
        className="analytics-chart-svg"
        aria-label="Signups timeline chart"
      >
        <defs>
          <linearGradient id="wl-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c2a077" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#c2a077" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="pi-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Axis */}
        <line x1={P.l} y1={P.t + IH} x2={P.l + IW} y2={P.t + IH} stroke="#e6e2da" strokeWidth="1" />
        <line x1={P.l} y1={P.t} x2={P.l} y2={P.t + IH} stroke="#e6e2da" strokeWidth="1" />

        {/* Y labels */}
        <text x={P.l - 6} y={P.t + 4} textAnchor="end" fontSize="10" fill="#8c8c86">{maxVal}</text>
        <text x={P.l - 6} y={P.t + IH + 4} textAnchor="end" fontSize="10" fill="#8c8c86">0</text>

        {/* X labels */}
        {n > 0 && labelIndices.map((i) => (
          <text
            key={i}
            x={xAt(i, n)}
            y={P.t + IH + 18}
            textAnchor="middle"
            fontSize="10"
            fill="#8c8c86"
          >
            {formatDate(timeline[i].date)}
          </text>
        ))}

        {/* Area fills */}
        {n > 1 && <path d={areaPath(waitlist, maxVal)} fill="url(#wl-grad)" />}
        {n > 1 && <path d={areaPath(payIntents, maxVal)} fill="url(#pi-grad)" />}

        {/* Lines */}
        {n > 1 && (
          <polyline
            points={polyPoints(waitlist, maxVal)}
            fill="none"
            stroke="#c2a077"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}
        {n > 1 && (
          <polyline
            points={polyPoints(payIntents, maxVal)}
            fill="none"
            stroke="#059669"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Single-point dots */}
        {n === 1 && <circle cx={xAt(0, 1)} cy={yAt(waitlist[0], maxVal)} r="4" fill="#c2a077" />}
        {n === 1 && <circle cx={xAt(0, 1)} cy={yAt(payIntents[0], maxVal)} r="4" fill="#059669" />}

        {/* Empty state */}
        {n === 0 && (
          <text x={VW / 2} y={VH / 2} textAnchor="middle" fontSize="13" fill="#8c8c86">
            No data yet
          </text>
        )}
      </svg>
    </div>
  );
}
