import { Link } from "react-router-dom";
import { PolicyPage, type PolicySection } from "../components/PolicyPage";

const SECTIONS: PolicySection[] = [
  {
    id: "overview",
    title: "Overview",
    body: (
      <>
        <p>
          BuildFrom ("we," "us," or "our") respects your privacy. This Privacy Policy explains what
          information we collect when you use BuildFrom, why we collect it, and what choices you have.
          By using BuildFrom, you agree to the practices described here.
        </p>
      </>
    ),
  },
  {
    id: "collect",
    title: "Information we collect",
    body: (
      <>
        <div className="policy-groups">
          <div>
            <h3>Account information</h3>
            <p>
              When you sign up, we collect your email address, display name, and authentication identifiers
              from your sign-in provider (e.g., Google). You may optionally provide a profile photo, bio,
              and links.
            </p>
          </div>
          <div>
            <h3>Content you submit</h3>
            <p>
              Problems, ideas, comments, project updates, validation signals (waitlist joins, pay intents),
              and other content you post on BuildFrom.
            </p>
          </div>
          <div>
            <h3>Usage data</h3>
            <p>
              IP address, browser type, device identifiers, pages visited, referring URL, and timestamps —
              collected automatically to operate and secure the service.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use information",
    body: (
      <>
        <ul>
          <li>To provide, maintain, and improve BuildFrom.</li>
          <li>To authenticate you and secure your account.</li>
          <li>To send transactional communications (account, security, important updates).</li>
          <li>To detect, prevent, and address fraud, abuse, and technical issues.</li>
          <li>To comply with legal obligations.</li>
        </ul>
      </>
    ),
  },
  {
    id: "share",
    title: "Sharing and disclosure",
    body: (
      <>
        <p>We do not sell your personal information. We share data only:</p>
        <ul>
          <li><strong>With service providers</strong> who help us run BuildFrom (hosting, analytics, email) under confidentiality obligations.</li>
          <li><strong>For legal reasons</strong> if required by law, subpoena, or to protect rights and safety.</li>
          <li><strong>With your consent</strong> when you publish content publicly on BuildFrom.</li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and tracking",
    body: (
      <>
        <p>
          We use cookies and similar technologies to keep you signed in, remember preferences, and
          measure usage. See our <Link to="/cookies">Cookie Policy</Link> for details.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <>
        <p>
          We use industry-standard safeguards (encryption in transit, secure authentication, access
          controls). No system is perfectly secure, so we cannot guarantee absolute security.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "Data retention",
    body: (
      <>
        <p>
          We retain account and content data for as long as your account is active or as needed to
          provide the service. You can request deletion at any time (see Your rights).
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>
          Depending on your location, you may have the right to access, correct, export, or delete
          your personal data, and to object to or restrict processing. Details and how to exercise
          these rights are in our <Link to="/data-rights">Data Rights</Link> page.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children's privacy",
    body: (
      <>
        <p>
          BuildFrom is not directed at children under 13. We do not knowingly collect personal data
          from children under 13. If you believe a child has provided us data, contact us and we will
          delete it.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <>
        <p>
          We may update this policy from time to time. Material changes will be announced on the site
          or by email. Continued use after changes constitutes acceptance.
        </p>
      </>
    ),
  },
];

export function PrivacyPolicyPage() {
  return (
    <PolicyPage
      title="Privacy policy"
      lede="What we collect when you use BuildFrom, why we collect it, and what choices you have."
      updated="May 31, 2026"
      version="1.0"
      short={[
        { title: "We do not sell your data", text: "We share it only with services that help run BuildFrom, for legal reasons, or when you publish something." },
        { title: "What we collect", text: "Your email and name, what you post, and usage data such as pages visited." },
        { title: "You can ask for deletion", text: "You can request it at any time." },
      ]}
      sections={SECTIONS}
      numbered
      contact={{ title: "Questions about your privacy?", text: "Write to us with any privacy question or request.", email: "privacy@buildfrom.io" }}
    />
  );
}
