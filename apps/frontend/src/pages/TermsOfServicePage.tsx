import "./LegalPage.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export function TermsOfServicePage() {
  return (
    <>
      <Navbar />
      <div className="page-shell">
        <article className="legal-page">
          <header className="legal-header">
            <span className="legal-eyebrow">Legal</span>
            <h1 className="legal-title">Terms of Service</h1>
            <div className="legal-meta">
              <span>Last updated: May 31, 2026</span>
              <span className="legal-meta-sep" aria-hidden="true" />
              <span>Version 1.0</span>
            </div>
          </header>

          <nav className="legal-toc" aria-label="Table of contents">
            <p className="legal-toc-head">Contents</p>
            <ol>
              <li><a href="#agreement">Agreement to terms</a></li>
              <li><a href="#accounts">Accounts</a></li>
              <li><a href="#content">User content and license</a></li>
              <li><a href="#conduct">Acceptable conduct</a></li>
              <li><a href="#ip">Intellectual property</a></li>
              <li><a href="#third">Third-party links</a></li>
              <li><a href="#disclaimer">Disclaimer of warranties</a></li>
              <li><a href="#liability">Limitation of liability</a></li>
              <li><a href="#termination">Termination</a></li>
              <li><a href="#law">Governing law</a></li>
              <li><a href="#changes">Changes</a></li>
            </ol>
          </nav>

          <div className="legal-body">
            <h2 id="agreement">1. Agreement to terms</h2>
            <p>
              By accessing or using BuildFrom, you agree to be bound by these Terms of Service. If you do
              not agree, do not use BuildFrom.
            </p>

            <h2 id="accounts">2. Accounts</h2>
            <p>
              You must be at least 13 years old to use BuildFrom. You are responsible for safeguarding your
              account credentials and for all activity that happens under your account. Notify us promptly
              of any unauthorized access.
            </p>

            <h2 id="content">3. User content and license</h2>
            <p>
              You retain ownership of the content you submit (problems, ideas, comments, project details).
              By posting, you grant BuildFrom a worldwide, non-exclusive, royalty-free license to host,
              display, reproduce, and distribute that content as necessary to operate the service.
            </p>
            <p>
              You are solely responsible for the content you post and must have the rights to submit it.
            </p>

            <h2 id="conduct">4. Acceptable conduct</h2>
            <p>
              You agree not to misuse BuildFrom. Prohibited activities are detailed in our
              <a href="/acceptable-use"> Acceptable Use Policy</a>. Violations may result in suspension or
              termination.
            </p>

            <h2 id="ip">5. Intellectual property</h2>
            <p>
              BuildFrom, including its design, code, branding, and content created by us, is owned by
              BuildFrom and protected by intellectual property laws. You may not copy, modify, or
              redistribute it without permission.
            </p>

            <h2 id="third">6. Third-party links</h2>
            <p>
              BuildFrom may contain links to third-party sites or services. We are not responsible for
              their content or practices. Use them at your own risk.
            </p>

            <h2 id="disclaimer">7. Disclaimer of warranties</h2>
            <p>
              BuildFrom is provided <strong>"as is"</strong> and <strong>"as available"</strong> without
              warranties of any kind, express or implied. We do not warrant that the service will be
              uninterrupted, error-free, or fit for any particular purpose.
            </p>

            <h2 id="liability">8. Limitation of liability</h2>
            <p>
              To the maximum extent permitted by law, BuildFrom shall not be liable for any indirect,
              incidental, special, consequential, or punitive damages, or any loss of profits, data, or
              goodwill, arising from your use of the service.
            </p>

            <h2 id="termination">9. Termination</h2>
            <p>
              We may suspend or terminate your access at any time for violation of these Terms or for any
              other reason. You may terminate your account at any time by contacting support or deleting
              your account.
            </p>

            <h2 id="law">10. Governing law</h2>
            <p>
              These Terms are governed by applicable laws. Disputes will be resolved in the courts of
              competent jurisdiction.
            </p>

            <h2 id="changes">11. Changes</h2>
            <p>
              We may update these Terms. Continued use after changes constitutes acceptance of the
              updated Terms.
            </p>

            <div className="legal-contact">
              <h3>Questions about these Terms?</h3>
              <p>
                Email <a href="mailto:legal@buildfrom.io">legal@buildfrom.io</a> for any questions.
              </p>
            </div>
          </div>
        </article>
      </div>
      <Footer />
    </>
  );
}
