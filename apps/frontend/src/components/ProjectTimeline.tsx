import { useState, useEffect } from "react";
import { ProjectUpdateCard, ProjectUpdate } from "./ProjectUpdateCard";

type Props = {
  updates: ProjectUpdate[];
  currentUserId: string | null;
};

function TimelineSkeleton() {
  return (
    <div className="project-timeline">
      {[0, 1, 2].map((i) => (
        <div key={i} className="update-card skeleton-card">
          <div className="skel-line skel-line--lg skel-line--w-30" />
          <div className="skel-line skel-line--lg skel-line--w-75 skel-mt" />
          <div className="skel-line skel-line--w-full" />
          <div className="skel-line skel-line--w-60" />
        </div>
      ))}
    </div>
  );
}

export function ProjectTimeline({ updates, currentUserId }: Props) {
  const [items, setItems] = useState<ProjectUpdate[]>(updates);

  // Sync when parent adds a new update or Apollo refetches project
  useEffect(() => {
    setItems(updates);
  }, [updates]);

  function handleDeleted(id: string) {
    setItems((prev) => prev.filter((u) => u.id !== id));
  }

  function handleUpdated(updated: ProjectUpdate) {
    setItems((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  }

  if (items.length === 0) {
    return <p className="timeline-empty">No updates posted yet.</p>;
  }

  return (
    <div className="project-timeline">
      {items.map((u) => (
        <ProjectUpdateCard
          key={u.id}
          update={u}
          isAuthor={currentUserId === u.authorId}
          onDeleted={handleDeleted}
          onUpdated={handleUpdated}
        />
      ))}
    </div>
  );
}

export { TimelineSkeleton };
