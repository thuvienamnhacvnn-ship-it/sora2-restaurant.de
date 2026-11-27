/* GALERIE — bộ template mới (n2). */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { N2Banner } from "@/n2/Banner";
import { GalleryPage } from "@/n2/GalleryPage";
import { tx } from "@/n2/text";

export async function generateMetadata({ params }: PageProps<"/[lang]/galerie">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: tx(lang).nav.gallery };
}

export default async function Page({ params }: PageProps<"/[lang]/galerie">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <N2Banner locale={lang} title={tx(lang).nav.gallery} />
      <GalleryPage locale={lang} />
    </>
  );
}
