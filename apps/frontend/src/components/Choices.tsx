import { useId } from "react";

type Option = { value: string; label: string; sub?: string; className?: string };

type Props = {
  label: string;
  hint?: string;
  required?: boolean;
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
};

/** Pick one or many. Options with a second line (`sub`) become boxes, the rest are pills. */
export function Choices({ label, hint, required = false, options, selected, onToggle }: Props) {
  const id = useId();
  const boxes = options.some((o) => o.sub);
  return (
    <div className="form-field">
      <span className="form-label" id={id}>
        {label}
        {required && <span className="form-required"> *</span>}
        {hint && <span className="form-label-hint"> {hint}</span>}
      </span>
      <div role="group" aria-labelledby={id} className={boxes ? "option-pills" : "category-pills"}>
        {options.map((o) => {
          const active = selected.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              className={`${boxes ? "option-pill" : "category-pill"}${active ? " active" : ""}`}
              aria-pressed={active}
              onClick={() => onToggle(o.value)}
            >
              {boxes ? (
                <><span className="option-pill-label">{o.label}</span><span className="option-pill-sub">{o.sub}</span></>
              ) : (
                <span className={o.className}>{o.label}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Adds the value, or takes it out if it is already there. */
export function toggled(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
