import { Link } from "react-router-dom";
import { PolicyPage, type PolicySection } from "../components/PolicyPage";

const SECTIONS: PolicySection[] = [
  {
    id: "agreement",
    title: "Agreement to terms",
    body: (
      <>
        <p>
          By accessing or using BuildFrom, you agree to be bound by these Terms of Service. If you do
          not agree, do not use BuildFrom.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Accounts",
    body: (
      <>
        <p>
          You must be at least 13 years old to use BuildFrom. You are responsible for safeguarding your
          account credentials and for all activity that happens under your account. Notify us promptly
          of any unauthorized access.
        </p>
      </>
    ),
  },
  {
    id: "content",
    title: "User content and license",
    body: (
      <>
        <p>
          You retain ownership of the content you submit (problems, ideas, comments, project details).
          By posting, you grant BuildFrom a worldwide, non-exclusive, royalty-free license to host,
          display, reproduce, and distribute that content as necessary to operate the service.
        </p>
        <p>
          You are solely responsible for the content you post and must have the rights to submit it.
        </p>
      </>
    ),
  },
  {
    id: "conduct",
    title: "Acceptable conduct",
    body: (
      <>
        <p>
          You agree not to misuse BuildFrom. Prohibited activities are detailed in our
           <Link to="/acceptable-use">Acceptable Use Policy</Link>. Violations may result in suspension or
          termination.
        </p>
      </>
    ),
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: (
      <>
        <p>
          BuildFrom, including its design, code, branding, and content created by us, is owned by
          BuildFrom and protected by intellectual property laws. You may not copy, modify, or
          redistribute it without permission.
        </p>
      </>
    ),
  },
  {
    id: "third",
    title: "Third-party links",
    body: (
      <>
        <p>
          BuildFrom may contain links to third-party sites or services. We are not responsible for
          their content or practices. Use them at your own risk.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer",
    title: "Disclaimer of warranties",
    body: (
      <>
        <p>
          BuildFrom is provided <strong>"as is"</strong> and <strong>"as available"</strong> without
          warranties of any kind, express or implied. We do not warrant that the service will be
          uninterrupted, error-free, or fit for any particular purpose.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: (
      <>
        <p>
          To the maximum extent permitted by law, BuildFrom shall not be liable for any indirect,
          incidental, special, consequential, or punitive damages, or any loss of profits, data, or
          goodwill, arising from your use of the service.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    title: "Termination",
    body: (
      <>
        <p>
          We may suspend or terminate your access at any time for violation of these Terms or for any
          other reason. You may terminate your account at any time by contacting support or deleting
          your account.
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <>
        <p>
          These Terms are governed by applicable laws. Disputes will be resolved in the courts of
          competent jurisdiction.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes",
    body: (
      <>
        <p>
          We may update these Terms. Continued use after changes constitutes acceptance of the
          updated Terms.
        </p>
      </>
    ),
  },
];

export function TermsOfServicePage() {
  return (
    <PolicyPage
      title="Terms of service"
      lede="The agreement between you and BuildFrom when you use the site."
      updated="May 31, 2026"
      version="1.0"
      short={[
        { title: "Your posts stay yours", text: "You let us host and show them so the service can run." },
        { title: "You must be 13 or older", text: "You are responsible for everything done under your account." },
        { title: "Either side can end it", text: "You can delete your account at any time. We can suspend or close accounts." },
      ]}
      sections={SECTIONS}
      numbered
      contact={{ title: "Questions about these terms?", text: "Ask us anything about what they mean for you.", email: "legal@buildfrom.io" }}
    />
  );
}
