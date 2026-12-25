import { useState, useRef, KeyboardEvent } from "react";
import "./TagPicker.css";
import { CloseIcon } from "./CloseIcon";

const SUGGESTIONS = [
  "saas", "b2b", "b2c", "mobile", "web", "api", "automation",
  "analytics", "ai", "productivity", "workflow", "collaboration",
  "communication", "design", "devtools", "e-commerce", "fintech",
  "health", "education", "marketplace", "onboarding", "mvp",
  "validation", "founders", "builders", "community", "open-source",
];

const MAX_TAGS = 8;

function normalizeTag(raw: string): string {
  return raw.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9\-]/g, "");
}

interface TagPickerProps {
  value: string[];
  onChange: (tags: string[]) => void;
}

export function TagPicker({ value, onChange }: TagPickerProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = SUGGESTIONS.filter(
    (s) => !value.includes(s) && s.includes(input.toLowerCase().trim())
  ).slice(0, 12);

  function addTag(raw: string) {
    const tag = normalizeTag(raw);
    if (!tag || value.includes(tag) || value.length >= MAX_TAGS) return;
    onChange([...value, tag]);
    setInput("");
  }

  function removeTag(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (input.trim()) addTag(input);
    } else if (e.key === "Backspace" && !input && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  }

  return (
    <div className="tag-picker">
      <div
        className="tag-picker-field"
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((tag) => (
          <span key={tag} className="tag-picker-chip">
            {tag}
            <button
              type="button"
              className="tag-picker-chip-remove"
              onClick={(e) => { e.stopPropagation(); removeTag(tag); }}
              aria-label={`Remove ${tag}`}
            >
              <CloseIcon />
            </button>
          </span>
        ))}
        {value.length < MAX_TAGS && (
          <input
            ref={inputRef}
            className="tag-picker-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => { if (input.trim()) addTag(input); }}
            placeholder={value.length === 0 ? "Type a tag and press Enter" : ""}
            aria-label="Add tag"
          />
        )}
      </div>
      {suggestions.length > 0 && (
        <div className="tag-picker-suggestions">
          <span className="tag-picker-suggestions-label">Suggestions</span>
          <div className="tag-picker-suggestions-list">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="tag-picker-suggestion"
                onClick={() => addTag(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      <span className="form-hint">{value.length} of {MAX_TAGS} tags. Press Enter or comma to add one.</span>
    </div>
  );
}
