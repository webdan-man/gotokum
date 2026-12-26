import { BrandMark } from "@/components/sections/BrandMark";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type HeroProps = {
  locale: Locale;
  dictionary: Dictionary;
};

export function Hero({ locale, dictionary }: HeroProps) {
  return (
    <Section tone="dark" className="hero">
      <div className="hero-divider" />
      <Container className="hero-inner">
        <div className="hero-copy">
          <p className="hero-eyebrow">
            <span className="hero-dot" aria-hidden="true" />
            {dictionary.hero.eyebrow}
          </p>
          <h1 className="hero-heading">
            <span>{dictionary.hero.headingLine1}</span>
            <span className="hero-heading-accent">
              {dictionary.hero.headingLine2}
            </span>
          </h1>
          <p className="hero-description">{dictionary.hero.description}</p>
          <Button variant="hero" href="#contact">
            {dictionary.hero.cta}
          </Button>
        </div>
        <BrandMark locale={locale} label={dictionary.brandMark.label} />
      </Container>
    </Section>
  );
}
