import { PRICE_LABELS } from "./PayIntentBadge";

type PayIntent = {
  id: string;
  priceWillingness: string | null;
  note: string | null;
  createdAt: string;
  user: { id: string; displayName: string };
};

type Props = { intents: PayIntent[] };

export function PayIntentTable({ intents }: Props) {
  return (
    <div className="analytics-table-card">
      <div className="analytics-table-header">
        <span className="analytics-table-title">Pay intents</span>
        <span className="analytics-table-count">{intents.length} total</span>
      </div>

      {intents.length === 0 ? (
        <p className="analytics-table-empty">No pay intents yet.</p>
      ) : (
        <table className="builder-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Price range</th>
              <th>Note</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {intents.map((intent) => (
              <tr key={intent.id}>
                <td>{intent.user.displayName}</td>
                <td>
                  {intent.priceWillingness ? (
                    <span className="price-pill">
                      {PRICE_LABELS[intent.priceWillingness] ?? intent.priceWillingness}
                    </span>
                  ) : (
                    <span className="builder-table-muted">Not specified</span>
                  )}
                </td>
                <td className="builder-table-note">
                  {intent.note ?? <span className="builder-table-muted">—</span>}
                </td>
                <td className="builder-table-muted">
                  {new Date(intent.createdAt).toLocaleDateString("en-US", {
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
