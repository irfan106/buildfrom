import { Link, useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { GET_UNREAD_COUNT } from "../graphql/queries";
import { useState, useEffect, useRef } from "react";

export function Navbar() {
  const { currentUser, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { data: unreadData } = useQuery(GET_UNREAD_COUNT, {
    skip: !currentUser,
    pollInterval: 60000,
  });
  const unreadCount: number = (unreadData as any)?.myUnreadCount ?? 0;

  useEffect(() => {
    setMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  const navClass = `mast mast--light${(searchFocused || searchQuery) ? " mast--search-open" : ""}`;

  const navLinks = [
    { to: "/feed", label: "Feed" },
    { to: "/discover", label: "Discover" },
    { to: "/builders", label: "Builders" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <>
    <a href="#main-content" className="skip-to-content">Skip to content</a>
    <nav className={navClass}>
      <div className="mast-main">
        <div className="mast-main-inner">
          <Link to="/" className="mast-brand">
            <span className="mast-logo-badge" aria-hidden="true">
              <svg viewBox="0 0 36 36" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <clipPath id="upper-bump">
                    <rect x="10" y="3" width="20" height="15.5"/>
                  </clipPath>
                  <clipPath id="lower-bump">
                    <rect x="10" y="17.5" width="22" height="16"/>
                  </clipPath>
                </defs>
                <rect x="3" y="3" width="7" height="30" rx="3" fill="#fefae0"/>
                <circle cx="17.5" cy="11" r="8" fill="#8fba97" clipPath="url(#upper-bump)"/>
                <circle cx="19" cy="25.5" r="10" fill="#d4a373" clipPath="url(#lower-bump)"/>
              </svg>
            </span>
            <span className="mast-wordmark-name">
              Build<span className="mast-wordmark-accent">From</span>
            </span>
          </Link>

          <span className="mast-sep" aria-hidden="true" />

          {/* Nav rail */}
          <ul className="mast-nav">
            {navLinks.map((link, i) => {
              const active = location.pathname.startsWith(link.to);
              return (
                <li key={link.to} className="mast-nav-item">
                  {i > 0 && <span className="mast-nav-sep" aria-hidden="true">·</span>}
                  <Link
                    to={link.to}
                    className={`mast-nav-link ${active ? "is-active" : ""}`}
                  >
                    <span className="mast-nav-marker" aria-hidden="true">●</span>
                    <span className="mast-nav-label">{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <span className="mast-sep mast-sep--push" aria-hidden="true" />

          {/* Actions */}
          <div className="mast-actions">
            {/* Search */}
            <div className="mast-search-slot">
              <form
                className={`mast-search${searchFocused ? " mast-search--focused" : ""}`}
                onClick={() => searchInputRef.current?.focus()}
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = searchQuery.trim();
                  if (q) { navigate(`/search?q=${encodeURIComponent(q)}`); setSearchQuery(""); searchInputRef.current?.blur(); }
                }}
              >
                <svg className="mast-search-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true" width="14" height="14">
                  <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.6"/>
                  <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
                <input
                  ref={searchInputRef}
                  className="mast-search-input"
                  type="search"
                  placeholder="Search…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  onKeyDown={(e) => { if (e.key === "Escape") { setSearchQuery(""); searchInputRef.current?.blur(); } }}
                  aria-label="Search BuildFrom"
                />
              </form>
            </div>
            <span className="mast-sep" aria-hidden="true" />
            {currentUser && (
              <Link to="/me/notifications" className="mast-bell" aria-label="Notifications">
                <svg viewBox="0 0 20 20" fill="none" width="17" height="17" aria-hidden="true">
                  <path d="M10 2a6 6 0 00-6 6v3l-1.5 2h15L16 11V8a6 6 0 00-6-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M8.5 16a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                {unreadCount > 0 && (
                  <span className="mast-bell-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
                )}
              </Link>
            )}
            {currentUser ? (
              <div className="mast-user" ref={menuRef}>
                <button
                  type="button"
                  className="mast-user-btn"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-expanded={menuOpen}
                  aria-haspopup="true"
                >
                  <span className="mast-user-avatar">
                    {(currentUser.displayName ?? currentUser.email ?? "U")[0].toUpperCase()}
                  </span>
                  <span className="mast-user-name">
                    {currentUser.displayName ?? currentUser.email}
                  </span>
                  <span className="mast-user-chev" aria-hidden="true">▾</span>
                </button>
                {menuOpen && (
                  <div className="mast-dropdown" role="menu">
                    <Link to={`/profile/${currentUser.uid}`} className="mast-dropdown-item" onClick={() => setMenuOpen(false)} role="menuitem">My Profile</Link>
                    <Link to="/me/projects" className="mast-dropdown-item" onClick={() => setMenuOpen(false)} role="menuitem">My Projects</Link>
                    <Link to="/me/requests" className="mast-dropdown-item" onClick={() => setMenuOpen(false)} role="menuitem">My Requests</Link>
                    <Link to="/me/builder" className="mast-dropdown-item" onClick={() => setMenuOpen(false)} role="menuitem">Builder Profile</Link>
                    <Link to="/feed/activity" className="mast-dropdown-item" onClick={() => setMenuOpen(false)} role="menuitem">Activity Feed</Link>
                    <Link to="/me/following" className="mast-dropdown-item" onClick={() => setMenuOpen(false)} role="menuitem">Following</Link>
                    <Link to="/me/waitlists" className="mast-dropdown-item" onClick={() => setMenuOpen(false)} role="menuitem">My Waitlists</Link>
                    <Link to="/me/settings" className="mast-dropdown-item" onClick={() => setMenuOpen(false)} role="menuitem">Settings</Link>
                    <div className="mast-dropdown-rule" aria-hidden="true" />
                    <button
                      type="button"
                      className="mast-dropdown-item mast-dropdown-item--danger"
                      onClick={() => { signOut(); setMenuOpen(false); showToast("Signed out", "info"); }}
                      role="menuitem"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="mast-signin">Sign in</Link>
            )}
            <button
              type="button"
              className="mast-cta"
              onClick={() => navigate("/post")}
            >
              <span className="mast-cta-glyph" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </span>
              <span className="mast-cta-text">Post a problem</span>
            </button>
          {/* Hamburger — mobile only */}
          <button
            type="button"
            className="mast-hamburger"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((o) => !o)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              {mobileMenuOpen ? (
                <>
                  <line x1="2" y1="2" x2="16" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="16" y1="2" x2="2" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </>
              ) : (
                <>
                  <line x1="2" y1="4" x2="16" y2="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="2" y1="9" x2="16" y2="9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="2" y1="14" x2="16" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </>
              )}
            </svg>
          </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileMenuOpen && (
          <div className="mast-mobile-drawer">
            <nav className="mast-mobile-nav">
              <p className="mast-mobile-section-label">Navigation</p>
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`mast-mobile-link${location.pathname.startsWith(link.to) ? " is-active" : ""}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mast-mobile-actions">
              {currentUser ? (
                <>
                  <p className="mast-mobile-section-label">Account</p>
                  <Link to={`/profile/${currentUser.uid}`} className="mast-mobile-link">My Profile</Link>
                  <Link to="/me/projects" className="mast-mobile-link">My Projects</Link>
                  <Link to="/me/notifications" className="mast-mobile-link">
                    Notifications {unreadCount > 0 && <span className="mast-bell-badge mast-bell-badge--inline">{unreadCount > 9 ? "9+" : unreadCount}</span>}
                  </Link>
                  <Link to="/me/settings" className="mast-mobile-link">Settings</Link>
                  <button
                    type="button"
                    className="mast-mobile-link mast-mobile-link--danger"
                    onClick={() => { signOut(); showToast("Signed out", "info"); }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link to="/login" className="mast-mobile-link">Sign in</Link>
              )}
              <Link to="/post" className="mast-mobile-cta">+ Post a problem</Link>
            </div>
          </div>
        )}
      </div>
    </nav>
    </>
  );
}
