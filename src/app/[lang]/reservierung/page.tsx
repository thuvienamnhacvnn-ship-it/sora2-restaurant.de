/* RESERVIERUNG — bộ template mới (n2): chia đôi ảnh + bảng đặt bàn. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { ReservationPage } from "@/n2/ReservationPage";
import { tx } from "@/n2/text";

export async function generateMetadata({ params }: PageProps<"/[lang]/reservierung">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: tx(lang).nav.reservation };
}

export default async function Page({ params }: PageProps<"/[lang]/reservierung">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <ReservationPage locale={lang} />;
}
