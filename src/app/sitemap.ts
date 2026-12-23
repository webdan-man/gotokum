import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n/config";
import { siteUrl } from "@/site";

const languageAlternates = {
  ...Object.fromEntries(
    locales.map((locale) => [locale, `${siteUrl}/${locale}`]),
  ),
  "x-default": `${siteUrl}/${defaultLocale}`,
};

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.map((locale) => ({
    url: `${siteUrl}/${locale}`,
    alternates: {
      languages: languageAlternates,
    },
  }));
}
