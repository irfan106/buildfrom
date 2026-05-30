type WaitlistEntry = {
  id: string;
  email: string;
  source: string;
  createdAt: string;
};

type Props = { entries: WaitlistEntry[] };

const SOURCE_LABELS: Record<string, string> = {
  PROJECT_PAGE: "Project page",
  ACTIVITY_FEED: "Activity feed",
  OTHER: "Other",
};

export function WaitlistTable({ entries }: Props) {
  return (
    <div className="analytics-table-card">
      <div className="analytics-table-header">
        <span className="analytics-table-title">Waitlist signups</span>
        <span className="analytics-table-count">{entries.length} total</span>
      </div>

      {entries.length === 0 ? (
        <p className="analytics-table-empty">No signups yet.</p>
      ) : (
        <table className="builder-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Source</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td>{entry.email}</td>
                <td>
                  <span className="source-pill">
                    {SOURCE_LABELS[entry.source] ?? entry.source}
                  </span>
                </td>
                <td className="builder-table-muted">
                  {new Date(entry.createdAt).toLocaleDateString("en-US", {
                    month: "short", day: "numeric", year: "numeric",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
