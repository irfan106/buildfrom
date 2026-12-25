import { shortDate } from "../lib/format";

export type WaitlistEntry = { id: string; email: string; source: string; createdAt: string };

export const SOURCE_LABELS: Record<string, string> = {
  PROJECT_PAGE: "Project page",
  ACTIVITY_FEED: "Project updates",
  OTHER: "Somewhere else",
};

export function WaitlistTable({ entries }: { entries: WaitlistEntry[] }) {
  return (
    <div className="problem-list">
      <table className="people-table">
        <thead><tr><th scope="col">Email</th><th scope="col">Signed up from</th><th scope="col">Date</th></tr></thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id}>
              <td>{entry.email}</td>
              <td>{SOURCE_LABELS[entry.source] ?? SOURCE_LABELS.OTHER}</td>
              <td>{shortDate(entry.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
