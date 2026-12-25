import { Navigate, useParams } from "react-router-dom";

/** Old tag links open the feed with that tag selected. */
export function TagPage() {
  const { tag = "" } = useParams<{ tag: string }>();
  return <Navigate to={`/feed?tag=${encodeURIComponent(tag.replace(/^#/, "").toLowerCase())}`} replace />;
}
