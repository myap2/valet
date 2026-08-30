import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import clsx from "clsx";

type ActionPresentation = {
  emphasis?: "solid" | "outline" | "ghost";
  intent?: "brand" | "neutral" | "danger";
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ActionPresentation & {
  busy?: boolean;
};

export type ActionLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & ActionPresentation;

function actionClassName(
  className: string | undefined,
  emphasis: NonNullable<ActionPresentation["emphasis"]>,
  intent: NonNullable<ActionPresentation["intent"]>,
) {
  return clsx("button", `button--${emphasis}`, `button--${intent}`, className);
}

export function Button({
  busy = false,
  disabled,
  children,
  className,
  emphasis = "solid",
  intent = "brand",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={actionClassName(className, emphasis, intent)}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
    >
      <span>{children}</span>
      {busy ? <span className="visually-hidden" role="status">Working</span> : null}
    </button>
  );
}

export function ActionLink({
  className,
  emphasis = "outline",
  intent = "brand",
  ...props
}: ActionLinkProps) {
  return <a {...props} className={actionClassName(className, emphasis, intent)} />;
}
