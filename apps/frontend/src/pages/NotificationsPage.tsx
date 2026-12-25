import "./NotificationsPage.css";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@apollo/client/react";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { ListSkeleton } from "../components/ListSkeleton";
import { Navbar } from "../components/Navbar";
import { MARK_ALL_NOTIFICATIONS_READ, MARK_NOTIFICATION_READ } from "../graphql/mutations";
import { GET_MY_NOTIFICATIONS, GET_UNREAD_COUNT } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { relativeTime } from "../lib/format";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string;
  link?: string | null;
  readAt?: string | null;
  createdAt: string;
};

/** What a notification is about. The icon and color tell them apart in the list. */
const KINDS = [
  {
    id: "comments", label: "Comments", hue: "hue-0", types: ["COMMENT", "REPLY", "MENTION"],
    about: "Somebody comments on your problem, replies to you or mentions you.",
    icon: "M3 4.5h14v9H9l-4 3.5v-3.5H3z",
  },
  {
    id: "ideas", label: "Votes and ideas", hue: "hue-2", types: ["PROBLEM_VOTED", "IDEA_POSTED", "IDEA_VOTED", "BEST_IDEA"],
    about: "Your problem gets a vote or an idea, or your idea is picked.",
    icon: "M10 4l6.5 11h-13z",
  },
  {
    id: "projects", label: "Projects", hue: "hue-1", types: ["JOIN_REQUEST", "JOIN_ACCEPTED", "JOIN_REJECTED", "PROJECT_FOLLOWED", "PROJECT_UPDATE", "WAITLIST_JOINED", "PAY_INTENT"],
    about: "Somebody joins your waitlist, would pay or asks to work with you.",
    icon: "M10 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 16.5c.6-3 3-4.5 6-4.5s5.4 1.5 6 4.5",
  },
];

function kindOf(type: string) {
  return KINDS.find((k) => k.types.includes(type)) ?? KINDS[2];
}

function KindIcon({ kind }: { kind: (typeof KINDS)[number] }) {
  return <span className={`notif-icon ${kind.hue}`} aria-hidden="true"><svg viewBox="0 0 20 20"><path d={kind.icon} /></svg></span>;
}

function dayLabel(iso: string) {
  const day = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (day.toDateString() === today.toDateString()) return "Today";
  if (day.toDateString() === yesterday.toDateString()) return "Yesterday";
  return day.toLocaleDateString("en-US", { month: "long", day: "numeric" });
}

function groupByDay(notifications: Notification[]) {
  const groups = new Map<string, Notification[]>();
  for (const n of notifications) {
    const label = dayLabel(n.createdAt);
    groups.set(label, [...(groups.get(label) ?? []), n]);
  }
  return [...groups];
}

/** Today and yesterday are in the heading, so the row only needs the hour. */
function timeLabel(iso: string) {
  return Date.now() - Date.parse(iso) < 3_600_000 ? relativeTime(iso) : new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function NotificationsPage() {
  usePageTitle("Notifications");
  const [params, setParams] = useSearchParams();
  const { data, loading, error, refetch } = useQuery<{ myNotifications: Notification[] }>(GET_MY_NOTIFICATIONS, { variables: { limit: 50 }, fetchPolicy: "cache-and-network" });
  const refetchQueries = [{ query: GET_UNREAD_COUNT }, { query: GET_MY_NOTIFICATIONS, variables: { limit: 50 } }];
  const [markRead] = useMutation(MARK_NOTIFICATION_READ, { refetchQueries });
  const [markAll, { loading: marking }] = useMutation(MARK_ALL_NOTIFICATIONS_READ, { refetchQueries });

  const all = data?.myNotifications ?? [];
  const unread = all.filter((n) => !n.readAt);
  const filters = [
    { id: "", label: "All", items: all },
    { id: "unread", label: "Unread", items: unread },
    ...KINDS.map((k) => ({ id: k.id, label: k.label, items: all.filter((n) => kindOf(n.type) === k) })),
  ].filter((f) => f.id === "" || f.items.length > 0);
  const filter = filters.find((f) => f.id === params.get("show")) ?? filters[0];

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <header className="page-head row-split">
          <h1 className="page-title page-title--large">Notifications</h1>
          {unread.length > 0 && <Button variant="outlined" onClick={() => markAll()} loading={marking}>Mark all as read</Button>}
        </header>

        {loading && !data ? (
          <ListSkeleton rows={5} />
        ) : error && !data ? (
          <EmptyState title="Notifications did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => { refetch(); } }} />
        ) : all.length === 0 ? (
          <>
            <EmptyState
              title="Nothing yet"
              description="Post a problem or start a project, and you hear here when people respond."
              action={<Button to="/post">Post a problem</Button>}
            />
            <section className="page-section">
              <h2 className="page-section-title">What you will hear about</h2>
              <ul className="notif-kinds">
                {KINDS.map((k) => <li key={k.id}><KindIcon kind={k} /><h3>{k.label}</h3><p>{k.about}</p></li>)}
              </ul>
            </section>
          </>
        ) : (
          <>
            <div className="tabs" role="group" aria-label="Which notifications">
              {filters.map((f) => (
                <button key={f.id} type="button" className="tab" aria-pressed={f === filter} onClick={() => setParams(f.id ? { show: f.id } : {}, { replace: true })}>
                  {f.label}<span className="tab-count">{f.items.length}</span>
                </button>
              ))}
            </div>
            {groupByDay(filter.items).map(([label, items]) => (
              <section key={label} className="notif-day">
                <h2>{label}</h2>
                <div className="problem-list">
                  {items.map((n) => {
                    const read = () => { if (!n.readAt) markRead({ variables: { id: n.id } }); };
                    return (
                      <article key={n.id} className={`notif${n.readAt ? "" : " is-new"}`}>
                        <KindIcon kind={kindOf(n.type)} />
                        <div>
                          <h3>{n.link ? <Link to={n.link} onClick={read}>{n.title}</Link> : n.title}{!n.readAt && <span className="sr-only"> (unread)</span>}</h3>
                          {n.body && <p className="clamp-2">{n.body}</p>}
                        </div>
                        <div className="notif-side">
                          {!n.readAt && <button type="button" className="text-btn" onClick={read}>Mark as read</button>}
                          <time dateTime={n.createdAt}>{timeLabel(n.createdAt)}</time>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
