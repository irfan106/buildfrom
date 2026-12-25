import "./Silk.css";
import { useEffect, useRef } from "react";
import { drawSilk } from "../lib/silk";

export function Silk({ pathname }: { pathname: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const variant = pathname === "/" ? "home" : pathname === "/login" ? "login" : "page";

  useEffect(() => {
    if (!ref.current) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return drawSilk(ref.current, variant !== "page" && !calm);
  }, [variant]);

  return <canvas ref={ref} className={`silk silk--${variant}`} aria-hidden="true" />;
}
