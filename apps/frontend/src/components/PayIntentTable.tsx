import { Link } from "react-router-dom";
import { shortDate, plural } from "../lib/format";
import { PRICE_LABELS } from "./PayIntentBadge";

export type PayIntent = {
  id: string;
  priceWillingness: string | null;
  note: string | null;
  createdAt: string;
  user: { id: string; displayName: string };
};

const NO_PRICE = "No price given";

/** What people would pay as bars, then each of them with their note. */
export function PayIntentTable({ intents }: { intents: PayIntent[] }) {
  const prices = [...Object.entries(PRICE_LABELS), ["", NO_PRICE]]
    .map(([value, label]) => ({ label, count: intents.filter((i) => (i.priceWillingness ?? "") === value).length }));
  const most = Math.max(...prices.map((p) => p.count));

  return (
    <>
      <section className="panel analytics-prices" aria-labelledby="prices-title">
        <div>
          <h2 className="page-section-title" id="prices-title">What they would pay</h2>
          <p className="detail-note">Counted from {plural(intents.length, "person", "people")} who said they would pay for this.</p>
        </div>
        <ul>
          {prices.map((p) => (
            <li key={p.label}>
              <span>{p.label}</span>
              <svg className="meter" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true">
                <line className="meter-track" x1="0" x2="100" y1=".5" y2=".5" />
                {p.count > 0 && <line x1="0" x2={(p.count / most) * 100} y1=".5" y2=".5" />}
              </svg>
              <b>{p.count}</b>
            </li>
          ))}
        </ul>
      </section>
      <div className="problem-list">
        <table className="people-table">
          <thead><tr><th scope="col">Name</th><th scope="col">Price</th><th scope="col">Note</th><th scope="col">Date</th></tr></thead>
          <tbody>
            {intents.map((intent) => (
              <tr key={intent.id}>
                <td><Link to={`/profile/${intent.user.id}`}>{intent.user.displayName}</Link></td>
                <td>{intent.priceWillingness ? PRICE_LABELS[intent.priceWillingness] ?? intent.priceWillingness : NO_PRICE}</td>
                <td className="people-note">{intent.note}</td>
                <td>{shortDate(intent.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
