import { useState, useEffect } from "react";
import { ProjectUpdateCard, ProjectUpdate } from "./ProjectUpdateCard";

type Props = {
  updates: ProjectUpdate[];
  currentUserId: string | null;
};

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
    return <p className="detail-note">No updates yet. Follow the project to hear about the first one.</p>;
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
