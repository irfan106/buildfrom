import "./LandingPage.css";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Avatar } from "../components/Avatar";
import { Button } from "../components/Button";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { VoteButton } from "../components/ProblemActions";
import { ProblemDemandSkeleton, type ProblemSummary } from "../components/ProblemDemandRow";
import { ProblemExplorer } from "../components/ProblemExplorer";
import { ProjectShowcase } from "../components/ProjectShowcase";
import { PeopleDots, SilkGradient } from "../components/SilkMeter";
import type { TopProject } from "../components/ProjectDemandRow";
import { GET_LANDING, GET_TOP_VALIDATED_PROJECTS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { categoryLabel, hueClass, plural, relativeTime } from "../lib/format";

type LandingData = {
  platformStats: { problemCount: number; validationCount: number; builderCount: number; projectCount: number };
  problems: ProblemSummary[];
  newest: ProblemSummary[];
};

const MAX_DOTS = 520;

/** One real project traced back to the problem it came from. */
function Trace({ project }: { project: TopProject }) {
  const { problem, idea, builder } = project;
  if (!problem || !idea) return null;
  const per = Math.max(1, Math.ceil(Math.max(problem.validationCount, idea.voteCount, project.waitlistCount) / MAX_DOTS));
  return (
    <section className="home-section">
      <h2>From complaint to product, in the open</h2>
      <p className="home-section-note">
        This is how {project.title} got started. {per === 1 ? "Every dot is one person." : `Every dot is ${per} people.`}
      </p>
      <div className="trace-stage">
        <svg className="trace-ribbon" viewBox="0 0 1200 270" preserveAspectRatio="none" aria-hidden="true">
          <defs><SilkGradient id="trace-silk" /></defs>
          <path pathLength="1" d="M-120 40C160-30 260 60 420 170S760 300 860 120 1080 20 1340 110" />
        </svg>
        <ol className="trace">
          <li>
            <p className="trace-step">Someone posted a problem</p>
            <Link to={`/problems/${problem.id}`} className="trace-title">{problem.title}</Link>
            <p className="trace-text">{problem.description}</p>
            <p className="trace-result"><strong>{problem.validationCount.toLocaleString("en-US")}</strong> people have it too</p>
            <PeopleDots count={problem.validationCount} per={per} tone="blue" />
          </li>
          <li>
            <p className="trace-step">{idea.author && <Avatar name={idea.author.displayName} size="sm" />}{idea.author?.displayName ?? "Someone"} suggested a fix</p>
            <Link to={`/problems/${problem.id}`} className="trace-title">{idea.title}</Link>
            <p className="trace-text">{idea.description}</p>
            <p className="trace-result"><strong>{idea.voteCount.toLocaleString("en-US")}</strong> voted for this idea</p>
            <PeopleDots count={idea.voteCount} per={per} tone="coral" />
          </li>
          <li>
            <p className="trace-step">{builder && <Avatar name={builder.displayName} size="sm" />}{builder?.displayName ?? "A builder"} is building it</p>
            <Link to={`/projects/${project.id}`} className="trace-title">{project.title}</Link>
            <p className="trace-text">{plural(project.payIntentCount, "person has", "people have")} said they would pay for it, and {plural(project.followerCount, "person follows", "people follow")} the updates.</p>
            <p className="trace-result"><strong>{project.waitlistCount.toLocaleString("en-US")}</strong> are on the waitlist</p>
            <PeopleDots count={project.waitlistCount} per={per} tone="amber" />
          </li>
        </ol>
      </div>
    </section>
  );
}

function NewProblem({ problem }: { problem: ProblemSummary }) {
  return (
    <article className="new-problem">
      <p className="new-problem-meta">
        {problem.category && <span className={`cat ${hueClass(problem.category)}`}>{categoryLabel(problem.category)}</span>}
        <span>{relativeTime(problem.createdAt)}</span>
      </p>
      <h3><Link to={`/problems/${problem.id}`}>{problem.title}</Link></h3>
      <p className="new-problem-desc">{problem.description}</p>
      <VoteButton problemId={problem.id} count={problem.validationCount} mine={problem.myValidation} wide soft />
    </article>
  );
}

export function LandingPage() {
  usePageTitle();
  const { data, loading, error } = useQuery<LandingData>(GET_LANDING);
  const { data: projectData } = useQuery<{ topValidatedProjects: TopProject[] }>(GET_TOP_VALIDATED_PROJECTS, { variables: { limit: 3 } });

  const top = data?.problems ?? [];
  const newest = (data?.newest ?? []).filter((p) => !top.some((t) => t.id === p.id)).slice(0, 4);
  const stats = data?.platformStats;
  const projects = projectData?.topValidatedProjects ?? [];

  return (
    <>
      <Navbar />
      <div className="home">
        <section className="home-hero">
          <h1>Demand you can see before you build</h1>
          <p className="home-lede">People post problems and vote for the ones they share. You start with the ones that matter.</p>
          <div className="home-actions">
            <Button to="/feed" size="lg">Explore problems</Button>
            <Button to="/post" size="lg" variant="outlined">Post a problem</Button>
          </div>
          {stats && (
            <p className="home-stats">
              {plural(stats.validationCount, "vote")} on {plural(stats.problemCount, "problem")} so far, with {plural(stats.projectCount, "project")} under way.
            </p>
          )}
        </section>

        <ProblemExplorer top={top} loading={loading} failed={Boolean(error)} total={stats?.problemCount} />

        {projects[0] && <Trace project={projects[0]} />}

        {projects.length > 0 && (
          <section className="home-section">
            <div className="home-section-head">
              <h2>In the making</h2>
              <Link to="/discover" className="home-more">See all projects</Link>
            </div>
            <ProjectShowcase projects={projects} />
          </section>
        )}

        {(loading || newest.length > 0) && (
          <section className="home-section">
            <div className="home-section-head">
              <h2>New, and waiting for votes</h2>
              <Link to="/feed?sort=LATEST" className="home-more">See all problems</Link>
            </div>
            {newest.length > 0
              ? <div className="new-problems">{newest.map((p) => <NewProblem key={p.id} problem={p} />)}</div>
              : <ProblemDemandSkeleton rows={3} />}
          </section>
        )}
      </div>
      <Footer />
    </>
  );
}
