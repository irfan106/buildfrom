import "./LandingPage.css";
import { useNavigate, Link } from "react-router-dom";
import { useRef, useEffect } from "react";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { TopProjectsList } from "../components/TopProjectsList";
import type { TopProject } from "../components/TopProjectsList";
import { Footer } from "../components/Footer";
import { GET_TRENDING_PROBLEMS, GET_TOP_VALIDATED_PROJECTS, GET_FEATURED_PROBLEMS } from "../graphql/queries";
import { Button } from "../components/Button";

const TICKER_TAGS = [
  "#saas-billing",
  "#dev-tools",
  "#remote-work",
  "#ai-productivity",
  "#payments",
  "#scheduling",
  "#analytics",
  "#team-collaboration",
  "#automation",
  "#design-tools",
  "#documentation",
  "#customer-support",
  "#mobile-ux",
  "#api-management",
  "#content-creation",
  "#onboarding",
];

type FeedProblem = {
  id: string;
  title: string;
  description: string;
  category?: string | null;
  tags: string[];
  validationCount: number;
  commentCount: number;
  createdAt: string;
};

type FeaturedProblem = {
  id: string;
  title: string;
  description: string;
  category?: string | null;
  tags: string[];
  validationCount: number;
  commentCount: number;
};

function relativeTime(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function FeedCard({
  problem,
  onClick,
}: {
  problem: FeedProblem;
  onClick: () => void;
}) {
  return (
    <article
      className="lp-fcard"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
    >
      <div className="lp-fcard-top">
        {problem.category && (
          <span className="lp-fcard-tag">{problem.category}</span>
        )}
        <span className="lp-fcard-vote">
          <svg width="9" height="8" viewBox="0 0 9 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="1 7 4.5 2 8 7"/>
          </svg>
          {problem.validationCount}
        </span>
      </div>
      <h3 className="lp-fcard-title">{problem.title}</h3>
      <p className="lp-fcard-desc">{problem.description}</p>
      <div className="lp-fcard-footer">
        <span className="lp-fcard-comments">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          {problem.commentCount}
        </span>
        <span>{relativeTime(problem.createdAt)}</span>
      </div>
    </article>
  );
}

export function LandingPage() {
  const navigate = useNavigate();
  const hscrollSectionRef = useRef<HTMLDivElement>(null);
  const hscrollTrackRef = useRef<HTMLDivElement>(null);

  const { data, loading } = useQuery(GET_TRENDING_PROBLEMS, {
    variables: { limit: 9 },
  });
  const { data: topData } = useQuery(GET_TOP_VALIDATED_PROJECTS, {
    variables: { limit: 3 },
  });
  const { data: featuredData } = useQuery(GET_FEATURED_PROBLEMS, {
    variables: { limit: 3 },
  });
  const featuredProblems = (featuredData as { featuredProblems: FeaturedProblem[] } | undefined)?.featuredProblems ?? [];
  const topProjects = (
    (topData as { topValidatedProjects: TopProject[] } | undefined)
      ?.topValidatedProjects ?? []
  ).filter((p) => p.validationScore > 0);

  useEffect(() => {
    const section = hscrollSectionRef.current;
    const track = hscrollTrackRef.current;
    if (!section || !track) return;

    const setHeight = () => {
      const extra = track.scrollWidth - track.clientWidth;
      section.style.height = extra > 0 ? `calc(100vh + ${extra}px)` : "auto";
    };

    const applyCardEffects = (translateX: number) => {
      const sticky = track.parentElement;
      if (!sticky) return;
      const viewCX = sticky.offsetWidth / 2;
      const spread = sticky.offsetWidth * 0.6;
      track.querySelectorAll<HTMLElement>(".lp-fcard").forEach((card) => {
        const cardCX = card.offsetLeft + card.offsetWidth / 2 + translateX;
        const dist = cardCX - viewCX;
        const t = Math.min(Math.abs(dist) / spread, 1);
        const scale = 1 - t * 0.12;
        const opacity = 1 - t * 0.5;
        card.style.transform = `scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
      });
    };

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = section.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      const maxX = track.scrollWidth - track.clientWidth;
      const tx = -progress * maxX;
      track.style.transform = `translateX(${tx}px)`;
      applyCardEffects(tx);
    };

    setHeight();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", setHeight);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", setHeight);
    };
  }, [data, loading]);

  // Hero section fade out effect
  useEffect(() => {
    const heroInner = document.querySelector<HTMLElement>('.lp-hero-new-inner');
    if (!heroInner) return;

    const handleScroll = () => {
      const maxDist = 600;
      const scrollY = window.scrollY;
      const progress = Math.min(scrollY / maxDist, 1);
      
      const scale = 1 - progress * 0.08;
      const opacity = 1 - progress * 1.5;
      const blur = progress * 8;
      const translateY = progress * 40;
      
      heroInner.style.transform = `scale(${scale}) translateY(${translateY}px)`;
      heroInner.style.opacity = Math.max(0, opacity).toString();
      heroInner.style.filter = `blur(${blur}px)`;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <Navbar />

      {/* ══════════════════════════════════════════
          FULL-WIDTH IMMERSIVE DARK HERO
         ══════════════════════════════════════════ */}
      <div className="lp-hero-new">
        <div className="lp-hero-bg-texture" aria-hidden="true" />

        <div className="lp-hero-new-inner">
          <div className="lp-hero-new-left">
            <span className="lp-hero-eyebrow">Problem-first startup network</span>
            <h1 className="lp-hero-new-headline">
              Build<br />
              from<br />
              demand.
            </h1>
            <p className="lp-hero-new-lede">
              Most startups die building things nobody asked for. We invert the playbook: real users post real pain, the crowd validates the signal, and then a builder writes the first line of code.
            </p>

            <div className="lp-hero-new-action">
              <Button variant="contained" size="lg" trailingArrow onDark onClick={() => navigate("/feed")}>
                Browse problems
              </Button>
              <Button variant="outlined" size="lg" onDark onClick={() => navigate("/post")}>
                Post a problem
              </Button>
            </div>

            <div className="lp-hero-new-stats">
              <span className="lp-hero-stat"><strong>2,847</strong> problems</span>
              <span className="lp-hero-stat-sep" aria-hidden="true">·</span>
              <span className="lp-hero-stat"><strong>512</strong> builders</span>
              <span className="lp-hero-stat-sep" aria-hidden="true">·</span>
              <span className="lp-hero-stat"><strong>89%</strong> validated</span>
            </div>
          </div>

          <div className="lp-hero-new-right">
            <div className="lp-live-badge">
              <span className="lp-live-pulse"></span>
              LIVE DEMAND
            </div>
            
            <div className="lp-live-feed">
              <div className="lp-live-feed-track">
                {/* Card 1 */}
                <div className="lp-live-card">
                  <div className="lp-live-card-hdr">
                    <span className="lp-live-cat">DevTools</span>
                    <span className="lp-live-score">▲ 241</span>
                  </div>
                  <p className="lp-live-card-text">AWS IAM roles are impossible to debug without deploying first. Need a local dry-run simulator.</p>
                </div>
                {/* Card 2 */}
                <div className="lp-live-card">
                  <div className="lp-live-card-hdr">
                    <span className="lp-live-cat">SaaS</span>
                    <span className="lp-live-score">▲ 189</span>
                  </div>
                  <p className="lp-live-card-text">Stripe dunning emails are too rigid. I want conditional logic based on customer LTV.</p>
                </div>
                {/* Card 3 */}
                <div className="lp-live-card">
                  <div className="lp-live-card-hdr">
                    <span className="lp-live-cat">Health</span>
                    <span className="lp-live-score">▲ 134</span>
                  </div>
                  <p className="lp-live-card-text">It takes 4 different apps just to correlate my sleep data with my daily caffeine intake.</p>
                </div>
                
                {/* DUPLICATE FOR INFINITE SCROLL */}
                {/* Card 1 */}
                <div className="lp-live-card">
                  <div className="lp-live-card-hdr">
                    <span className="lp-live-cat">DevTools</span>
                    <span className="lp-live-score">▲ 241</span>
                  </div>
                  <p className="lp-live-card-text">AWS IAM roles are impossible to debug without deploying first. Need a local dry-run simulator.</p>
                </div>
                {/* Card 2 */}
                <div className="lp-live-card">
                  <div className="lp-live-card-hdr">
                    <span className="lp-live-cat">SaaS</span>
                    <span className="lp-live-score">▲ 189</span>
                  </div>
                  <p className="lp-live-card-text">Stripe dunning emails are too rigid. I want conditional logic based on customer LTV.</p>
                </div>
                {/* Card 3 */}
                <div className="lp-live-card">
                  <div className="lp-live-card-hdr">
                    <span className="lp-live-cat">Health</span>
                    <span className="lp-live-score">▲ 134</span>
                  </div>
                  <p className="lp-live-card-text">It takes 4 different apps just to correlate my sleep data with my daily caffeine intake.</p>
                </div>
              </div>
              <div className="lp-live-mask" />
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          LIGHT CONTENT ZONE — card-rise edge
         ══════════════════════════════════════════ */}
      <div className="lp-light-zone">
        <div className="content-wrap">
          {/* ── How it works ── */}
          <section id="how-it-works" className="lp-section">
            <div className="section-header">
              <span className="section-pill">How it works</span>
              <h2>From pain point to product.</h2>
              <p>
                Three steps. Zero guesswork. Real demand signals from day one.
              </p>
              <ul className="lp-how-benefits">
                <li className="lp-how-benefit">
                  <span className="lp-how-benefit-icon" aria-hidden="true">
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="2 6 5 9 10 3"/></svg>
                  </span>
                  No solution needed — describe the raw pain
                </li>
                <li className="lp-how-benefit">
                  <span className="lp-how-benefit-icon" aria-hidden="true">
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="2 6 5 9 10 3"/></svg>
                  </span>
                  Real votes from builders who feel the same pain
                </li>
                <li className="lp-how-benefit">
                  <span className="lp-how-benefit-icon" aria-hidden="true">
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="2 6 5 9 10 3"/></svg>
                  </span>
                  Builders ship knowing demand exists before day one
                </li>
              </ul>
              <p className="lp-how-trust"><strong>2,400+</strong> builders already validating demand.</p>
            </div>

            <div className="lp-steps-grid">
              {/* Step 01 */}
              <div className="lp-step lp-step-1" data-step="01">
                <div className="lp-step-icon lp-si-1">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
                    <path d="M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                </div>
                <span className="lp-step-num">01</span>
                <h3>Post a real problem</h3>
                <p>
                  Share a pain point you or others face daily. No solution
                  needed — just the raw, honest problem.
                </p>
              </div>

              {/* Step 02 */}
              <div className="lp-step lp-step-2" data-step="02">
                <div className="lp-step-icon lp-si-2">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
                  </svg>
                </div>
                <span className="lp-step-num">02</span>
                <h3>Community validates demand</h3>
                <p>
                  Builders and founders vote on problems they also face. Real
                  signal rises to the top.
                </p>
              </div>

              {/* Step 03 */}
              <div className="lp-step lp-step-3" data-step="03">
                <div className="lp-step-icon lp-si-3">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                  </svg>
                </div>
                <span className="lp-step-num">03</span>
                <h3>Builders ship with confidence</h3>
                <p>
                  Claim validated problems and build knowing real demand already
                  exists before day one.
                </p>
              </div>
            </div>
          </section>
        </div>
        {/* end content-wrap (How it works) */}

        {/* ── Editor's Pick band ── */}
        {featuredProblems.length > 0 && (
          <div className="lp-editors-pick">
            <div className="content-wrap">
              <div className="lp-ep-header">
                <span className="lp-ep-label">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"/>
                  </svg>
                  Editor's Pick
                </span>
                <h2 className="lp-ep-heading">Problems worth building around.</h2>
                <p className="lp-ep-sub">Curated by the BuildFrom team — signal-rich, underserved, ready for builders.</p>
              </div>
              <div className="lp-ep-grid">
                {featuredProblems.map((p) => (
                  <a key={p.id} className="lp-ep-card" href={`/problems/${p.id}`}>
                    <div className="lp-ep-card-top">
                      {p.category && <span className="lp-ep-cat">{p.category}</span>}
                      <span className="lp-ep-votes">
                        <svg width="9" height="9" viewBox="0 0 9 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="1 7 4.5 2 8 7"/>
                        </svg>
                        {p.validationCount}
                      </span>
                    </div>
                    <h3 className="lp-ep-title">{p.title}</h3>
                    <p className="lp-ep-desc">{p.description}</p>
                    <div className="lp-ep-footer">
                      <span className="lp-ep-comments">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                        </svg>
                        {p.commentCount}
                      </span>
                      <span className="lp-ep-cta">Explore →</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Trending problems — scroll-driven horizontal pan ── */}
        <div ref={hscrollSectionRef} className="lp-hscroll-section">
          <div className="lp-hscroll-sticky">
            <div className="content-wrap">
              <div className="lp-hscroll-header">
                <span className="section-pill">Problem feed</span>
                <h2>Trending problems this week.</h2>
                <p>Upvote problems you face. Build what the community needs most.</p>
              </div>
            </div>
            <div ref={hscrollTrackRef} className="lp-hscroll-track">
              {loading
                ? Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="lp-fcard lp-fcard--skel">
                      <div className="skeleton lp-fcard-skel-tag" />
                      <div className="skeleton lp-fcard-skel-title" />
                      <div className="skeleton lp-fcard-skel-desc" />
                    </div>
                  ))
                : (data as { trendingProblems: FeedProblem[] })?.trendingProblems.map((p) => (
                    <FeedCard
                      key={p.id}
                      problem={p}
                      onClick={() => navigate(`/problems/${p.id}`)}
                    />
                  ))}
            </div>
          </div>
        </div>

        <div className="content-wrap">
          {/* ── Leaderboard ── */}
          {topProjects.length > 0 && (
            <section className="lp-section">
              <div className="section-header">
                <span className="section-pill">Leaderboard</span>
                <h2>Most validated right now.</h2>
                <p>
                  Projects with the strongest demand signal from real users.
                </p>
              </div>
              <TopProjectsList projects={topProjects} />
              <div className="leaderboard-cta">
                <Button variant="outlined" to="/discover">See full leaderboard →</Button>
              </div>
            </section>
          )}

          {/* ── Manifesto + CTA ── */}
          <section className="lp-manifesto">
            <div className="lp-manifesto-inner">
              <div className="lp-manifesto-left">
                <span className="section-pill">The difference</span>
                <h2 className="lp-manifesto-heading">
                  Most startups fail because they built
                  <em className="lp-manifesto-em"> the wrong thing.</em>
                </h2>
                <p className="lp-manifesto-body">
                  BuildFrom inverts the startup playbook. Start with a
                  validated problem — one that real people vote on — and build
                  from there. The market tells you what to build before you
                  invest a single day.
                </p>
                <div className="lp-manifesto-action">
                  <p className="lp-manifesto-kicker">
                    Stop guessing. Start building.
                  </p>
                  <div className="lp-manifesto-btns">
                    <Button variant="contained" onClick={() => navigate("/post")}>
                      Post your first problem →
                    </Button>
                    <Button variant="outlined" to="/about">Our story →</Button>
                  </div>
                  <span className="lp-manifesto-social">
                    Join 890 builders shipping products people already want.
                  </span>
                </div>
              </div>
              <div className="lp-manifesto-right">
                <h3 className="lp-manifesto-how-h">How it works</h3>
                <ol className="lp-manifesto-steps">
                  <li className="lp-manifesto-step">
                    <span className="lp-manifesto-step-n">1</span>
                    <div>
                      <strong>Post a problem</strong>
                      <p>Describe something broken or missing in 2 minutes.</p>
                    </div>
                  </li>
                  <li className="lp-manifesto-step">
                    <span className="lp-manifesto-step-n">2</span>
                    <div>
                      <strong>Community validates</strong>
                      <p>Real people upvote the problems they actually face.</p>
                    </div>
                  </li>
                  <li className="lp-manifesto-step">
                    <span className="lp-manifesto-step-n">3</span>
                    <div>
                      <strong>Ideas get proposed</strong>
                      <p>Anyone can pitch a solution — the best ideas rise to the top.</p>
                    </div>
                  </li>
                  <li className="lp-manifesto-step">
                    <span className="lp-manifesto-step-n">4</span>
                    <div>
                      <strong>Builders claim &amp; ship</strong>
                      <p>Builders take ownership and build in public with full visibility.</p>
                    </div>
                  </li>
                  <li className="lp-manifesto-step">
                    <span className="lp-manifesto-step-n">5</span>
                    <div>
                      <strong>Follow &amp; join waitlists</strong>
                      <p>Track builders you trust and get notified when products launch.</p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>
          </section>
        </div>
        <Footer />
      </div>
      {/* end lp-light-zone */}
    </>
  );
}
