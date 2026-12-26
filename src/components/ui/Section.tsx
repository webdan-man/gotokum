import type { HTMLAttributes, ReactNode } from "react";

export type SectionTone = "dark" | "secondary" | "light" | "accent";

type SectionProps = HTMLAttributes<HTMLElement> & {
  tone?: SectionTone;
  children: ReactNode;
};

export function Section({
  tone = "light",
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={["section", `section-${tone}`, className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </section>
  );
}
