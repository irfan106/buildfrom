import { Link, useNavigate } from "react-router-dom";

export function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand">
              <svg viewBox="0 0 36 36" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <defs>
                  <clipPath id="ft-upper-bump"><rect x="10" y="3" width="20" height="15.5"/></clipPath>
                  <clipPath id="ft-lower-bump"><rect x="10" y="17.5" width="22" height="16"/></clipPath>
                </defs>
                <rect x="3" y="3" width="7" height="30" rx="3" fill="rgba(254,250,224,0.65)"/>
                <circle cx="17.5" cy="11" r="8" fill="#6b8f71" clipPath="url(#ft-upper-bump)"/>
                <circle cx="19" cy="25.5" r="10" fill="#d4a373" clipPath="url(#ft-lower-bump)"/>
              </svg>
              <span className="footer-brand-name">Build<span className="footer-brand-accent">From</span></span>
            </Link>
            <p className="footer-desc">Where real demand finds its builder.</p>
            <button type="button" className="footer-cta-btn" onClick={() => navigate("/post")}>
              Post a problem →
            </button>
          </div>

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
            <Link to="/login">Sign in</Link>
            <Link to="/post">Get started</Link>
            <Link to="/me/builder">Builder profile</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="footer-copy">© {new Date().getFullYear()} BuildFrom. All rights reserved.</span>
          <span className="footer-made">Demand first. Build together.</span>
        </div>
      </div>
    </footer>
  );
}
