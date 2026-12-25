import "./Threads.css";
import { useId } from "react";
import { SilkGradient } from "./SilkMeter";

const MAX_THREADS = 120;

/** Silk with one thread for each person on a waitlist. Set its height where you use it. */
export function Threads({ count, className = "" }: { count: number; className?: string }) {
  const id = useId();
  const threads = Math.min(count, MAX_THREADS);
  return (
    <svg className={`threads ${className}`} viewBox="0 0 640 200" preserveAspectRatio="none" aria-hidden="true">
      <defs><SilkGradient id={id} width={640} /></defs>
      {Array.from({ length: threads }, (_, i) => {
        const t = threads === 1 ? 0 : i / (threads - 1) - 0.5;
        return <path key={i} stroke={`url(#${id})`} d={`M-10 ${130 + t * 150}C170 ${40 - t * 190} 330 ${215 + t * 130} 650 ${70 + t * 190}`} />;
      })}
    </svg>
  );
}
