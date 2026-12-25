import { hueClass } from "../lib/format";

type Props = { name: string; size?: "sm" | "md" | "lg" | "xl"; square?: boolean; label?: string };

/** Round for people, square for projects. The color comes from the name, so it never changes. */
export function Avatar({ name, size = "md", square = false, label }: Props) {
  const words = name.trim().split(/\s+/);
  const initials = (words[0]?.[0] ?? "?") + (words.length > 1 ? words[words.length - 1][0] : "");
  return (
    <span
      className={`avatar avatar--${size}${square ? " avatar--square" : ""} ${hueClass(name)}`}
      {...(label ? { role: "img", "aria-label": label, title: label } : { "aria-hidden": true })}
    >
      {initials.toUpperCase()}
    </span>
  );
}
