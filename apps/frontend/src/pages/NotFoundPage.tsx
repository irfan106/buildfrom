import "./NotFoundPage.css";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProblemSuggestions } from "../components/Suggestions";
import { usePageTitle } from "../hooks/usePageTitle";

export function NotFoundPage() {
  usePageTitle("Page not found");
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="not-found">
          <h1 className="page-title page-title--large">There is no page here</h1>
          <p className="page-lede"><code>{pathname}</code> may be an old link, or have a typo in it.</p>
          <form className="not-found-search" role="search" onSubmit={handleSearch}>
            <input type="search" className="form-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search problems, projects and people" aria-label="Search BuildFrom" maxLength={100} />
            <Button type="submit" size="lg">Search</Button>
          </form>
          <nav aria-label="Main pages">
            <Link to="/feed">Problems</Link>
            <Link to="/discover">Projects</Link>
            <Link to="/builders">Builders</Link>
            <Link to="/">Home</Link>
          </nav>
        </div>
        <ProblemSuggestions />
      </div>
      <Footer />
    </>
  );
}
