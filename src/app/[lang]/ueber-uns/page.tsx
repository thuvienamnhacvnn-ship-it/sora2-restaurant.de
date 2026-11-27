/* UEBER-UNS — bộ template mới (n2). */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { N2Banner } from "@/n2/Banner";
import { AboutPage } from "@/n2/AboutPage";
import { tx } from "@/n2/text";

export async function generateMetadata({ params }: PageProps<"/[lang]/ueber-uns">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: tx(lang).nav.about };
}

export default async function Page({ params }: PageProps<"/[lang]/ueber-uns">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <N2Banner locale={lang} title={tx(lang).nav.about} />
      <AboutPage locale={lang} />
    </>
  );
}
