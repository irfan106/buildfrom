import "./ProjectShowcase.css";
import { Link } from "react-router-dom";
import { Avatar } from "./Avatar";
import { ScoreArc } from "./SilkMeter";
import { Threads } from "./Threads";
import type { TopProject } from "./ProjectDemandRow";
import { plural } from "../lib/format";

function Byline({ project }: { project: TopProject }) {
  if (!project.builder) return null;
  return <p className="showcase-by"><Avatar name={project.builder.displayName} size="sm" />{project.builder.displayName}</p>;
}

/** The most wanted project in full, with the next ones beside it. */
export function ProjectShowcase({ projects }: { projects: TopProject[] }) {
  const [lead, ...others] = projects;
  if (!lead) return null;
  const numbers = [
    [lead.waitlistCount, "on the waitlist"],
    [lead.payIntentCount, "would pay"],
    [lead.followerCount, "following"],
    [lead.updateCount, lead.updateCount === 1 ? "update" : "updates"],
  ] as const;

  return (
    <div className={`showcase${others.length ? "" : " showcase--single"}`}>
      <Link to={`/projects/${lead.id}`} className="showcase-card showcase-lead">
        <Threads count={lead.waitlistCount} className="showcase-threads" />
        <div className="showcase-body">
          <div className="showcase-head">
            <div>
              <h3>{lead.title}</h3>
              <Byline project={lead} />
            </div>
            <ScoreArc score={lead.validationScore} />
          </div>
          <p className="showcase-desc">{lead.description}</p>
          <ul className="showcase-numbers">
            {numbers.map(([value, label]) => <li key={label}><strong>{value.toLocaleString("en-US")}</strong> {label}</li>)}
          </ul>
        </div>
      </Link>
      {others.map((project) => (
        <Link key={project.id} to={`/projects/${project.id}`} className="showcase-card showcase-body">
          <div className="showcase-head">
            <div>
              <h3>{project.title}</h3>
              <Byline project={project} />
            </div>
            <ScoreArc score={project.validationScore} />
          </div>
          <p className="showcase-desc">{project.description}</p>
          <p className="showcase-foot">
            {project.waitlistCount > 0 ? <><strong>{project.waitlistCount.toLocaleString("en-US")}</strong> on the waitlist</> : "Nobody on the waitlist yet"}
            {project.payIntentCount > 0 && <span>{plural(project.payIntentCount, "person", "people")} would pay</span>}
          </p>
        </Link>
      ))}
    </div>
  );
}
