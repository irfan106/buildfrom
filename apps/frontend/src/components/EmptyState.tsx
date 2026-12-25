import type { ReactNode } from "react";
import { Button } from "./Button";

type Props = {
  title: string;
  description: string;
  /** Set when this is all there is on the page, so the page still has a main heading. */
  page?: boolean;
  action?: { label: string; onClick: () => void } | ReactNode;
};

function isButtonAction(a: unknown): a is { label: string; onClick: () => void } {
  return typeof a === "object" && a !== null && "label" in a && "onClick" in a;
}

export function EmptyState({ title, description, page = false, action }: Props) {
  const Heading = page ? "h1" : "h2";
  return (
    <div className="empty-state">
      <div>
        <Heading>{title}</Heading>
        <p>{description}</p>
      </div>
      {action && (
        <div className="empty-state-action">
          {isButtonAction(action) ? <Button onClick={action.onClick}>{action.label}</Button> : (action as ReactNode)}
        </div>
      )}
    </div>
  );
}
