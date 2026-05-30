import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect, useRef } from "react";

export function Navbar() {
  const { currentUser, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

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

  const navClass = `mast mast--light`;

  const navLinks = [
    { to: "/feed", label: "Feed" },
    { to: "/discover", label: "Discover" },
    { to: "/builders", label: "Builders" },
    { to: "/about", label: "About" },
  ];

  return (
    <nav className={navClass}>
      <div className="mast-main">
        <div className="mast-main-inner">
          <Link to="/" className="mast-brand">
            <svg className="mast-logo-svg" viewBox="0 0 36 36" width="36" height="36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <defs>
                <clipPath id="upper-bump">
                  <rect x="10" y="3" width="20" height="15.5"/>
                </clipPath>
                <clipPath id="lower-bump">
                  <rect x="10" y="17.5" width="22" height="16"/>
                </clipPath>
              </defs>
              {/* Stem */}
              <rect x="3" y="3" width="7" height="30" rx="3" fill="#2c3a2c"/>
              {/* Upper bump: perfect circle clipped, sage */}
              <circle cx="17.5" cy="11" r="8" fill="#6b8f71" clipPath="url(#upper-bump)"/>
              {/* Lower bump: perfect circle clipped, gold, wider */}
              <circle cx="19" cy="25.5" r="10" fill="#d4a373" clipPath="url(#lower-bump)"/>
            </svg>
            <div className="mast-wordmark">
              <span className="mast-wordmark-name">
                Build<span className="mast-wordmark-accent">From</span>
              </span>
              <span className="mast-wordmark-tag">Demand first. Build together.</span>
            </div>
          </Link>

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

          {/* Actions */}
          <div className="mast-actions">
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
                    <div className="mast-dropdown-rule" aria-hidden="true" />
                    <button
                      type="button"
                      className="mast-dropdown-item mast-dropdown-item--danger"
                      onClick={() => { signOut(); setMenuOpen(false); }}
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
          </div>
        </div>
      </div>
    </nav>
  );
}
