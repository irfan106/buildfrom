import "./LegalPage.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <div className="page-shell">
        <article className="legal-page">
          <header className="legal-header">
            <span className="legal-eyebrow">Legal</span>
            <h1 className="legal-title">Privacy Policy</h1>
            <div className="legal-meta">
              <span>Last updated: May 31, 2026</span>
              <span className="legal-meta-sep" aria-hidden="true" />
              <span>Version 1.0</span>
            </div>
          </header>

          <nav className="legal-toc" aria-label="Table of contents">
            <p className="legal-toc-head">Contents</p>
            <ol>
              <li><a href="#overview">Overview</a></li>
              <li><a href="#collect">Information we collect</a></li>
              <li><a href="#use">How we use information</a></li>
              <li><a href="#share">Sharing and disclosure</a></li>
              <li><a href="#cookies">Cookies and tracking</a></li>
              <li><a href="#security">Security</a></li>
              <li><a href="#retention">Data retention</a></li>
              <li><a href="#rights">Your rights</a></li>
              <li><a href="#children">Children's privacy</a></li>
              <li><a href="#changes">Changes to this policy</a></li>
            </ol>
          </nav>

          <div className="legal-body">
            <h2 id="overview">1. Overview</h2>
            <p>
              BuildFrom ("we," "us," or "our") respects your privacy. This Privacy Policy explains what
              information we collect when you use BuildFrom, why we collect it, and what choices you have.
              By using BuildFrom, you agree to the practices described here.
            </p>

            <h2 id="collect">2. Information we collect</h2>
            <h3>Account information</h3>
            <p>
              When you sign up, we collect your email address, display name, and authentication identifiers
              from your sign-in provider (e.g., Google). You may optionally provide a profile photo, bio,
              and links.
            </p>

            <h3>Content you submit</h3>
            <p>
              Problems, ideas, comments, project updates, validation signals (waitlist joins, pay intents),
              and other content you post on BuildFrom.
            </p>

            <h3>Usage data</h3>
            <p>
              IP address, browser type, device identifiers, pages visited, referring URL, and timestamps —
              collected automatically to operate and secure the service.
            </p>

            <h2 id="use">3. How we use information</h2>
            <ul>
              <li>To provide, maintain, and improve BuildFrom.</li>
              <li>To authenticate you and secure your account.</li>
              <li>To send transactional communications (account, security, important updates).</li>
              <li>To detect, prevent, and address fraud, abuse, and technical issues.</li>
              <li>To comply with legal obligations.</li>
            </ul>

            <h2 id="share">4. Sharing and disclosure</h2>
            <p>We do not sell your personal information. We share data only:</p>
            <ul>
              <li><strong>With service providers</strong> who help us run BuildFrom (hosting, analytics, email) under confidentiality obligations.</li>
              <li><strong>For legal reasons</strong> if required by law, subpoena, or to protect rights and safety.</li>
              <li><strong>With your consent</strong> when you publish content publicly on BuildFrom.</li>
            </ul>

            <h2 id="cookies">5. Cookies and tracking</h2>
            <p>
              We use cookies and similar technologies to keep you signed in, remember preferences, and
              measure usage. See our <a href="/cookies">Cookie Policy</a> for details.
            </p>

            <h2 id="security">6. Security</h2>
            <p>
              We use industry-standard safeguards (encryption in transit, secure authentication, access
              controls). No system is perfectly secure, so we cannot guarantee absolute security.
            </p>

            <h2 id="retention">7. Data retention</h2>
            <p>
              We retain account and content data for as long as your account is active or as needed to
              provide the service. You can request deletion at any time (see Your rights).
            </p>

            <h2 id="rights">8. Your rights</h2>
            <p>
              Depending on your location, you may have the right to access, correct, export, or delete
              your personal data, and to object to or restrict processing. Details and how to exercise
              these rights are in our <a href="/data-rights">Data Rights</a> page.
            </p>

            <h2 id="children">9. Children's privacy</h2>
            <p>
              BuildFrom is not directed at children under 13. We do not knowingly collect personal data
              from children under 13. If you believe a child has provided us data, contact us and we will
              delete it.
            </p>

            <h2 id="changes">10. Changes to this policy</h2>
            <p>
              We may update this policy from time to time. Material changes will be announced on the site
              or by email. Continued use after changes constitutes acceptance.
            </p>

            <div className="legal-contact">
              <h3>Questions?</h3>
              <p>
                Email <a href="mailto:privacy@buildfrom.io">privacy@buildfrom.io</a> for any privacy-related
                questions or requests.
              </p>
            </div>
          </div>
        </article>
      </div>
      <Footer />
    </>
  );
}
