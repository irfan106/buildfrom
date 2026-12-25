import "./AccountNav.css";
import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";

const PAGES = [
  { to: "/me/projects", label: "My projects" },
  { to: "/me/saved", label: "Saved" },
  { to: "/me/following", label: "Following" },
  { to: "/feed/activity", label: "Updates" },
  { to: "/me/requests", label: "Join requests" },
  { to: "/me/waitlists", label: "Waitlists" },
];

/** Moves between the pages that hold a person's own things. */
export function AccountNav() {
  const ref = useRef<HTMLElement>(null);

  // On a phone the row scrolls sideways, so bring the current page into view.
  useEffect(() => {
    const nav = ref.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && current) nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
  }, []);

  return (
    <nav ref={ref} className="account-nav" aria-label="Your pages">
      {PAGES.map((p) => <NavLink key={p.to} to={p.to}>{p.label}</NavLink>)}
    </nav>
  );
}
