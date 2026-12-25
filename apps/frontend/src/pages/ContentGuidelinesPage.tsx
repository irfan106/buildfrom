import { PolicyPage, type PolicySection } from "../components/PolicyPage";

const SECTIONS: PolicySection[] = [
  {
    id: "post-real-problems",
    title: "Post real problems",
    body: (
      <>
        <ul>
          <li>Share a pain point you or someone you know actually experiences.</li>
          <li>Be specific about who has the problem and the context in which it occurs.</li>
          <li>Avoid hypothetical or AI-generated "what if" problems — the community is for genuine demand signals.</li>
        </ul>
      </>
    ),
  },
  {
    id: "be-substantive",
    title: "Be substantive",
    body: (
      <>
        <ul>
          <li>Comments should add information, perspective, or a question.</li>
          <li>Avoid low-effort replies like "+1" or "same." Use the upvote button instead.</li>
          <li>Ideas should describe an approach, not just restate the problem.</li>
        </ul>
      </>
    ),
  },
  {
    id: "be-honest-about-validation",
    title: "Be honest about validation",
    body: (
      <>
        <ul>
          <li>Only join a waitlist if you would actually use the product if it shipped.</li>
          <li>Don't manipulate validation signals (waitlist counts, upvotes, pay intents).</li>
          <li>Project updates must reflect real progress — no fabricated milestones.</li>
        </ul>
      </>
    ),
  },
  {
    id: "be-respectful",
    title: "Be respectful",
    body: (
      <>
        <ul>
          <li>Critique ideas, not people.</li>
          <li>No harassment, hate speech, slurs, threats, or personal attacks.</li>
          <li>Assume good intent. Disagree without being a jerk.</li>
        </ul>
      </>
    ),
  },
  {
    id: "no-spam-or-self-promotion-outside-scope",
    title: "No spam or self-promotion outside scope",
    body: (
      <>
        <ul>
          <li>BuildFrom is for problems and the projects that solve them — not generic marketing.</li>
          <li>Posting your project is fine when it directly answers a problem on the platform.</li>
          <li>No affiliate links, scraped content, or repeated cross-posts.</li>
        </ul>
      </>
    ),
  },
  {
    id: "original-content-only",
    title: "Original content only",
    body: (
      <>
        <ul>
          <li>Don't post problems, ideas, or content lifted from elsewhere without attribution.</li>
          <li>If referencing external research, link to the source.</li>
        </ul>
      </>
    ),
  },
  {
    id: "keep-it-safe-and-legal",
    title: "Keep it safe and legal",
    body: (
      <>
        <ul>
          <li>No illegal content, malware, or content that infringes on rights.</li>
          <li>Don't share private information about others (doxxing).</li>
          <li>No sexually explicit, violent, or graphic content.</li>
        </ul>
      </>
    ),
  },
  {
    id: "enforcement",
    title: "Enforcement",
    body: (
      <>
        <p>
          Violations may result in content removal, warnings, temporary suspension, or permanent
          account termination. Severity depends on context and repeat behavior.
        </p>
      </>
    ),
  },
  {
    id: "reporting",
    title: "Reporting",
    body: (
      <>
        <p>
          See something that violates these guidelines? Email{" "}
          <a href="mailto:trust@buildfrom.io">trust@buildfrom.io</a> with a link and a brief
          description. We review reports promptly.
        </p>
      </>
    ),
  },
];

export function ContentGuidelinesPage() {
  return (
    <PolicyPage
      title="Content guidelines"
      lede="BuildFrom is built on signal — real problems, real demand, real builders. These guidelines keep the community high-signal and respectful. Posting on BuildFrom means agreeing to follow them."
      updated="May 31, 2026"
      version="1.0"
      short={[
        { title: "Post real problems", text: "Ones that you or someone you know actually has." },
        { title: "Be honest with your vote", text: "Join a waitlist only if you would use the product." },
        { title: "Critique ideas, not people", text: "No harassment, spam or copied content." },
      ]}
      sections={SECTIONS}
      contact={{ title: "Have suggestions?", text: "Guidelines evolve with the community. Share your feedback.", email: "hello@buildfrom.io" }}
    />
  );
}
