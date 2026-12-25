import "./Select.css";
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
  /** Second line that explains the choice */
  hint?: string;
  /** Shown on the right, for filters */
  count?: number;
  /** Options that follow each other with the same group share a heading */
  group?: string;
};

type Props<T extends string> = {
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  /** Pair with a <label htmlFor>. Use ariaLabel where there is no visible label. */
  id?: string;
  ariaLabel?: string;
};

const GAP = 6;
const EDGE = 12;
const MAX_HEIGHT = 360;

/** Dropdown. Focus stays on the button, and the list opens in the top layer so dialogs do not cut it off. */
export function Select<T extends string>({ value, options, onChange, id, ariaLabel }: Props<T>) {
  const listId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const selected = Math.max(0, options.findIndex((o) => o.value === value));
  const optionId = (i: number) => `${listId}-${i}`;

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!open || !list) return;
    list.showPopover();

    function place(e?: Event) {
      const button = buttonRef.current;
      if (!button || !list || e?.target === list) return;
      const { clientWidth, clientHeight } = document.documentElement;
      const box = button.getBoundingClientRect();
      if (box.bottom < 0 || box.top > clientHeight) { setOpen(false); return; }
      const below = clientHeight - box.bottom - GAP - EDGE;
      const above = box.top - GAP - EDGE;
      const up = below < Math.min(list.scrollHeight, 240) && above > below;
      list.style.minWidth = `${box.width}px`;
      list.style.maxHeight = `${Math.min(MAX_HEIGHT, up ? above : below)}px`;
      list.style.left = `${Math.max(EDGE, Math.min(box.left, clientWidth - Math.max(list.offsetWidth, box.width) - EDGE))}px`;
      list.style.top = up ? "auto" : `${box.bottom + GAP}px`;
      list.style.bottom = up ? `${window.innerHeight - box.top + GAP}px` : "auto";
    }

    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  function show(at = selected) {
    buttonRef.current?.focus();
    setActive(at);
    setOpen(true);
  }

  function choose(i: number) {
    setOpen(false);
    const option = options[i];
    if (option && option.value !== value) onChange(option.value);
  }

  /** Typing jumps to the option that starts with those letters. One letter pressed again moves to the next match. */
  function jumpTo(key: string) {
    const now = Date.now();
    const text = now - typed.current.at < 700 ? typed.current.text + key : key;
    typed.current = { text, at: now };
    const repeated = [...text].every((c) => c === text[0]);
    const query = repeated ? text[0] : text;
    const from = (open ? active : selected) + (repeated ? 1 : 0);
    for (let step = 0; step < options.length; step++) {
      const i = (from + step) % options.length;
      if (options[i].label.toLowerCase().replace(/^[^a-z0-9]+/, "").startsWith(query)) { show(i); return; }
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    const last = options.length - 1;
    if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      jumpTo(e.key.toLowerCase());
      return;
    }
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); }
      return;
    }
    if (e.key === "Tab") { setOpen(false); return; }
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive(Math.min(last, active + 1)),
      ArrowUp: () => setActive(Math.max(0, active - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => setOpen(false),
    };
    const move = moves[e.key];
    if (move) { e.preventDefault(); move(); }
  }

  return (
    <>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        className="form-input select"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? optionId(active) : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        <span className="select-value">{options[selected]?.label}</span>
        <svg className="select-arrow" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
      </button>
      {open && (
        // Keeping the press from moving focus lets the click land before the list closes
        <div ref={listRef} id={listId} popover="manual" role="listbox" aria-label={ariaLabel ?? "Options"} className="select-list" onMouseDown={(e) => e.preventDefault()}>
          {options.map((o, i) => (
            <Fragment key={o.value}>
              {o.group && o.group !== options[i - 1]?.group && <div className="select-group" role="presentation">{o.group}</div>}
              <div
                id={optionId(i)}
                role="option"
                aria-selected={i === selected}
                className={`select-option${i === active ? " is-active" : ""}`}
                onPointerMove={() => { if (i !== active) setActive(i); }}
                onClick={() => choose(i)}
              >
                <span className="select-option-text">
                  {o.label}
                  {o.hint && <span className="select-option-hint">{o.hint}</span>}
                </span>
                {o.count !== undefined && <span className="select-option-count">{o.count}</span>}
                <svg className="select-check" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="m2.5 7.5 3 3 6-7" /></svg>
              </div>
            </Fragment>
          ))}
        </div>
      )}
    </>
  );
}
