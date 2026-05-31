import "./LegalPage.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export function CookiePolicyPage() {
  return (
    <>
      <Navbar />
      <div className="page-shell">
        <article className="legal-page">
          <header className="legal-header">
            <span className="legal-eyebrow">Legal</span>
            <h1 className="legal-title">Cookie Policy</h1>
            <div className="legal-meta">
              <span>Last updated: May 31, 2026</span>
              <span className="legal-meta-sep" aria-hidden="true" />
              <span>Version 1.0</span>
            </div>
          </header>

          <div className="legal-body">
            <h2>What cookies are</h2>
            <p>
              Cookies are small text files stored on your device when you visit a website. They are widely
              used to make sites work, improve user experience, and provide usage analytics.
            </p>

            <h2>How we use cookies</h2>
            <h3>Strictly necessary</h3>
            <p>
              Required to operate BuildFrom — keeping you signed in, maintaining session security, and
              remembering basic preferences (like theme). You cannot disable these without breaking the
              site.
            </p>

            <h3>Functional</h3>
            <p>
              Remember choices you make (e.g., dismissed banners, sort order on feeds) so the experience
              is consistent across visits.
            </p>

            <h3>Analytics</h3>
            <p>
              Help us understand how BuildFrom is used in aggregate — which pages get visited, which
              flows convert. We use first-party analytics and do not sell this data.
            </p>

            <h2>Third-party cookies</h2>
            <p>
              Authentication providers (e.g., Google sign-in) and our hosting infrastructure may set
              cookies necessary for those services to function.
            </p>

            <h2>Managing cookies</h2>
            <ul>
              <li>Most browsers let you view, manage, or block cookies in settings.</li>
              <li>You can clear cookies at any time, though this will sign you out.</li>
              <li>Blocking strictly necessary cookies will prevent BuildFrom from functioning correctly.</li>
            </ul>

            <h2>Do Not Track</h2>
            <p>
              We honor Do Not Track signals where supported by your browser and applicable law. When set,
              we limit analytics tracking to the strict minimum needed to operate the service.
            </p>

            <h2>Changes to this policy</h2>
            <p>
              We may update this policy as our cookie usage changes. The "Last updated" date above
              reflects the most recent revision.
            </p>

            <div className="legal-contact">
              <h3>Questions?</h3>
              <p>
                Email <a href="mailto:privacy@buildfrom.io">privacy@buildfrom.io</a>.
              </p>
            </div>
          </div>
        </article>
      </div>
      <Footer />
    </>
  );
}
