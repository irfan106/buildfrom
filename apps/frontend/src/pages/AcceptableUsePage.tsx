import { PolicyPage, type PolicySection } from "../components/PolicyPage";

const SECTIONS: PolicySection[] = [
  {
    id: "prohibited-activities",
    title: "Prohibited activities",
    body: (
      <>
        <div className="policy-groups">
          <div>
            <h3>Illegal use</h3>
            <ul>
              <li>Any conduct that violates applicable law or regulation.</li>
              <li>Sharing or facilitating distribution of illegal content.</li>
              <li>Money laundering, fraud, or financing illegal activity.</li>
            </ul>
          </div>
          <div>
            <h3>Harm to others</h3>
            <ul>
              <li>Harassment, bullying, threats, or stalking.</li>
              <li>Hate speech or content that promotes violence against people or groups.</li>
              <li>Doxxing or sharing personal information of others without consent.</li>
              <li>Impersonating another person, company, or affiliation.</li>
            </ul>
          </div>
          <div>
            <h3>Security and integrity</h3>
            <ul>
              <li>Probing, scanning, or testing the vulnerability of BuildFrom without authorization.</li>
              <li>Bypassing security or rate limits, or reverse-engineering the service.</li>
              <li>Uploading malware, viruses, or any harmful code.</li>
              <li>Automated access (scraping, bots) outside of permitted APIs.</li>
            </ul>
          </div>
          <div>
            <h3>Service abuse</h3>
            <ul>
              <li>Manipulating validation signals (fake upvotes, waitlists, pay intents).</li>
              <li>Creating multiple accounts to evade limits, bans, or inflate metrics.</li>
              <li>Spam, mass-posting, or repetitive low-quality content.</li>
              <li>Phishing or attempting to obtain credentials from other users.</li>
            </ul>
          </div>
          <div>
            <h3>Inappropriate content</h3>
            <ul>
              <li>Sexually explicit, violent, or graphic material.</li>
              <li>Content that exploits minors in any way.</li>
              <li>Content that infringes intellectual property rights.</li>
            </ul>
          </div>
          <div>
            <h3>Commercial misuse</h3>
            <ul>
              <li>Using BuildFrom to send unsolicited marketing or sales pitches outside of project context.</li>
              <li>Selling, reselling, or commercializing BuildFrom data or content without authorization.</li>
              <li>Affiliate spam, MLM recruiting, or chain promotions.</li>
            </ul>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "security-disclosure",
    title: "Security disclosure",
    body: (
      <>
        <p>
          If you discover a security vulnerability, report it responsibly to{" "}
          <a href="mailto:security@buildfrom.io">security@buildfrom.io</a>. Do not exploit it or
          disclose it publicly before we have had a reasonable opportunity to investigate and
          respond.
        </p>
      </>
    ),
  },
  {
    id: "enforcement",
    title: "Enforcement",
    body: (
      <>
        <p>
          We investigate reports and take action based on severity, intent, and history. Possible
          consequences include warning, content removal, account suspension, permanent ban, and —
          for illegal activity — referral to law enforcement.
        </p>
      </>
    ),
  },
  {
    id: "reporting-violations",
    title: "Reporting violations",
    body: (
      <>
        <p>
          Report violations to <a href="mailto:trust@buildfrom.io">trust@buildfrom.io</a> with a
          link to the content and a brief description. We review every report.
        </p>
      </>
    ),
  },
];

export function AcceptableUsePage() {
  return (
    <PolicyPage
      title="Acceptable use policy"
      lede="This Acceptable Use Policy describes activities that are prohibited on BuildFrom. It applies to everyone using the service. Violating this policy may result in content removal, account suspension, or permanent termination."
      updated="May 31, 2026"
      version="1.0"
      short={[
        { title: "Nothing illegal or harmful", text: "That covers harassment, hate speech, malware and fraud." },
        { title: "No fake demand", text: "Do not fake votes, waitlist signups or pay intents." },
        { title: "Report what you see", text: "We review every report." },
      ]}
      sections={SECTIONS}
      contact={{ title: "Questions?", text: "Ask about acceptable use, or appeal a decision.", email: "trust@buildfrom.io" }}
    />
  );
}
