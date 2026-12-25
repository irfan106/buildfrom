import { useEffect, useRef, useState } from "react";

const DURATION = 600;

/** Rolls from the last number to the new one. Jumps straight there if motion is reduced. */
export function useCountUp(target: number): number {
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    function show(n: number) { current.current = n; setShown(n); }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { show(target); return; }

    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const left = 1 - Math.min(1, Math.max(0, (now - start) / DURATION));
      show(Math.round(target + (from - target) * left ** 4));
      if (left > 0) frame = requestAnimationFrame(step);
    });
    // Browsers pause frames in background tabs; make sure the right number still lands.
    const settle = setTimeout(() => show(target), DURATION + 100);
    return () => { cancelAnimationFrame(frame); clearTimeout(settle); };
  }, [target]);

  return shown;
}
