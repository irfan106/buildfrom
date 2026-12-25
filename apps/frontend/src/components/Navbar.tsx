import "./Navbar.css";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { GET_UNREAD_COUNT } from "../graphql/queries";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { LogoMark } from "./Logo";

const NAV_LINKS = [
  { to: "/feed", label: "Problems" },
  { to: "/discover", label: "Projects" },
  { to: "/builders", label: "Builders" },
  { to: "/about", label: "About" },
];

function accountLinks(uid: string) {
  return [
    { to: `/profile/${uid}`, label: "Your profile" },
    { to: "/me/projects", label: "Your projects" },
    { to: "/me/saved", label: "Saved problems" },
    { to: "/feed/activity", label: "Project updates" },
    { to: "/me/following", label: "Following" },
    { to: "/me/requests", label: "Join requests" },
    { to: "/me/waitlists", label: "Waitlists" },
    { to: "/me/builder", label: "Builder profile" },
    { to: "/me/settings", label: "Settings" },
  ];
}

function SearchForm({ shortcut = false }: { shortcut?: boolean }) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!shortcut) return;
    function focusOnSlash(e: KeyboardEvent) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener("keydown", focusOnSlash);
    return () => document.removeEventListener("keydown", focusOnSlash);
  }, [shortcut]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
    inputRef.current?.blur();
  }

  return (
    <form className="nav-search" role="search" onSubmit={handleSubmit}>
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <circle cx="7" cy="7" r="4.8" /><path d="M10.6 10.6L14 14" />
      </svg>
      <input
        ref={inputRef}
        type="search"
        placeholder="Search"
        aria-label="Search problems, projects and builders"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Escape") e.currentTarget.blur(); }}
      />
      {shortcut && <kbd aria-hidden="true">/</kbd>}
    </form>
  );
}

export function Navbar() {
  const { currentUser, signOut } = useAuth();
  const { showToast } = useToast();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { data } = useQuery<{ myUnreadCount: number }>(GET_UNREAD_COUNT, { skip: !currentUser, pollInterval: 60_000 });
  const unread = data?.myUnreadCount ?? 0;
  const unreadLabel = unread > 9 ? "9+" : String(unread);

  useEffect(() => {
    setMenuOpen(false);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  useEffect(() => {
    if (!menuOpen && !drawerOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { setMenuOpen(false); setDrawerOpen(false); }
    }
    function onPress(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPress);
    };
  }, [menuOpen, drawerOpen]);

  async function handleSignOut() {
    setMenuOpen(false);
    setDrawerOpen(false);
    await signOut();
    showToast("Signed out.", "info");
  }

  const isActive = (to: string) => pathname === to || (pathname.startsWith(`${to}/`) && pathname !== "/feed/activity");
  const name = currentUser?.displayName ?? currentUser?.email ?? "Account";

  return (
    <>
      <a href="#main-content" className="skip-to-content">Skip to content</a>
      <header className={`nav${scrolled || drawerOpen ? " is-solid" : ""}`}>
        <div className="nav-inner">
          <Link to="/" className="brand"><LogoMark size={30} />BuildFrom</Link>

          <nav className="nav-links" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link${isActive(link.to) ? " is-active" : ""}`}
                aria-current={isActive(link.to) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <SearchForm shortcut />

            {currentUser ? (
              <>
                <Link to="/me/notifications" className="nav-icon-btn" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10 2.5A5.5 5.5 0 0 0 4.5 8v3L3 13.5h14L15.5 11V8A5.5 5.5 0 0 0 10 2.5zM8.3 16.5a1.8 1.8 0 0 0 3.4 0" />
                  </svg>
                  {unread > 0 && <span className="nav-count" aria-hidden="true">{unreadLabel}</span>}
                </Link>
                <div className="nav-user" ref={menuRef}>
                  <button
                    type="button"
                    className="nav-avatar"
                    onClick={() => setMenuOpen((open) => !open)}
                    aria-expanded={menuOpen}
                    aria-label="Your account"
                  >
                    <Avatar name={name} size="sm" />
                  </button>
                  {menuOpen && (
                    <div className="nav-menu">
                      <p className="nav-menu-name">{name}</p>
                      <hr />
                      {accountLinks(currentUser.uid).map((link) => (
                        <Link key={link.to} to={link.to} className="nav-menu-item">{link.label}</Link>
                      ))}
                      <hr />
                      <button type="button" className="nav-menu-item" onClick={handleSignOut}>Sign out</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link to="/login" className="nav-link nav-signin">Sign in</Link>
            )}

            <Button to="/post" size="sm">Post a problem</Button>

            <button
              type="button"
              className="nav-icon-btn nav-toggle"
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((open) => !open)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d={drawerOpen ? "M4 4l12 12M16 4L4 16" : "M3 6h14M3 10h14M3 14h14"} />
              </svg>
            </button>
          </div>
        </div>

        {drawerOpen && (
          <div className="nav-drawer">
            <SearchForm />
            <nav aria-label="Main">
              {NAV_LINKS.map((link) => (
                <Link key={link.to} to={link.to} className="nav-menu-item" aria-current={isActive(link.to) ? "page" : undefined}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <hr />
            {currentUser ? (
              <>
                {accountLinks(currentUser.uid).map((link) => (
                  <Link key={link.to} to={link.to} className="nav-menu-item">{link.label}</Link>
                ))}
                <hr />
                <button type="button" className="nav-menu-item" onClick={handleSignOut}>Sign out</button>
              </>
            ) : (
              <Link to="/login" className="nav-menu-item">Sign in</Link>
            )}
          </div>
        )}
      </header>
    </>
  );
}
