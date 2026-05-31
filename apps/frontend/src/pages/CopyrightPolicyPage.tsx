import "./LegalPage.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export function CopyrightPolicyPage() {
  return (
    <>
      <Navbar />
      <div className="page-shell">
        <article className="legal-page">
          <header className="legal-header">
            <span className="legal-eyebrow">Legal</span>
            <h1 className="legal-title">Copyright Policy</h1>
            <div className="legal-meta">
              <span>Last updated: May 31, 2026</span>
              <span className="legal-meta-sep" aria-hidden="true" />
              <span>Version 1.0</span>
            </div>
          </header>

          <div className="legal-body">
            <h2>Respecting copyright</h2>
            <p>
              BuildFrom respects intellectual property rights and expects users to do the same. We will
              respond to clear notices of alleged copyright infringement that comply with applicable law,
              including the Digital Millennium Copyright Act (DMCA) where applicable.
            </p>

            <h2>Submitting a copyright notice</h2>
            <p>
              If you believe content on BuildFrom infringes your copyright, send a notice to{" "}
              <a href="mailto:copyright@buildfrom.io">copyright@buildfrom.io</a> with the following:
            </p>
            <ul>
              <li>Your physical or electronic signature.</li>
              <li>Identification of the copyrighted work claimed to have been infringed.</li>
              <li>Identification of the material claimed to be infringing, with a URL or specific location.</li>
              <li>Your contact information (address, phone, email).</li>
              <li>A statement that you have a good-faith belief that use is not authorized by the copyright owner, agent, or law.</li>
              <li>A statement, under penalty of perjury, that the information is accurate and that you are the owner or authorized to act on the owner's behalf.</li>
            </ul>

            <h2>What we do with notices</h2>
            <p>
              Upon receiving a valid notice, we will promptly review and may remove or disable access to
              the allegedly infringing material. We will notify the user who posted it.
            </p>

            <h2>Counter-notices</h2>
            <p>
              If you believe your content was removed in error or misidentified, you may submit a
              counter-notice to <a href="mailto:copyright@buildfrom.io">copyright@buildfrom.io</a> with:
            </p>
            <ul>
              <li>Your physical or electronic signature.</li>
              <li>Identification of the material removed and its location before removal.</li>
              <li>A statement under penalty of perjury that you have a good-faith belief the material was removed by mistake or misidentification.</li>
              <li>Your contact information and consent to local jurisdiction.</li>
            </ul>

            <h2>Repeat infringers</h2>
            <p>
              BuildFrom may terminate the accounts of users who are repeat infringers under appropriate
              circumstances.
            </p>

            <h2>Misrepresentations</h2>
            <p>
              Knowingly making a material misrepresentation in a copyright notice or counter-notice may
              expose you to legal liability. Consult a lawyer if you are unsure whether material
              infringes your rights.
            </p>

            <div className="legal-contact">
              <h3>Copyright contact</h3>
              <p>
                <a href="mailto:copyright@buildfrom.io">copyright@buildfrom.io</a>
              </p>
            </div>
          </div>
        </article>
      </div>
      <Footer />
    </>
  );
}
