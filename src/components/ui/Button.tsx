import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

export type ButtonVariant = "header" | "hero" | "telegram" | "submit";

type CommonProps = {
  variant: ButtonVariant;
  children: ReactNode;
  className?: string;
};

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

function buttonClassName(variant: ButtonVariant, className?: string) {
  return ["btn", `btn-${variant}`, className].filter(Boolean).join(" ");
}

export function Button(props: ButtonProps) {
  if (typeof props.href === "string") {
    const { variant, className, children, href, ...anchorProps } = props;

    return (
      <a
        href={href}
        className={buttonClassName(variant, className)}
        {...anchorProps}
      >
        {children}
      </a>
    );
  }

  const { variant, className, children, type = "button", ...buttonProps } =
    props;

  return (
    <button
      type={type}
      className={buttonClassName(variant, className)}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
