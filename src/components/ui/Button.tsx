import type { AnchorHTMLAttributes, ButtonHTMLAttributes, MouseEvent } from "react";
import clsx from "clsx";

type ActionPresentation = {
  emphasis?: "solid" | "outline" | "ghost";
  intent?: "brand" | "neutral" | "danger";
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ActionPresentation & {
  busy?: boolean;
};

export type ActionLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & ActionPresentation & {
  busy?: boolean;
  disabled?: boolean;
};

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
  busy = false,
  disabled = false,
  href,
  onClick,
  tabIndex,
  ...props
}: ActionLinkProps) {
  const unavailable = disabled || busy;

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (unavailable) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    onClick?.(event);
  }

  return (
    <a
      {...props}
      className={actionClassName(className, emphasis, intent)}
      href={unavailable ? undefined : href}
      onClick={handleClick}
      tabIndex={unavailable ? -1 : tabIndex}
      aria-busy={busy || undefined}
      aria-disabled={unavailable || undefined}
      data-disabled={unavailable || undefined}
    />
  );
}
