import "./NotFoundPage.css";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";

export function NotFoundPage() {
  return (
    <>
      <Navbar />
      <div className="page-shell nf-shell">
        <div className="nf-inner">
          <div className="nf-glyph" aria-hidden="true">
            <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" width="120" height="120">
              <circle cx="60" cy="60" r="56" stroke="var(--emerald-lighter)" strokeWidth="2" strokeDasharray="6 4"/>
              <circle cx="60" cy="60" r="36" fill="var(--emerald-tint)"/>
              <text x="60" y="68" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="30" fill="var(--emerald)">404</text>
            </svg>
          </div>

          <span className="section-pill">Lost?</span>

          <h1 className="nf-heading">Off the map.</h1>
          <p className="nf-sub">
            This page doesn't exist — or it moved. Either way, there's
            nothing here worth building.
          </p>

          <div className="nf-actions">
            <Button to="/feed" trailingArrow>Browse the feed</Button>
            <Link to="/" className="nf-link">← Back to home</Link>
          </div>

          <div className="nf-suggestions">
            <span className="nf-suggestions-label">Try one of these instead</span>
            <ul className="nf-suggestions-list">
              <li><Link to="/discover">Discover projects</Link></li>
              <li><Link to="/builders">Find builders</Link></li>
              <li><Link to="/post">Post a problem</Link></li>
              <li><Link to="/contact">Contact us</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
