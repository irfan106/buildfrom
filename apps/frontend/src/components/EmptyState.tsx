import { ReactNode } from "react";

type Props = {
  icon?: string;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void } | ReactNode;
};

function isLegacyAction(a: unknown): a is { label: string; onClick: () => void } {
  return typeof a === "object" && a !== null && "label" in a && "onClick" in a;
}

export function EmptyState({ icon = "🔍", title, description, action }: Props) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && (
        <div style={{ marginTop: "1.25rem" }}>
          {isLegacyAction(action) ? (
            <button type="button" className="btn-primary" onClick={action.onClick}>
              {action.label}
            </button>
          ) : (
            action as ReactNode
          )}
        </div>
      )}
    </div>
  );
}
