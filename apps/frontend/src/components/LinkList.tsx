export function LinkList({ links }: { links: string[] }) {
  if (links.length === 0) return null;
  return (
    <div className="update-link-list">
      {links.map((url, i) => (
        <a
          key={i}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="update-link-row"
        >
          <span className="update-link-icon">🔗</span>
          <span className="update-link-text">{url}</span>
        </a>
      ))}
    </div>
  );
}
