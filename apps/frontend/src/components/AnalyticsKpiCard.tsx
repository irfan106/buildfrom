type Props = {
  label: string;
  value: number | string;
  subtext?: string;
  subtextType?: "up" | "neutral";
};

export function AnalyticsKpiCard({ label, value, subtext, subtextType = "neutral" }: Props) {
  return (
    <div className="kpi-card">
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{value}</span>
      {subtext && (
        <span className={`kpi-subtext kpi-subtext--${subtextType}`}>{subtext}</span>
      )}
    </div>
  );
}
