import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Process } from "@/components/sections/Process";
import { Services } from "@/components/sections/Services";
import { Slogan } from "@/components/sections/Slogan";
import { WhyUs } from "@/components/sections/WhyUs";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);

  return (
    <>
      <Header locale={locale} dictionary={dictionary} />
      <main>
        <Hero locale={locale} dictionary={dictionary} />
        <Slogan dictionary={dictionary} />
        <Services dictionary={dictionary} />
        <Process dictionary={dictionary} />
        <WhyUs dictionary={dictionary} />
        <Contact dictionary={dictionary} />
      </main>
      <Footer dictionary={dictionary} />
    </>
  );
}
