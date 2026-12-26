import { Wordmark } from "@/components/Wordmark";
import { Container } from "@/components/ui/Container";
import { contactConfig } from "@/config/contact";
import type { Dictionary } from "@/i18n/dictionaries";

type FooterProps = {
  dictionary: Dictionary;
};

const navItems = [
  { href: "#services", key: "services" },
  { href: "#process", key: "process" },
  { href: "#why-us", key: "whyUs" },
  { href: "#contact", key: "contact" },
] as const;

export function Footer({ dictionary }: FooterProps) {
  return (
    <footer className="site-footer">
      <Container className="site-footer-inner">
        <div className="site-footer-brand">
          <div>
            <Wordmark dictionary={dictionary} size="footer" />
            <p className="site-footer-slogan">{dictionary.footer.slogan}</p>
          </div>
          <nav aria-label={dictionary.nav.label} className="site-footer-nav">
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>
                {dictionary.nav[item.key]}
              </a>
            ))}
          </nav>
        </div>
        <div className="site-footer-bottom">
          <p>{dictionary.footer.serviceLabel}</p>
          <a
            className="site-footer-email"
            href={`mailto:${contactConfig.email}`}
          >
            {contactConfig.email}
          </a>
          <p className="site-footer-online">
            <span className="site-footer-dot" aria-hidden="true" />
            {dictionary.footer.onlineLabel}
          </p>
        </div>
      </Container>
    </footer>
  );
}
