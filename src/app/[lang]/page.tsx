/*
 * TRANG CHỦ chi nhánh 2 — bộ template mới (n2): banner hero có màn hình gắn tường,
 * khối "Unsere Küche", dải CTA đặt bàn. Bố cục/CSS bản cũ đã bỏ.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeHero2 } from "@/components/home/HomeHero2";
import { getT, isLocale } from "@/lib/i18n";
import { HomeSections } from "@/n2/HomeSections";
import { restaurant } from "@/data/restaurant";
import { SITE_URL } from "@/data/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { description: getT(lang)("meta.homeDescription") };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { address, name, phones, openingHours, toaDo } = restaurant;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name,
    servesCuisine: ["Japanese", "Vietnamese"],
    menu: `${SITE_URL}/${lang}/speisekarte`,
    telephone: phones[0]?.e164,
    address: {
      "@type": "PostalAddress",
      streetAddress: address.street,
      postalCode: address.postalCode,
      addressLocality: address.city,
      addressCountry: address.country,
    },
    geo: toaDo && { "@type": "GeoCoordinates", latitude: toaDo.lat, longitude: toaDo.lng },
    openingHours: openingHours.schema.map(h => `${h.days.join(",")} ${h.open}-${h.close}`),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <HomeHero2 locale={lang} />
      <HomeSections locale={lang} />
    </>
  );
}
