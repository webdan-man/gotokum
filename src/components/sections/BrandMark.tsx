import Image from "next/image";
import type { Locale } from "@/i18n/config";

type BrandMarkProps = {
  locale: Locale;
  label: string;
};

const brandMarkSrc: Record<Locale, string> = {
  uk: "/images/hero-brand-mark-uk.png",
  en: "/images/hero-brand-mark-en.png",
};

export function BrandMark({ locale, label }: BrandMarkProps) {
  return (
    <figure className={locale === "en" ? "brand-mark brand-mark-en" : "brand-mark"}>
      <Image
        src={brandMarkSrc[locale]}
        alt={label}
        width={522}
        height={448}
        preload
      />
    </figure>
  );
}
