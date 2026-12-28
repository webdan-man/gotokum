import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { ibmPlexMono, manrope, unbounded } from "@/app/fonts";
import { defaultLocale, isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { siteUrl } from "@/site";

const openGraphLocales: Record<Locale, string> = {
  uk: "uk_UA",
  en: "en_US",
};

const openGraphImage = {
  url: `${siteUrl}/images/og-image.png`,
  width: 1200,
  height: 628,
  type: "image/png",
  alt: "GO TO KUM — Твій сайт. Твої завдання. Наша робота.",
};

const languageAlternates = {
  ...Object.fromEntries(
    locales.map((locale) => [locale, `${siteUrl}/${locale}`]),
  ),
  "x-default": `${siteUrl}/${defaultLocale}`,
};

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const canonical = `${siteUrl}/${locale}`;

  return {
    metadataBase: siteUrl,
    title: dictionary.title,
    description: dictionary.description,
    alternates: {
      canonical,
      languages: languageAlternates,
    },
    openGraph: {
      siteName: dictionary.brand,
      title: dictionary.title,
      description: dictionary.description,
      url: canonical,
      type: "website",
      locale: openGraphLocales[locale],
      alternateLocale: locales
        .filter((item) => item !== locale)
        .map((item) => openGraphLocales[item]),
      images: [openGraphImage],
    },
    twitter: {
      card: "summary_large_image",
      title: dictionary.title,
      description: dictionary.description,
      images: [
        {
          url: openGraphImage.url,
          alt: openGraphImage.alt,
        },
      ],
    },
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return (
    <html
      lang={locale}
      className={`${manrope.variable} ${unbounded.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
