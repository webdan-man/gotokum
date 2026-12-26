import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import type { Dictionary } from "@/i18n/dictionaries";

type WhyUsProps = {
  dictionary: Dictionary;
};

export function WhyUs({ dictionary }: WhyUsProps) {
  return (
    <Section tone="light" className="why-us" id="why-us">
      <Container className="why-us-inner">
        <div className="why-us-left">
          <p className="eyebrow eyebrow-on-light">{dictionary.whyUs.eyebrow}</p>
          <h2 className="section-heading section-heading-why">
            {dictionary.whyUs.heading}
          </h2>
          <figure className="why-us-photo">
            <Image
              className="why-us-photo-image"
              src="/images/why-us-photo.png"
              alt={dictionary.whyUs.photoAlt}
              width={592}
              height={285}
              loading="eager"
            />
            <figcaption className="why-us-caption">
              <span>{dictionary.whyUs.captionLeft}</span>
              <span>{dictionary.whyUs.captionRight}</span>
            </figcaption>
          </figure>
        </div>
        <ul className="why-us-reasons">
          {dictionary.whyUs.reasons.map((reason) => (
            <li key={reason.title}>
              <Image
                className="check-mark"
                src="/images/why-us-check.svg"
                alt=""
                width={24}
                height={24}
              />
              <div>
                <h3>{reason.title}</h3>
                <p>{reason.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
