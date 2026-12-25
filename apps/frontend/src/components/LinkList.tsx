/** "https://www.npmjs.com/package/x/" reads as "npmjs.com/package/x". */
function readable(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function LinkList({ links }: { links: string[] }) {
  if (links.length === 0) return null;
  return (
    <div className="update-links">
      {links.map((url) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{readable(url)}</a>)}
    </div>
  );
}
