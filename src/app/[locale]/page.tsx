import { notFound } from "next/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);

  return (
    <main>
      <p>{dictionary.brand}</p>
      <h1>{dictionary.title}</h1>
      <p>{dictionary.description}</p>
      <LanguageSwitcher locale={locale} dictionary={dictionary} />
    </main>
  );
}
