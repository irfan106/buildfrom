import { useId } from "react";

/** The silk ribbon folded into a rising mark. */
export function LogoMark({ size = 28 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#1b4dff" />
          <stop offset=".6" stopColor="#ff5d47" />
          <stop offset="1" stopColor="#ffb03d" />
        </linearGradient>
      </defs>
      <path d="M4 25C4 12 12 4 26 4c0 5-2 8-6 9 3 1 4 3 4 5-5 0-7 2-7 7z" fill={`url(#${id})`} />
    </svg>
  );
}
