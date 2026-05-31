import "./AboutPage.css";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

const values = [
  {
    icon: "🎯",
    title: "Real problems only",
    desc: "No vanity metrics. No manufactured demand. Every problem on BuildFrom comes from someone who actually has it.",
  },
  {
    icon: "📡",
    title: "Builders deserve signal",
    desc: "Validated demand data before you write a single line of code. Stop building on assumptions — build on evidence.",
  },
  {
    icon: "🤝",
    title: "Community over competition",
    desc: "A rising tide lifts all boats. When builders succeed, the whole ecosystem grows stronger.",
  },
];

const steps = [
  {
    number: "01",
    title: "Post a real problem",
    desc: "Share a pain point you or others face daily. No solution needed — just the raw, honest problem.",
  },
  {
    number: "02",
    title: "Community validates demand",
    desc: "Builders and founders vote on problems they also face. Real signal rises to the top, noise falls away.",
  },
  {
    number: "03",
    title: "Builders ship with confidence",
    desc: "Founders claim validated problems and build knowing real demand already exists before day one.",
  },
];

export function AboutPage() {
  return (
    <>
      <Navbar />

      {/* Dark hero */}
      <div className="about-hero">
        <div className="about-hero-content">
          <span className="section-pill section-pill--dark">About BuildFrom</span>
          <h1>
            We believe great products
            <br />
            start with real problems.
          </h1>
          <p>
            Most startups fail not because of bad execution, but because they built something
            nobody wanted. BuildFrom exists to fix that — permanently.
          </p>
        </div>
      </div>

      <div className="content-wrap">
        {/* Mission */}
        <section>
          <div className="about-mission">
            <div className="about-mission-text">
              <span className="section-pill">Mission</span>
              <h2>Demand-first, not idea-first.</h2>
              <p>
                The traditional startup playbook starts with an idea. You spend months validating
                it, often discovering too late that nobody actually cares. BuildFrom inverts this.
              </p>
              <p>
                Real users post real pain. Builders browse validated problems and pick one with
                proven demand. The market tells you what to build before you build it.
              </p>
            </div>
            <div className="about-quote">
              <blockquote>
                "The biggest risk is building something nobody wants. We've eliminated that risk
                for the builders who use BuildFrom."
              </blockquote>
              <cite>— The BuildFrom Team</cite>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section>
          <div className="section-header">
            <span className="section-pill">Platform</span>
            <h2>The numbers speak for themselves.</h2>
            <p>Early traction from real users who believe demand-first is the future.</p>
          </div>
          <div className="about-stat-grid">
            <div className="about-stat-block">
              <span className="about-stat-number">2,400+</span>
              <span className="about-stat-label">real problems posted</span>
            </div>
            <div className="about-stat-block">
              <span className="about-stat-number">890</span>
              <span className="about-stat-label">builders registered</span>
            </div>
            <div className="about-stat-block">
              <span className="about-stat-number">34</span>
              <span className="about-stat-label">projects in progress</span>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works">
          <div className="section-header">
            <span className="section-pill">How it works</span>
            <h2>From problem to product in three steps.</h2>
            <p>No guesswork. No wasted months. Real demand signals from day one.</p>
          </div>
          <div className="step-grid">
            {steps.map((step) => (
              <article key={step.number} className="step-card">
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Values */}
        <section>
          <div className="section-header">
            <span className="section-pill">Values</span>
            <h2>What we stand for.</h2>
            <p>Three principles that guide every decision we make.</p>
          </div>
          <div className="values-grid">
            {values.map((v) => (
              <article key={v.title} className="value-card">
                <span className="value-icon">{v.icon}</span>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Closing card: team note + CTA */}
        <section>
          <div className="about-closing">
            <div className="about-closing-note">
              <h3>Built by founders,<br />for founders.</h3>
              <p>
                BuildFrom is an indie project born from the frustration of building products
                nobody asked for. We've been there. We wanted a better way — so we built it.
              </p>
            </div>
            <div className="about-closing-divider" aria-hidden="true" />
            <div className="about-closing-cta">
              <h2>Ready to build something real?</h2>
              <p>Browse validated problems and find your next project — one that people actually want.</p>
              <div className="about-cta-buttons">
                <Button to="/feed" onDark trailingArrow>Browse the feed</Button>
                <Button variant="outlined" onDark to="/contact">Get in touch</Button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </>
  );
}
