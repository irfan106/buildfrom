import { PolicyPage, type PolicySection } from "../components/PolicyPage";

const SECTIONS: PolicySection[] = [
  {
    id: "right-to-access",
    title: "Right to access",
    body: (
      <>
        <p>
          Request a copy of the personal data we hold about you. We'll provide a structured export
          of your account data, content, and activity history.
        </p>
      </>
    ),
  },
  {
    id: "right-to-correct",
    title: "Right to correct",
    body: (
      <>
        <p>
          Update inaccurate or incomplete personal data. Most fields (display name, email, bio,
          profile photo) can be edited from your profile settings. For other corrections, contact us.
        </p>
      </>
    ),
  },
  {
    id: "right-to-delete",
    title: "Right to delete",
    body: (
      <>
        <p>
          Request deletion of your account and associated personal data. Note that some content
          (e.g., comments and project updates that others have interacted with) may be retained in
          anonymized form to preserve community context.
        </p>
      </>
    ),
  },
  {
    id: "right-to-portability",
    title: "Right to portability",
    body: (
      <>
        <p>
          Receive your data in a machine-readable format (JSON) suitable for transfer to another
          service.
        </p>
      </>
    ),
  },
  {
    id: "right-to-object",
    title: "Right to object",
    body: (
      <>
        <p>
          Object to specific processing of your data, including direct marketing and certain
          automated decision-making.
        </p>
      </>
    ),
  },
  {
    id: "right-to-restrict-processing",
    title: "Right to restrict processing",
    body: (
      <>
        <p>
          Ask us to limit how we use your data while a question or dispute is being resolved.
        </p>
      </>
    ),
  },
  {
    id: "right-to-withdraw-consent",
    title: "Right to withdraw consent",
    body: (
      <>
        <p>
          Where we rely on consent, you can withdraw it at any time. Withdrawal does not affect
          processing already carried out.
        </p>
      </>
    ),
  },
  {
    id: "how-to-submit-a-request",
    title: "How to submit a request",
    body: (
      <>
        <p>
          Send a request to <a href="mailto:privacy@buildfrom.io">privacy@buildfrom.io</a> from the
          email address on your account. We may ask you to verify identity before fulfilling
          certain requests.
        </p>
        <p>
          We will respond within 30 days. Complex requests may take longer; we will keep you
          informed of progress.
        </p>
      </>
    ),
  },
  {
    id: "regional-specifics",
    title: "Regional specifics",
    body: (
      <>
        <div className="policy-groups">
          <div>
            <h3>EEA / UK (GDPR)</h3>
            <p>
              If you are in the European Economic Area or United Kingdom, you have the rights above
              under the General Data Protection Regulation. You may also lodge a complaint with your
              local data protection authority.
            </p>
          </div>
          <div>
            <h3>California (CCPA / CPRA)</h3>
            <p>
              California residents have the right to know what personal information is collected, to
              delete it, to opt out of "sale" or "sharing" (we do neither), and to non-discrimination
              for exercising these rights.
            </p>
          </div>
        </div>
      </>
    ),
  },
];

export function DataRightsPage() {
  return (
    <PolicyPage
      title="Your data rights"
      lede="You have rights over the personal data BuildFrom holds about you. The exact rights depend on where you live, but we honor the following requests for everyone regardless of jurisdiction."
      updated="May 31, 2026"
      version="1.0"
      short={[
        { title: "The same for everyone", text: "We honor these requests wherever you live." },
        { title: "One email starts it", text: "Write from the email address on your account." },
        { title: "An answer within 30 days", text: "Complex requests may take longer. We will keep you informed." },
      ]}
      sections={SECTIONS}
      contact={{ title: "Data protection contact", text: "Send your request, or ask about one you already made.", email: "privacy@buildfrom.io" }}
    />
  );
}
