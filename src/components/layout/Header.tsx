import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type HeaderProps = {
  locale: Locale;
  dictionary: Dictionary;
};

const navItems = [
  { href: "#services", key: "services" },
  { href: "#process", key: "process" },
  { href: "#why-us", key: "whyUs" },
  { href: "#contact", key: "contact" },
] as const;

export function Header({ locale, dictionary }: HeaderProps) {
  return (
    <header className="site-header" id="top">
      <Container className="site-header-row">
        <Wordmark dictionary={dictionary} />
        <nav aria-label={dictionary.nav.label} className="site-nav">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {dictionary.nav[item.key]}
            </a>
          ))}
        </nav>
        <div className="site-header-actions">
          <Button variant="header" href="#contact">
            {dictionary.headerCta}
          </Button>
          <LanguageSwitcher locale={locale} dictionary={dictionary} />
        </div>
      </Container>
    </header>
  );
}
