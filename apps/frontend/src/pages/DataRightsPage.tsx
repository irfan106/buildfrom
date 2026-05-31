import "./LegalPage.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export function DataRightsPage() {
  return (
    <>
      <Navbar />
      <div className="page-shell">
        <article className="legal-page">
          <header className="legal-header">
            <span className="legal-eyebrow">Legal</span>
            <h1 className="legal-title">Data Rights</h1>
            <div className="legal-meta">
              <span>Last updated: May 31, 2026</span>
              <span className="legal-meta-sep" aria-hidden="true" />
              <span>Version 1.0</span>
            </div>
          </header>

          <div className="legal-body">
            <p>
              You have rights over the personal data BuildFrom holds about you. The exact rights depend
              on where you live, but we honor the following requests for everyone regardless of
              jurisdiction.
            </p>

            <h2>Right to access</h2>
            <p>
              Request a copy of the personal data we hold about you. We'll provide a structured export
              of your account data, content, and activity history.
            </p>

            <h2>Right to correct</h2>
            <p>
              Update inaccurate or incomplete personal data. Most fields (display name, email, bio,
              profile photo) can be edited from your profile settings. For other corrections, contact us.
            </p>

            <h2>Right to delete</h2>
            <p>
              Request deletion of your account and associated personal data. Note that some content
              (e.g., comments and project updates that others have interacted with) may be retained in
              anonymized form to preserve community context.
            </p>

            <h2>Right to portability</h2>
            <p>
              Receive your data in a machine-readable format (JSON) suitable for transfer to another
              service.
            </p>

            <h2>Right to object</h2>
            <p>
              Object to specific processing of your data, including direct marketing and certain
              automated decision-making.
            </p>

            <h2>Right to restrict processing</h2>
            <p>
              Ask us to limit how we use your data while a question or dispute is being resolved.
            </p>

            <h2>Right to withdraw consent</h2>
            <p>
              Where we rely on consent, you can withdraw it at any time. Withdrawal does not affect
              processing already carried out.
            </p>

            <h2>How to submit a request</h2>
            <p>
              Send a request to <a href="mailto:privacy@buildfrom.io">privacy@buildfrom.io</a> from the
              email address on your account. We may ask you to verify identity before fulfilling
              certain requests.
            </p>
            <p>
              We will respond within 30 days. Complex requests may take longer; we will keep you
              informed of progress.
            </p>

            <h2>Regional specifics</h2>
            <h3>EEA / UK (GDPR)</h3>
            <p>
              If you are in the European Economic Area or United Kingdom, you have the rights above
              under the General Data Protection Regulation. You may also lodge a complaint with your
              local data protection authority.
            </p>

            <h3>California (CCPA / CPRA)</h3>
            <p>
              California residents have the right to know what personal information is collected, to
              delete it, to opt out of "sale" or "sharing" (we do neither), and to non-discrimination
              for exercising these rights.
            </p>

            <div className="legal-contact">
              <h3>Data protection contact</h3>
              <p>
                <a href="mailto:privacy@buildfrom.io">privacy@buildfrom.io</a>
              </p>
            </div>
          </div>
        </article>
      </div>
      <Footer />
    </>
  );
}
