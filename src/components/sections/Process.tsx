import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import type { Dictionary } from "@/i18n/dictionaries";

type ProcessProps = {
  dictionary: Dictionary;
};

export function Process({ dictionary }: ProcessProps) {
  return (
    <Section tone="secondary" className="process" id="process">
      <Container className="process-inner">
        <div className="process-intro">
          <p className="eyebrow eyebrow-on-dark">{dictionary.process.eyebrow}</p>
          <h2 className="section-heading section-heading-process">
            {dictionary.process.heading}
          </h2>
          <p className="section-lead section-lead-on-dark">
            {dictionary.process.intro}
          </p>
        </div>
        <ol className="process-steps">
          {dictionary.process.steps.map((step, index) => (
            <li key={step.title} className="process-step">
              <p className="process-number">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
