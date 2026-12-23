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
    <nav aria-label={dictionary.currentLanguage}>
      <p>
        {dictionary.currentLanguage}: {dictionary.languages[locale]}
      </p>
      <ul>
        {locales.map((item) => (
          <li key={item}>
            {item === locale ? (
              <span>{dictionary.languages[item]}</span>
            ) : (
              <Link href={`/${item}`}>{dictionary.languages[item]}</Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
