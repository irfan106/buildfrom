import { PolicyPage, type PolicySection } from "../components/PolicyPage";

const SECTIONS: PolicySection[] = [
  {
    id: "what-cookies-are",
    title: "What cookies are",
    body: (
      <>
        <p>
          Cookies are small text files stored on your device when you visit a website. They are widely
          used to make sites work, improve user experience, and provide usage analytics.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-cookies",
    title: "How we use cookies",
    body: (
      <>
        <div className="policy-groups">
          <div>
            <h3>Strictly necessary</h3>
            <p>
              Required to operate BuildFrom — keeping you signed in, maintaining session security, and
              remembering basic preferences (like theme). You cannot disable these without breaking the
              site.
            </p>
          </div>
          <div>
            <h3>Functional</h3>
            <p>
              Remember choices you make (e.g., dismissed banners, sort order on feeds) so the experience
              is consistent across visits.
            </p>
          </div>
          <div>
            <h3>Analytics</h3>
            <p>
              Help us understand how BuildFrom is used in aggregate — which pages get visited, which
              flows convert. We use first-party analytics and do not sell this data.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "third-party-cookies",
    title: "Third-party cookies",
    body: (
      <>
        <p>
          Authentication providers (e.g., Google sign-in) and our hosting infrastructure may set
          cookies necessary for those services to function.
        </p>
      </>
    ),
  },
  {
    id: "managing-cookies",
    title: "Managing cookies",
    body: (
      <>
        <ul>
          <li>Most browsers let you view, manage, or block cookies in settings.</li>
          <li>You can clear cookies at any time, though this will sign you out.</li>
          <li>Blocking strictly necessary cookies will prevent BuildFrom from functioning correctly.</li>
        </ul>
      </>
    ),
  },
  {
    id: "do-not-track",
    title: "Do Not Track",
    body: (
      <>
        <p>
          We honor Do Not Track signals where supported by your browser and applicable law. When set,
          we limit analytics tracking to the strict minimum needed to operate the service.
        </p>
      </>
    ),
  },
  {
    id: "changes-to-this-policy",
    title: "Changes to this policy",
    body: (
      <>
        <p>
          We may update this policy as our cookie usage changes. The "Last updated" date above
          reflects the most recent revision.
        </p>
      </>
    ),
  },
];

export function CookiePolicyPage() {
  return (
    <PolicyPage
      title="Cookie policy"
      lede="Which cookies BuildFrom uses, what they do, and how to control them."
      updated="May 31, 2026"
      version="1.0"
      short={[
        { title: "Some are required", text: "They keep you signed in and your session secure." },
        { title: "Analytics stay with us", text: "We look at usage in aggregate, and we do not sell this data." },
        { title: "You can clear or block them", text: "Clearing them signs you out. Blocking the required ones breaks the site." },
      ]}
      sections={SECTIONS}
      contact={{ title: "Questions about cookies?", text: "Write to us and we will explain.", email: "privacy@buildfrom.io" }}
    />
  );
}
