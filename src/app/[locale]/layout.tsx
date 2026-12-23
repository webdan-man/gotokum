import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { defaultLocale, isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { siteUrl } from "@/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const openGraphLocales: Record<Locale, string> = {
  uk: "uk_UA",
  en: "en_US",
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
      title: dictionary.title,
      description: dictionary.description,
      url: canonical,
      type: "website",
      locale: openGraphLocales[locale],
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
