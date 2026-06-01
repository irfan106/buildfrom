import "./NotificationsPage.css";
import { useQuery, useMutation } from "@apollo/client/react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { GET_MY_NOTIFICATIONS, GET_UNREAD_COUNT } from "../graphql/queries";
import { MARK_ALL_NOTIFICATIONS_READ, MARK_NOTIFICATION_READ } from "../graphql/mutations";

const TYPE_ICONS: Record<string, string> = {
  COMMENT:          "💬",
  REPLY:            "↩",
  JOIN_REQUEST:     "🤝",
  JOIN_ACCEPTED:    "✓",
  IDEA_VOTED:       "✦",
  PROJECT_FOLLOWED: "⭐",
  WAITLIST_JOINED:  "📋",
  PAY_INTENT:       "💳",
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function groupByDay(notifications: any[]): { label: string; items: any[] }[] {
  const groups: Record<string, any[]> = {};
  notifications.forEach((n) => {
    const d = new Date(n.createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    let label: string;
    if (d.toDateString() === today.toDateString()) label = "Today";
    else if (d.toDateString() === yesterday.toDateString()) label = "Yesterday";
    else label = d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
    if (!groups[label]) groups[label] = [];
    groups[label].push(n);
  });
  return Object.entries(groups).map(([label, items]) => ({ label, items }));
}

export function NotificationsPage() {
  const { data, loading, refetch } = useQuery(GET_MY_NOTIFICATIONS, { variables: { limit: 50 } });
  const [markRead] = useMutation(MARK_NOTIFICATION_READ, { refetchQueries: [{ query: GET_UNREAD_COUNT }] });
  const [markAll] = useMutation(MARK_ALL_NOTIFICATIONS_READ, {
    onCompleted: () => refetch(),
    refetchQueries: [{ query: GET_UNREAD_COUNT }],
  });

  const notifications: any[] = (data as any)?.myNotifications ?? [];
  const unread = notifications.filter((n: any) => !n.readAt).length;
  const groups = groupByDay(notifications);

  return (
    <>
      <Navbar />
      <div className="page-shell notif-shell">
        <div className="notif-header">
          <div>
            <span className="section-pill">Account</span>
            <h1 className="notif-heading">Notifications</h1>
            {unread > 0 && <p className="notif-sub">{unread} unread</p>}
          </div>
          {unread > 0 && (
            <Button variant="outlined" size="sm" onClick={() => markAll()}>
              Mark all read
            </Button>
          )}
        </div>

        {loading && (
          <div className="notif-loading">
            {[1, 2, 3, 4, 5].map((n) => <div key={n} className="notif-skeleton" />)}
          </div>
        )}

        {!loading && notifications.length === 0 && (
          <div className="notif-empty">
            <span className="notif-empty-icon">🔔</span>
            <h3>Nothing yet</h3>
            <p>You'll see comments, join requests, idea votes, and other activity here.</p>
            <Link to="/feed">Browse the feed →</Link>
          </div>
        )}

        {!loading && groups.map(({ label, items }) => (
          <section key={label} className="notif-group">
            <h2 className="notif-group-label">{label}</h2>
            <ul className="notif-list">
              {items.map((n: any) => (
                <li key={n.id}>
                  {n.link ? (
                    <Link
                      to={n.link}
                      className={`notif-item${n.readAt ? "" : " notif-item--unread"}`}
                      onClick={() => !n.readAt && markRead({ variables: { id: n.id } })}
                    >
                      <NotifContent n={n} />
                    </Link>
                  ) : (
                    <div
                      className={`notif-item${n.readAt ? "" : " notif-item--unread"}`}
                      onClick={() => !n.readAt && markRead({ variables: { id: n.id } })}
                    >
                      <NotifContent n={n} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Footer />
    </>
  );
}

function NotifContent({ n }: { n: any }) {
  return (
    <>
      {!n.readAt && <span className="notif-dot" aria-label="Unread" />}
      <span className="notif-icon">{TYPE_ICONS[n.type] ?? "🔔"}</span>
      <div className="notif-body">
        <span className="notif-title">{n.title}</span>
        <span className="notif-text">{n.body}</span>
      </div>
      <span className="notif-time">{timeAgo(n.createdAt)}</span>
    </>
  );
}
