import { ContactForm } from "@/components/sections/ContactForm";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { contactConfig } from "@/config/contact";
import type { Dictionary } from "@/i18n/dictionaries";

type ContactProps = {
  dictionary: Dictionary;
};

export function Contact({ dictionary }: ContactProps) {
  return (
    <Section tone="accent" className="contact" id="contact">
      <Container className="contact-inner">
        <div className="contact-copy">
          <p className="eyebrow eyebrow-on-accent">{dictionary.contact.eyebrow}</p>
          <h2 className="section-heading section-heading-contact">
            {dictionary.contact.heading}
          </h2>
          <p className="contact-description">{dictionary.contact.description}</p>
          <Button
            variant="telegram"
            href={contactConfig.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {dictionary.contact.telegram}
          </Button>
          <p className="contact-email">
            <span>{dictionary.contact.emailLabel}</span>{" "}
            <a href={`mailto:${contactConfig.email}`}>{contactConfig.email}</a>
          </p>
        </div>
        <ContactForm dictionary={dictionary.contact} />
      </Container>
    </Section>
  );
}
