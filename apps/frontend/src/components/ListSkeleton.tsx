/** Placeholder rows for pages built on `.list`. */
export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="list" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skel-stack">
          <div className="skeleton skel-line skel-line--lg skel-line--w-60" />
          <div className="skeleton skel-line skel-line--w-75" />
          <div className="skeleton skel-line skel-line--w-30" />
        </div>
      ))}
    </div>
  );
}
