/* Banner mỏng đầu trang con: ảnh trần đèn đỏ, hoa đào góc phải, hoa rơi, tiêu đề serif căn trái. */
import Image from "next/image";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { tx } from "./text";

export function N2Banner({ locale, title, note, children }: { locale: Locale; title: string; note?: string; children?: ReactNode }) {
  const t = tx(locale);
  return (
    <section className="n2-banner">
      <Image src="/chi-nhanh-2/banner-plate-v5.webp" alt="" fill priority sizes="100vw" className="n2-banner-img n2-banner-img--d" />
      <Image src="/chi-nhanh-2/banner-plate-mobile-v5.webp" alt="" fill sizes="100vw" className="n2-banner-img n2-banner-img--m" />
      <div className="n2-wrap" style={{ position: "relative" }}>
        <p className="n2-crumb">{t.branch}<i>/</i><b>{title}</b></p>
        <h1 className="n2-title">{title}</h1>
        <span className="n2-rule" aria-hidden="true" />
        {note && <p className="n2-banner-note">{note}</p>}
        {children}
      </div>
    </section>
  );
}
