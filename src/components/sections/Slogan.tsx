import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import type { Dictionary } from "@/i18n/dictionaries";

type SloganProps = {
  dictionary: Dictionary;
};

export function Slogan({ dictionary }: SloganProps) {
  return (
    <Section tone="accent" className="slogan">
      <Container className="slogan-inner">
        <Image
          className="slogan-mark"
          src="/images/slogan-workshop-mark.svg"
          alt={dictionary.slogan.markLabel}
          width={32}
          height={32}
        />
        <p className="slogan-text">{dictionary.slogan.text}</p>
        <p className="slogan-label">{dictionary.slogan.label}</p>
      </Container>
    </Section>
  );
}
