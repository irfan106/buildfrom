import { Fragment } from "react";

/** The words of a search. "saas-billing" and "SaaS billing" are the same two words. Matches searchTerms in the backend's search.ts. */
export function searchTerms(query: string): string[] {
  return query.toLowerCase().split(/[\s\-#,]+/).filter(Boolean);
}

/** Text with the searched words marked. Without a query it is plain text. */
export function Marked({ text, query }: { text: string; query?: string }) {
  const terms = searchTerms(query ?? "");
  if (terms.length === 0) return text;
  const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  // split() with a group puts every match at an odd index
  return text.split(pattern).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : <Fragment key={i}>{part}</Fragment>));
}
