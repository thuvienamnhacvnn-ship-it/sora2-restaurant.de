/* Khối dưới banner trang chủ: tiêu đề "Unsere Küche" + băng phim món ăn chạy liên tục. */
import Link from "next/link";
import { displayPrice, itemName, menuItems } from "@/data/menu";
import { dishImage } from "@/data/menu-images";
import { href, type Locale } from "@/lib/i18n";
import { tx } from "./text";
import { FilmStrip, type KItem } from "./FilmStrip";

export function HomeSections({ locale }: { locale: Locale }) {
  const t = tx(locale);
  const items: KItem[] = menuItems.flatMap((m) => {
    const src = dishImage(m.id);
    if (!src) return [];
    const p = displayPrice(m, locale);
    return [{ id: m.id, name: itemName(m, locale), price: p.onRequest ? "" : `${p.from ? (locale === "vi" ? "từ " : locale === "en" ? "from " : "ab ") : ""}${p.text}`, src }];
  });
  return (
    <section className="n2-kitchen n2-kitchen--film">
      <div className="n2-kitchen-head">
        <p className="n2-eyebrow-lines"><i aria-hidden="true" /><span>{t.kitchen}</span><i aria-hidden="true" /></p>
        <h2 className="n2-kitchen-title">{t.kitchenTitle}</h2>
      </div>
      <FilmStrip items={items} to={href("/speisekarte", locale)} />
      <div className="n2-film-more">
        <Link href={href("/speisekarte", locale)} className="n2-btn n2-kitchen-more">{t.more} <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}
