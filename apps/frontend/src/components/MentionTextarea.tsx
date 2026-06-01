import "./MentionTextarea.css";
import { useState, useRef, useCallback } from "react";
import { useQuery } from "@apollo/client/react";
import { SEARCH_USERS } from "../graphql/queries";

export type MentionUser = { id: string; displayName: string };

type Props = {
  value: string;
  onChange: (value: string) => void;
  onMentionsChange: (users: MentionUser[]) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  autoFocus?: boolean;
};

const MENTION_RE = /@([\w-]*)$/;

export function MentionTextarea({
  value,
  onChange,
  onMentionsChange,
  placeholder,
  rows = 3,
  className,
  autoFocus,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [anchorPos, setAnchorPos] = useState(0);
  const [dropdownIndex, setDropdownIndex] = useState(0);
  // accumulated resolved mentions for this input session
  const resolvedMentions = useRef<Map<string, MentionUser>>(new Map());

  const { data } = useQuery(SEARCH_USERS, {
    variables: { query: mentionQuery ?? "", limit: 6 },
    skip: mentionQuery === null || mentionQuery.trim() === "",
  });
  const suggestions: MentionUser[] = (data as any)?.searchUsers ?? [];

  const closeDrop = useCallback(() => {
    setMentionQuery(null);
    setDropdownIndex(0);
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const newVal = e.target.value;
    const cursor = e.target.selectionStart ?? newVal.length;
    onChange(newVal);

    const before = newVal.slice(0, cursor);
    const match = MENTION_RE.exec(before);
    if (match) {
      setMentionQuery(match[1]);
      setAnchorPos(cursor - match[0].length);
      setDropdownIndex(0);
    } else {
      closeDrop();
    }
  }

  function insertMention(user: MentionUser) {
    // Replace "@query" with "@CompactName" (no spaces)
    const handle = user.displayName.replace(/\s+/g, "");
    const before = value.slice(0, anchorPos);
    const after = value.slice(anchorPos + (mentionQuery?.length ?? 0) + 1); // +1 for @
    const inserted = `@${handle} `;
    const newVal = before + inserted + after;
    onChange(newVal);

    // Track resolved mention
    resolvedMentions.current.set(user.id, user);
    onMentionsChange(Array.from(resolvedMentions.current.values()));

    closeDrop();
    // Restore focus + move cursor after insertion
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        const pos = (before + inserted).length;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(pos, pos);
      }
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (mentionQuery !== null && suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setDropdownIndex((i) => Math.min(i + 1, suggestions.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setDropdownIndex((i) => Math.max(i - 1, 0));
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        insertMention(suggestions[dropdownIndex]);
        return;
      }
      if (e.key === "Escape") {
        closeDrop();
        return;
      }
    }
  }

  return (
    <div className="mention-field">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={() => setTimeout(closeDrop, 150)}
        placeholder={placeholder}
        rows={rows}
        className={className}
        autoFocus={autoFocus}
      />
      {mentionQuery !== null && suggestions.length > 0 && (
        <ul className="mention-dropdown" role="listbox" aria-label="Mention suggestions">
          {suggestions.map((u, i) => (
            <li
              key={u.id}
              role="option"
              aria-selected={i === dropdownIndex}
              className={`mention-dropdown-item${i === dropdownIndex ? " is-active" : ""}`}
              onMouseDown={(e) => { e.preventDefault(); insertMention(u); }}
            >
              <span className="mention-dropdown-avatar" aria-hidden="true">
                {u.displayName[0].toUpperCase()}
              </span>
              <span className="mention-dropdown-name">{u.displayName}</span>
              <span className="mention-dropdown-at">@{u.displayName.replace(/\s+/g, "")}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
