import "./ProblemDemandRow.css";
import { Link } from "react-router-dom";
import { categoryLabel, hueClass, plural, relativeTime } from "../lib/format";
import { Marked, searchTerms } from "./Marked";
import { SaveButton, VoteButton, type Validation } from "./ProblemActions";
import { SilkMeter } from "./SilkMeter";

export type ProblemSummary = {
  id: string;
  title: string;
  description?: string;
  category?: string | null;
  tags?: string[];
  severity?: string | null;
  validationCount: number;
  commentCount: number;
  myValidation?: Validation | null;
  createdAt: string;
};

type Props = { problem: ProblemSummary; most: number; /** Searched words, marked in the text */ query?: string };

/** A problem with its demand drawn against the most voted one (`most`). */
export function ProblemDemandRow({ problem, most, query }: Props) {
  // A tag is only shown when it is why a search found this problem.
  const terms = searchTerms(query ?? "");
  const tag = problem.tags?.find((t) => terms.some((term) => t.toLowerCase().includes(term)));
  return (
    <article className="demand-row">
      <div className="demand-row-body">
        <p className="demand-row-meta">
          {problem.category && <span className={`cat ${hueClass(problem.category)}`}>{categoryLabel(problem.category)}</span>}
          <span>{relativeTime(problem.createdAt)}</span>
          {tag && <span>#<Marked text={tag} query={query} /></span>}
          {problem.severity === "BLOCKING" && <span className="problem-row-pain">Blocks work</span>}
        </p>
        <h2><Link to={`/problems/${problem.id}`}><Marked text={problem.title} query={query} /></Link></h2>
        {problem.description && <p className="demand-row-desc"><Marked text={problem.description} query={query} /></p>}
        <div className="demand-row-foot">
          <span>{plural(problem.commentCount, "comment")}</span>
          <SaveButton problemId={problem.id} />
        </div>
      </div>
      <div className="demand-row-votes">
        <p><strong>{problem.validationCount.toLocaleString("en-US")}</strong> {problem.validationCount === 1 ? "person has this" : "people have this"}</p>
        <SilkMeter value={problem.validationCount} max={most} />
        <VoteButton problemId={problem.id} count={problem.validationCount} mine={problem.myValidation} wide soft />
      </div>
    </article>
  );
}

export function ProblemDemandSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="problem-list" aria-label="Loading problems" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="demand-row" aria-hidden="true">
          <div className="problem-row-skel">
            <div className="skeleton skel-line skel-line--w-30" />
            <div className="skeleton skel-line skel-line--lg skel-line--w-75" />
            <div className="skeleton skel-line skel-line--w-full" />
            <div className="skeleton skel-line skel-line--w-60" />
          </div>
          <div className="demand-row-votes">
            <div className="skeleton demand-row-skel-count" />
            <div className="skeleton skel-line skel-line--w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
