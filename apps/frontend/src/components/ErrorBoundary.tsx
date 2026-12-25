import { Component, type ReactNode } from "react";
import { Button } from "./Button";

type Props = { children: ReactNode };

/** Catches render errors and failed page downloads so the app never goes blank. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error("Page crashed:", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="page-shell page-shell--narrow">
        <h1 className="page-title">This page stopped working</h1>
        <p className="page-lede">Reload to try again. If it keeps happening, tell us what you were doing on the contact page.</p>
        <div className="error-boundary-actions">
          <Button onClick={() => window.location.reload()}>Reload page</Button>
          <Button variant="outlined" onClick={() => window.location.assign("/contact")}>Contact us</Button>
        </div>
      </div>
    );
  }
}
