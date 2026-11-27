/* KONTAKT — bộ template mới (n2). */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { N2Banner } from "@/n2/Banner";
import { staticMapImages } from "@/components/contact/static-map";
import { ContactPage } from "@/n2/ContactPage";
import { tx } from "@/n2/text";

export async function generateMetadata({ params }: PageProps<"/[lang]/kontakt">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: tx(lang).nav.contact };
}

export default async function Page({ params }: PageProps<"/[lang]/kontakt">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <N2Banner locale={lang} title={tx(lang).nav.contact} />
      <ContactPage locale={lang} mapImage={staticMapImages().normal} />
    </>
  );
}
