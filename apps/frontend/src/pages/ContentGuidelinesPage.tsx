import "./LegalPage.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export function ContentGuidelinesPage() {
  return (
    <>
      <Navbar />
      <div className="page-shell">
        <article className="legal-page">
          <header className="legal-header">
            <span className="legal-eyebrow">Community</span>
            <h1 className="legal-title">Content Guidelines</h1>
            <div className="legal-meta">
              <span>Last updated: May 31, 2026</span>
              <span className="legal-meta-sep" aria-hidden="true" />
              <span>Version 1.0</span>
            </div>
          </header>

          <div className="legal-body">
            <p>
              BuildFrom is built on signal — real problems, real demand, real builders. These guidelines
              keep the community high-signal and respectful. Posting on BuildFrom means agreeing to follow
              them.
            </p>

            <h2>Post real problems</h2>
            <ul>
              <li>Share a pain point you or someone you know actually experiences.</li>
              <li>Be specific about who has the problem and the context in which it occurs.</li>
              <li>Avoid hypothetical or AI-generated "what if" problems — the community is for genuine demand signals.</li>
            </ul>

            <h2>Be substantive</h2>
            <ul>
              <li>Comments should add information, perspective, or a question.</li>
              <li>Avoid low-effort replies like "+1" or "same." Use the upvote button instead.</li>
              <li>Ideas should describe an approach, not just restate the problem.</li>
            </ul>

            <h2>Be honest about validation</h2>
            <ul>
              <li>Only join a waitlist if you would actually use the product if it shipped.</li>
              <li>Don't manipulate validation signals (waitlist counts, upvotes, pay intents).</li>
              <li>Project updates must reflect real progress — no fabricated milestones.</li>
            </ul>

            <h2>Be respectful</h2>
            <ul>
              <li>Critique ideas, not people.</li>
              <li>No harassment, hate speech, slurs, threats, or personal attacks.</li>
              <li>Assume good intent. Disagree without being a jerk.</li>
            </ul>

            <h2>No spam or self-promotion outside scope</h2>
            <ul>
              <li>BuildFrom is for problems and the projects that solve them — not generic marketing.</li>
              <li>Posting your project is fine when it directly answers a problem on the platform.</li>
              <li>No affiliate links, scraped content, or repeated cross-posts.</li>
            </ul>

            <h2>Original content only</h2>
            <ul>
              <li>Don't post problems, ideas, or content lifted from elsewhere without attribution.</li>
              <li>If referencing external research, link to the source.</li>
            </ul>

            <h2>Keep it safe and legal</h2>
            <ul>
              <li>No illegal content, malware, or content that infringes on rights.</li>
              <li>Don't share private information about others (doxxing).</li>
              <li>No sexually explicit, violent, or graphic content.</li>
            </ul>

            <h2>Enforcement</h2>
            <p>
              Violations may result in content removal, warnings, temporary suspension, or permanent
              account termination. Severity depends on context and repeat behavior.
            </p>

            <h2>Reporting</h2>
            <p>
              See something that violates these guidelines? Email{" "}
              <a href="mailto:trust@buildfrom.io">trust@buildfrom.io</a> with a link and a brief
              description. We review reports promptly.
            </p>

            <div className="legal-contact">
              <h3>Have suggestions?</h3>
              <p>
                Guidelines evolve with the community. Share feedback at{" "}
                <a href="mailto:hello@buildfrom.io">hello@buildfrom.io</a>.
              </p>
            </div>
          </div>
        </article>
      </div>
      <Footer />
    </>
  );
}
