import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { AccountNav } from "../components/AccountNav";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProjectDemandRow, ProjectDemandSkeleton, type TopProject } from "../components/ProjectDemandRow";
import { ProjectSuggestions } from "../components/Suggestions";
import { useToast } from "../context/ToastContext";
import { LEAVE_WAITLIST } from "../graphql/mutations";
import { GET_MY_WAITLIST_ENTRIES } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { shortDate } from "../lib/format";

type WaitlistEntry = { id: string; projectId: string; email: string; createdAt: string; project: TopProject };

export function MyWaitlistsPage() {
  usePageTitle("Waitlists");
  const { showToast } = useToast();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const { data, loading, error, refetch } = useQuery<{ myWaitlistEntries: WaitlistEntry[] }>(GET_MY_WAITLIST_ENTRIES, { fetchPolicy: "cache-and-network" });
  const [leaveWaitlist, { loading: leaving }] = useMutation(LEAVE_WAITLIST, {
    refetchQueries: [{ query: GET_MY_WAITLIST_ENTRIES }],
  });

  async function handleLeave(entry: WaitlistEntry) {
    try {
      await leaveWaitlist({ variables: { projectId: entry.projectId } });
      showToast(`You left the waitlist for ${entry.project.title}.`, "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Could not leave the waitlist. Try again.", "error");
    } finally {
      setConfirmId(null);
    }
  }

  const entries = data?.myWaitlistEntries ?? [];

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <AccountNav />
        <header className="page-head">
          <h1 className="page-title page-title--large">Waitlists</h1>
          <p className="page-lede">Products you want to use. The builder has the email you signed up with.</p>
        </header>

        {loading && !data ? (
          <ProjectDemandSkeleton rows={2} />
        ) : error && !data ? (
          <EmptyState title="Your waitlists did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => { refetch(); } }} />
        ) : entries.length === 0 ? (
          <>
            <EmptyState
              title="You are not on a waitlist"
              description="Joining one shows the builder that somebody wants the thing. It counts for half of a project's score."
              action={<Button to="/discover">Browse projects</Button>}
            />
            <ProjectSuggestions />
          </>
        ) : (
          <div className="problem-list">
            {entries.map((entry) => (
              <ProjectDemandRow
                key={entry.id}
                project={entry.project}
                foot={confirmId === entry.id ? (
                  <>
                    <span>Give up your place?</span>
                    <Button destructive size="sm" onClick={() => handleLeave(entry)} loading={leaving}>Leave waitlist</Button>
                    <Button variant="outlined" size="sm" onClick={() => setConfirmId(null)}>Stay</Button>
                  </>
                ) : (
                  <>
                    <Button variant="outlined" size="sm" onClick={() => setConfirmId(entry.id)} aria-label={`Leave the waitlist for ${entry.project.title}`}>Leave</Button>
                    <span>You joined {shortDate(entry.createdAt)} as {entry.email}</span>
                  </>
                )}
              />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
