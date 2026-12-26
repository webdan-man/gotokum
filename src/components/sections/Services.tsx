import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import type { Dictionary } from "@/i18n/dictionaries";

type ServicesProps = {
  dictionary: Dictionary;
};

const listIcons = [
  "/images/service-icon-changes-updates.svg",
  "/images/service-icon-new-features.svg",
  "/images/service-icon-mobile-experience.svg",
  "/images/service-icon-speed-performance.svg",
  "/images/service-icon-design-layout.svg",
] as const;

export function Services({ dictionary }: ServicesProps) {
  const [featured, ...rest] = dictionary.services.items;

  return (
    <Section tone="light" className="services" id="services">
      <Container>
        <div className="section-intro services-intro">
          <div>
            <p className="eyebrow eyebrow-on-light">{dictionary.services.eyebrow}</p>
            <h2 className="section-heading section-heading-services">
              {dictionary.services.heading}
            </h2>
          </div>
          <p className="section-lead section-lead-on-light">
            {dictionary.services.intro}
          </p>
        </div>
        <div className="services-body">
          <article className="service-featured">
            <div className="service-featured-top">
              <span className="icon-well icon-well-featured" aria-hidden="true">
                <Image
                  src="/images/service-icon-bug-fixes.svg"
                  alt=""
                  width={24}
                  height={24}
                />
              </span>
              <span className="service-featured-number">01</span>
            </div>
            <div>
              <h3>{featured.title}</h3>
              <p>{featured.description}</p>
            </div>
          </article>
          <ol className="service-list" start={2}>
            {rest.map((item, index) => (
              <li key={item.title} className="service-row">
                <span className="service-row-lead">
                  <span className="service-row-number">
                    {String(index + 2).padStart(2, "0")}
                  </span>
                  <span className="icon-well" aria-hidden="true">
                    <Image
                      src={listIcons[index]}
                      alt=""
                      width={24}
                      height={24}
                    />
                  </span>
                </span>
                <div className="service-row-copy">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
