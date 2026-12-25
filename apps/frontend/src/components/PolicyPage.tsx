import "./PolicyPage.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { usePageTitle } from "../hooks/usePageTitle";
import { POLICIES } from "../lib/policies";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export type PolicySection = { id: string; title: string; body: ReactNode };

type Props = {
  title: string;
  lede: ReactNode;
  updated: string;
  version: string;
  /** Three plain statements. They may only repeat what the sections say. */
  short: { title: string; text: string }[];
  sections: PolicySection[];
  /** Numbers the sections, for documents people quote by number. */
  numbered?: boolean;
  contact: { title: string; text: string; email: string };
};

/** The id of the section being read, so the contents list can follow along. */
function useCurrentSection(sections: PolicySection[]) {
  const [current, setCurrent] = useState(sections[0]?.id);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((e) => e.isIntersecting);
        if (entered) setCurrent(entered.target.id);
      },
      { rootMargin: "-22% 0px -70% 0px" },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);
  return current;
}

export function PolicyPage({ title, lede, updated, version, short, sections, numbered = false, contact }: Props) {
  usePageTitle(title);
  const { hash } = useLocation();
  const current = useCurrentSection(sections);
  const [contentsOpen, setContentsOpen] = useState(false);

  // On phones the policy links scroll sideways. Bring the open one into view, once the font has set the widths.
  const switchRef = useRef<HTMLElement>(null);
  useEffect(() => {
    void document.fonts.ready.then(() => {
      const active = switchRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
      if (switchRef.current && active) switchRef.current.scrollLeft = active.offsetLeft - 16;
    });
  }, []);

  // Pages load on demand, so the browser looks for the linked section before it exists.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <Navbar />
      <div className="page-shell policy">
        <header className="policy-head">
          <h1>{title}</h1>
          <p className="policy-lede">{lede}</p>
          <p className="policy-meta">Last updated {updated}, version {version}</p>
        </header>

        <nav ref={switchRef} className="policy-switch" aria-label="Policies">
          {POLICIES.map(({ path, label }) => <NavLink key={path} to={path}>{label}</NavLink>)}
        </nav>

        <section className="policy-short" aria-labelledby="in-short">
          <h2 id="in-short">In short</h2>
          <ul>
            {short.map((point) => <li key={point.title}><strong>{point.title}</strong>{point.text}</li>)}
          </ul>
          <p>This is a summary. The full text below is what applies.</p>
        </section>

        <div className="policy-layout">
          <nav className={`policy-contents${contentsOpen ? " is-open" : ""}`} aria-label="On this page">
            <button type="button" aria-expanded={contentsOpen} onClick={() => setContentsOpen((open) => !open)}>
              On this page
              <svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1.5 1.5L6 6l4.5-4.5" /></svg>
            </button>
            <p>On this page</p>
            <ol>
              {sections.map((section, i) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} aria-current={section.id === current ? "location" : undefined} onClick={() => setContentsOpen(false)}>{numbered && `${i + 1}. `}{section.title}</a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="policy-body">
            {sections.map((section, i) => (
              <section key={section.id} id={section.id}>
                <h2>{numbered && `${i + 1}. `}{section.title}</h2>
                {section.body}
              </section>
            ))}
            <aside className="policy-contact">
              <div>
                <h2>{contact.title}</h2>
                <p>{contact.text}</p>
              </div>
              <a className="btn btn--md btn--contained" href={`mailto:${contact.email}`}>{contact.email}</a>
              <Link to="/contact">Or use the contact form</Link>
            </aside>
          </article>
        </div>
      </div>
      <Footer />
    </>
  );
}
