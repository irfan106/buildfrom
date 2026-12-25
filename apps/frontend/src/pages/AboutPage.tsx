import "./AboutPage.css";
import { useId } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Button } from "../components/Button";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ScoreParts, type TopProject } from "../components/ProjectDemandRow";
import { SilkGradient } from "../components/SilkMeter";
import { GET_PLATFORM_STATS, GET_TOP_VALIDATED_PROJECTS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";

type Stats = { problemCount: number; validationCount: number; builderCount: number; projectCount: number };

const STEPS = [
  { title: "Post a problem", text: "Describe what keeps going wrong, in plain words. Others who have it vote for it. Each account votes once, so the count means people, not clicks." },
  { title: "Suggest a fix", text: "Anyone can add an idea under a problem and vote on the others. The person who posted it can mark the best one." },
  { title: "Claim it and build", text: "A builder claims an idea and opens a project with public updates, a team and a waitlist." },
  { title: "Watch the score", text: "Every project has a score out of 100. It goes up when people join the waitlist, vote, follow, comment or say they would pay." },
];

const MAX_DOTS = 3200;

/** One dot for each vote on the site, or for every few votes once there are too many to draw. */
function VoteField({ votes }: { votes: number }) {
  const id = useId();
  const per = Math.ceil(votes / MAX_DOTS);
  const dots = Math.ceil(votes / per);
  const columns = window.matchMedia("(max-width: 640px)").matches ? 52 : 107;
  const rows = Math.floor(dots / columns);
  const rest = dots % columns;
  return (
    <figure className="vote-field">
      <svg viewBox={`0 0 ${columns * 10} ${(rows + (rest ? 1 : 0)) * 10}`} aria-hidden="true">
        <defs>
          <SilkGradient id={`${id}-silk`} width={columns * 10} />
          <pattern id={`${id}-dot`} width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.9" fill="#fff" /></pattern>
          <mask id={`${id}-dots`}>
            <rect width={columns * 10} height={rows * 10} fill={`url(#${id}-dot)`} />
            <rect y={rows * 10} width={rest * 10} height="10" fill={`url(#${id}-dot)`} />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}-silk)`} mask={`url(#${id}-dots)`} />
      </svg>
      <figcaption>{per === 1 ? "Every dot is one vote." : `Every dot is ${per} votes.`}</figcaption>
    </figure>
  );
}

/** The usual order and ours, with a thread that takes the people from last to first. */
function Order() {
  const id = useId();
  return (
    <div className="order">
      <p>The usual order</p>
      <ol>
        <li>Idea</li><li>Build</li><li>Launch</li><li className="is-people">Find people</li>
      </ol>
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><SilkGradient id={id} width={1000} /></defs>
        <path stroke={`url(#${id})`} d="M875 0C875 85 125 15 125 100" />
      </svg>
      <ol>
        <li className="is-people">Find people</li><li>Idea</li><li>Build</li><li>Launch</li>
      </ol>
      <p>The order here</p>
    </div>
  );
}

export function AboutPage() {
  usePageTitle("About");
  const { data } = useQuery<{ platformStats: Stats }>(GET_PLATFORM_STATS);
  const { data: projectData } = useQuery<{ topValidatedProjects: TopProject[] }>(GET_TOP_VALIDATED_PROJECTS, { variables: { limit: 3 } });
  const stats = data?.platformStats;
  const example = projectData?.topValidatedProjects[0];

  return (
    <>
      <Navbar />
      <div className="page-shell about">
        <header>
          <h1>Most products fail because nobody had the problem</h1>
          <p className="about-lede">BuildFrom starts with the people. They say what is broken, the votes show how many share it, and builders pick a problem knowing who it is for.</p>
          <div className="page-actions">
            <Button to="/feed" size="lg">Browse problems</Button>
            <Button to="/contact" size="lg" variant="outlined">Contact us</Button>
          </div>
        </header>

        <section>
          <h2>Same steps, but the people come first</h2>
          <Order />
        </section>

        {stats && stats.validationCount > 0 && (
          <section>
            <h2>{stats.validationCount.toLocaleString("en-US")} votes so far</h2>
            <VoteField votes={stats.validationCount} />
            <ul className="about-numbers">
              <li><Link to="/feed"><strong>{stats.problemCount.toLocaleString("en-US")}</strong> {stats.problemCount === 1 ? "problem" : "problems"} posted</Link></li>
              <li><Link to="/builders"><strong>{stats.builderCount.toLocaleString("en-US")}</strong> {stats.builderCount === 1 ? "builder" : "builders"} signed up</Link></li>
              <li><Link to="/discover"><strong>{stats.projectCount.toLocaleString("en-US")}</strong> {stats.projectCount === 1 ? "project" : "projects"} started</Link></li>
            </ul>
          </section>
        )}

        <section className="about-how">
          <h2>How it works</h2>
          <ol>
            {STEPS.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}
          </ol>
        </section>

        {example && (
          <section className="about-score">
            <div>
              <h2>What a score is made of</h2>
              <p>People on the waitlist bring in up to 50 points. Votes on the idea bring up to 30. Followers, comments and people who would pay share the last 20.</p>
            </div>
            <Link to={`/projects/${example.id}`} className="about-example">
              <span>{example.title}, right now</span>
              <strong>{example.validationScore}</strong>
              <ScoreParts breakdown={example.scoreBreakdown} />
            </Link>
          </section>
        )}
      </div>
      <Footer />
    </>
  );
}
