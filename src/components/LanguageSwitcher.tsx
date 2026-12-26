import Link from "next/link";
import { locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type LanguageSwitcherProps = {
  locale: Locale;
  dictionary: Dictionary;
};

export function LanguageSwitcher({
  locale,
  dictionary,
}: LanguageSwitcherProps) {
  return (
    <nav aria-label={dictionary.currentLanguage} className="lang-switcher">
      {locales.map((item) => {
        const label = dictionary.localeLabels[item];
        const isActive = item === locale;

        if (isActive) {
          return (
            <span
              key={item}
              className="lang-switcher-pill is-active"
              aria-current="true"
            >
              {label}
            </span>
          );
        }

        return (
          <Link
            key={item}
            href={`/${item}`}
            className="lang-switcher-pill"
            hrefLang={item}
            lang={item}
          >
            <span className="visually-hidden">{dictionary.languages[item]}</span>
            <span aria-hidden="true">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
