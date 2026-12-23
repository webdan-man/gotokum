import type { Locale } from "@/i18n/config";
import en from "@/i18n/dictionaries/en.json";
import uk from "@/i18n/dictionaries/uk.json";

export type Dictionary = typeof uk;

const dictionaries: Record<Locale, Dictionary> = {
  uk,
  en,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
