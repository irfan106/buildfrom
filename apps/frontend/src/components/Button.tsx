import "./Button.css";
import { Link } from "react-router-dom";

export type ButtonVariant = "contained" | "outlined" | "ghost" | "text";
export type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  destructive?: boolean;
  trailingArrow?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  success?: boolean;
  onDark?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  "aria-label"?: string;
  className?: string;
  children: React.ReactNode;
};

export function Button({
  variant = "contained",
  size = "md",
  destructive = false,
  trailingArrow = false,
  loading = false,
  fullWidth = false,
  success = false,
  onDark = false,
  type = "button",
  onClick,
  disabled = false,
  to,
  href,
  target,
  rel,
  "aria-label": ariaLabel,
  className,
  children,
}: ButtonProps) {
  const cls = [
    "btn",
    `btn--${variant}`,
    `btn--${size}`,
    destructive ? "btn--destructive" : null,
    trailingArrow ? "btn--trailing-arrow" : null,
    loading ? "btn--loading" : null,
    fullWidth ? "btn--full-width" : null,
    success ? "btn--success" : null,
    onDark ? "btn--on-dark" : null,
    className ?? null,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      {loading && <span className="btn__spinner" aria-hidden="true" />}
      {children}
      {trailingArrow && <span className="btn__arrow" aria-hidden="true">→</span>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={cls} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        className={cls}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
        aria-label={ariaLabel}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={cls}
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={ariaLabel}
    >
      {inner}
    </button>
  );
}
