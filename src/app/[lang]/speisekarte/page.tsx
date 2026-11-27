/* SPEISEKARTE — bộ template mới (n2). Dữ liệu từ data/menu-items.json. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { N2Banner } from "@/n2/Banner";
import { MenuPage } from "@/n2/MenuPage";
import { tx } from "@/n2/text";

export async function generateMetadata({ params }: PageProps<"/[lang]/speisekarte">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: tx(lang).nav.menu };
}

export default async function SpeisekartePage({ params }: PageProps<"/[lang]/speisekarte">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <N2Banner locale={lang} title={tx(lang).nav.menu} />
      <MenuPage locale={lang} />
    </>
  );
}
