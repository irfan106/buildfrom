import { Link } from "react-router-dom";
import { Button } from "./Button";
import { useAuth } from "../context/AuthContext";

export function Footer() {
  const { currentUser, signOut } = useAuth();

  return (
    <footer className="site-footer">
      <div className="footer-inner">

        <div className="footer-top">
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand">
              <span className="footer-logo-badge" aria-hidden="true">
                <svg viewBox="0 0 36 36" width="22" height="22" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <clipPath id="ft-upper-bump"><rect x="10" y="3" width="20" height="15.5"/></clipPath>
                    <clipPath id="ft-lower-bump"><rect x="10" y="17.5" width="22" height="16"/></clipPath>
                  </defs>
                  <rect x="3" y="3" width="7" height="30" rx="3" fill="#1e2b1e"/>
                  <circle cx="17.5" cy="11" r="8" fill="#6b8f71" clipPath="url(#ft-upper-bump)"/>
                  <circle cx="19" cy="25.5" r="10" fill="#d4a373" clipPath="url(#ft-lower-bump)"/>
                </svg>
              </span>
              <span className="footer-brand-name">Build<span className="footer-brand-accent">From</span></span>
            </Link>

            <p className="footer-tagline">
              Demand-first startups, built together.
            </p>

            <div className="footer-brand-actions">
              <Button variant="contained" size="sm" onDark to="/post" trailingArrow>Post a problem</Button>
              <Link to="/feed" className="footer-text-link">Browse feed →</Link>
            </div>
          </div>

          <nav className="footer-links-grid" aria-label="Footer navigation">
            <div className="footer-col">
              <span className="footer-col-head">Product</span>
              <Link to="/feed">Problem Feed</Link>
              <Link to="/discover">Discover</Link>
              <Link to="/builders">Builders</Link>
              <Link to="/post">Post a problem</Link>
            </div>

            <div className="footer-col">
              <span className="footer-col-head">Company</span>
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
            </div>

            <div className="footer-col">
              <span className="footer-col-head">Account</span>
              {currentUser ? (
                <>
                  <Link to={`/profile/${currentUser.uid}`}>My Profile</Link>
                  <Link to="/me/projects">My Projects</Link>
                  <Link to="/me/waitlists">My Waitlists</Link>
                  <Link to="/me/builder">Builder Profile</Link>
                  <Link to="/me/settings">Settings</Link>
                  <button
                    type="button"
                    className="footer-link-btn"
                    onClick={() => signOut()}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login">Sign in</Link>
                  <Link to="/login">Get started</Link>
                </>
              )}
            </div>
          </nav>
        </div>

        <div className="footer-legal">
          <span className="footer-legal-head">Legal &amp; Policies</span>
          <ul className="footer-legal-list">
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms of Service</Link></li>
            <li><Link to="/content-guidelines">Content Guidelines</Link></li>
            <li><Link to="/cookies">Cookie Policy</Link></li>
            <li><Link to="/copyright">Copyright Policy</Link></li>
            <li><Link to="/data-rights">Data Rights</Link></li>
            <li><Link to="/acceptable-use">Acceptable Use</Link></li>
          </ul>
        </div>

        <div className="footer-bottom">
          <span className="footer-copy">© {new Date().getFullYear()} BuildFrom. All rights reserved.</span>
          <span className="footer-made">Demand first. Build together.</span>
        </div>

      </div>
    </footer>
  );
}
