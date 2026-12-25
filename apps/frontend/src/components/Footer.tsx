import "./Footer.css";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { POLICIES } from "../lib/policies";
import { drawSilk } from "../lib/silk";
import { Button } from "./Button";
import { LogoMark } from "./Logo";

function Column({ title, links }: { title: string; links: string[][] }) {
  return (
    <nav className="footer-col" aria-label={title}>
      <h2>{title}</h2>
      <ul>{links.map(([to, label]) => <li key={label}><Link to={to}>{label}</Link></li>)}</ul>
    </nav>
  );
}

/** Starts a new problem from any page. */
function Ask() {
  const [title, setTitle] = useState("");
  const navigate = useNavigate();

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = title.trim();
    navigate(text ? `/post?title=${encodeURIComponent(text)}` : "/post");
  }

  return (
    <div className="footer-ask">
      <h2>What keeps breaking for you?</h2>
      <form onSubmit={submit}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} placeholder="Say it in one sentence" aria-label="Your problem in one sentence" />
        <Button type="submit">Post it</Button>
      </form>
    </div>
  );
}

export function Footer() {
  const { currentUser } = useAuth();
  const { pathname } = useLocation();
  const silk = useRef<HTMLCanvasElement>(null);
  useEffect(() => (silk.current ? drawSilk(silk.current, false) : undefined), []);

  const account = currentUser
    ? [[`/profile/${currentUser.uid}`, "Your profile"], ["/me/projects", "Your projects"], ["/me/saved", "Saved problems"], ["/me/settings", "Settings"]]
    : [["/login", "Sign in"], ["/login?mode=signup", "Create an account"]];

  return (
    <footer className="footer">
      <canvas ref={silk} className="footer-silk" aria-hidden="true" />
      <div className="footer-inner">
        {pathname !== "/post" && <Ask />}
        <div className="footer-top">
          <div>
            <Link to="/" className="brand"><LogoMark size={26} />BuildFrom</Link>
            <p className="footer-blurb">Problems people want fixed, ranked by how many have them.</p>
          </div>
          <Column title="Explore" links={[["/feed", "Problems"], ["/discover", "Projects"], ["/builders", "Builders"]]} />
          <Column title="Account" links={account} />
          <Column title="BuildFrom" links={[["/about", "About"], ["/contact", "Contact"]]} />
        </div>
        <div className="footer-legal">
          <p>© {new Date().getFullYear()} BuildFrom</p>
          <nav aria-label="Policies"><ul>{POLICIES.map(({ path, label }) => <li key={path}><Link to={path}>{label}</Link></li>)}</ul></nav>
        </div>
      </div>
      <p className="footer-wordmark" aria-hidden="true">BuildFrom</p>
    </footer>
  );
}
