import { Link } from "react-router-dom";

type MentionUser = { id: string; displayName: string };

type Props = {
  text: string;
  mentions?: MentionUser[];
};

function buildMentionMap(mentions: MentionUser[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const m of mentions) {
    // key = normalized: lowercase, no spaces
    map.set(m.displayName.replace(/\s+/g, "").toLowerCase(), m.id);
    // also try first word
    const first = m.displayName.split(" ")[0].toLowerCase();
    if (!map.has(first)) map.set(first, m.id);
  }
  return map;
}

export function MentionText({ text, mentions = [] }: Props) {
  if (mentions.length === 0) return <>{text}</>;

  const mentionMap = buildMentionMap(mentions);
  // Split on @word boundaries (word = alphanumeric + - + _)
  const parts = text.split(/(@[\w-]+)/g);

  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("@")) {
          const handle = part.slice(1).toLowerCase();
          const userId = mentionMap.get(handle);
          if (userId) {
            return (
              <Link
                key={i}
                to={`/profile/${userId}`}
                className="mention-link"
                onClick={(e) => e.stopPropagation()}
              >
                {part}
              </Link>
            );
          }
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}
