import { PolicyPage, type PolicySection } from "../components/PolicyPage";

const SECTIONS: PolicySection[] = [
  {
    id: "respecting-copyright",
    title: "Respecting copyright",
    body: (
      <>
        <p>
          BuildFrom respects intellectual property rights and expects users to do the same. We will
          respond to clear notices of alleged copyright infringement that comply with applicable law,
          including the Digital Millennium Copyright Act (DMCA) where applicable.
        </p>
      </>
    ),
  },
  {
    id: "submitting-a-copyright-notice",
    title: "Submitting a copyright notice",
    body: (
      <>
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
      </>
    ),
  },
  {
    id: "what-we-do-with-notices",
    title: "What we do with notices",
    body: (
      <>
        <p>
          Upon receiving a valid notice, we will promptly review and may remove or disable access to
          the allegedly infringing material. We will notify the user who posted it.
        </p>
      </>
    ),
  },
  {
    id: "counter-notices",
    title: "Counter-notices",
    body: (
      <>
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
      </>
    ),
  },
  {
    id: "repeat-infringers",
    title: "Repeat infringers",
    body: (
      <>
        <p>
          BuildFrom may terminate the accounts of users who are repeat infringers under appropriate
          circumstances.
        </p>
      </>
    ),
  },
  {
    id: "misrepresentations",
    title: "Misrepresentations",
    body: (
      <>
        <p>
          Knowingly making a material misrepresentation in a copyright notice or counter-notice may
          expose you to legal liability. Consult a lawyer if you are unsure whether material
          infringes your rights.
        </p>
      </>
    ),
  },
];

export function CopyrightPolicyPage() {
  return (
    <PolicyPage
      title="Copyright policy"
      lede="How to report content that infringes your copyright, and how to respond if yours was removed."
      updated="May 31, 2026"
      version="1.0"
      short={[
        { title: "Send us a notice", text: "Email us the six details listed below." },
        { title: "We review it", text: "We may remove the content, and we notify the person who posted it." },
        { title: "You can object", text: "If your content was removed by mistake, send a counter-notice." },
      ]}
      sections={SECTIONS}
      contact={{ title: "Copyright contact", text: "Send notices and counter-notices here.", email: "copyright@buildfrom.io" }}
    />
  );
}
